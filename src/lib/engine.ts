import { createHash } from "crypto";
import { readEnsPolicy } from "./ens";
import { readErc8004Status } from "./erc8004";
import { readHederaTestnetState } from "./hedera";
import { readUniswapV4State } from "./uniswapv4";
import { probeX402Signal } from "./x402";

export interface RiskCycleInput {
  ensName?: string;
  signalPath?: string;
  proposedTradeUsd: number;
  proposedSlippageBps: number;
  targetToken: string;
}

export interface RiskCycleReport {
  cycleId: string;
  timestamp: string;
  decision: "APPROVED_FOR_EXECUTION" | "BLOCKED_BY_ENS_POLICY";
  blockReasons: string[];
  ensPolicy: Awaited<ReturnType<typeof readEnsPolicy>>;
  erc8004: Awaited<ReturnType<typeof readErc8004Status>>;
  x402Probe: Awaited<ReturnType<typeof probeX402Signal>>;
  uniswapV4: Awaited<ReturnType<typeof readUniswapV4State>>;
  hedera: Awaited<ReturnType<typeof readHederaTestnetState>>;
  hcsAuditPayload: {
    schema: "sentineldesk.hcs.audit.v1";
    cycleId: string;
    ensNode: string;
    signalDigestSha256: string;
    proposedTradeUsd: number;
    proposedSlippageBps: number;
    targetToken: string;
    decision: "APPROVED_FOR_EXECUTION" | "BLOCKED_BY_ENS_POLICY";
    payloadSha256: string;
  };
}

export async function runAutonomousRiskCycle(
  input: RiskCycleInput,
  origin = "",
): Promise<RiskCycleReport> {
  const [ensPolicy, erc8004, x402Probe, uniswapV4, hedera] = await Promise.all([
    readEnsPolicy(input.ensName),
    readErc8004Status(origin),
    probeX402Signal(input.signalPath || "/v1/macro/us-tga-liquidity"),
    readUniswapV4State(),
    readHederaTestnetState(),
  ]);

  const blockReasons: string[] = [];
  const tokenUpper = input.targetToken.trim().toUpperCase();

  if (input.proposedTradeUsd > ensPolicy.records.maxTradeUsd) {
    blockReasons.push(
      `Trade size $${input.proposedTradeUsd} exceeds ENS policy cap ($${ensPolicy.records.maxTradeUsd})`,
    );
  }
  if (input.proposedSlippageBps > ensPolicy.records.maxSlippageBps) {
    blockReasons.push(
      `Slippage ${input.proposedSlippageBps} bps exceeds ENS policy cap (${ensPolicy.records.maxSlippageBps} bps)`,
    );
  }
  if (!ensPolicy.records.allowedTokens.includes(tokenUpper)) {
    blockReasons.push(
      `Token ${tokenUpper} not in ENS allowlist [${ensPolicy.records.allowedTokens.join(", ")}]`,
    );
  }
  if (!x402Probe.x402Active) {
    blockReasons.push(`x402 signal endpoint ${x402Probe.endpointPath} did not return HTTP 402 handshake`);
  }

  const decision: RiskCycleReport["decision"] =
    blockReasons.length === 0 ? "APPROVED_FOR_EXECUTION" : "BLOCKED_BY_ENS_POLICY";
  const timestamp = new Date().toISOString();
  const cycleId = `sd-${Date.now().toString(36)}`;

  const corePayload = {
    schema: "sentineldesk.hcs.audit.v1" as const,
    cycleId,
    ensNode: ensPolicy.nodeHash,
    signalDigestSha256: x402Probe.signalDigestSha256,
    proposedTradeUsd: input.proposedTradeUsd,
    proposedSlippageBps: input.proposedSlippageBps,
    targetToken: tokenUpper,
    decision,
  };
  const payloadSha256 = createHash("sha256").update(JSON.stringify(corePayload)).digest("hex");

  return {
    cycleId,
    timestamp,
    decision,
    blockReasons,
    ensPolicy,
    erc8004,
    x402Probe,
    uniswapV4,
    hedera,
    hcsAuditPayload: { ...corePayload, payloadSha256 },
  };
}
