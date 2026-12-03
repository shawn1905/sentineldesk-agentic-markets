import { createPublicClient, http } from "viem";
import { sepolia } from "viem/chains";
import { namehash, normalize } from "viem/ens";
import { SENTINEL_CONFIG } from "./config";

export interface EnsPolicyState {
  ensName: string;
  normalizedName: string;
  nodeHash: string;
  chain: "Ethereum Sepolia (11155111)";
  resolvedAddress: string | null;
  source: "onchain-ens" | "policy-fallback";
  records: {
    maxTradeUsd: number;
    maxSlippageBps: number;
    allowedTokens: string[];
    x402Provider: string;
    erc8004Registry: string;
  };
  rawRecords: Record<string, string | null>;
  sepoliaEthBalance: string;
  checkedAt: string;
}

const DEFAULT_POLICY = {
  maxTradeUsd: 250,
  maxSlippageBps: 50,
  allowedTokens: ["USDC", "WETH", "HBAR"],
  x402Provider: SENTINEL_CONFIG.x402.baseUrl,
  erc8004Registry: SENTINEL_CONFIG.erc8004.identityRegistry,
};

const POLICY_KEYS = [
  "agent.policy.maxTradeUsd",
  "agent.policy.maxSlippageBps",
  "agent.policy.allowedTokens",
  "agent.x402.provider",
  "agent.erc8004.registry",
] as const;

export async function readEnsPolicy(ensNameInput?: string): Promise<EnsPolicyState> {
  const rawName = (ensNameInput || SENTINEL_CONFIG.sepolia.policyEnsName).trim();
  const normalizedName = normalize(rawName);
  const nodeHash = namehash(normalizedName);

  const client = createPublicClient({
    chain: sepolia,
    transport: http(SENTINEL_CONFIG.sepolia.rpc, { timeout: 10_000 }),
  });

  let resolvedAddress: string | null = null;
  let sepoliaEthBalance = "0.000000";
  const rawRecords: Record<string, string | null> = {};

  try {
    const balWei = await client.getBalance({ address: SENTINEL_CONFIG.agentWallet });
    sepoliaEthBalance = (Number(balWei) / 1e18).toFixed(6);
  } catch {
    // keep default
  }

  try {
    resolvedAddress = await client.getEnsAddress({ name: normalizedName });
  } catch {
    resolvedAddress = null;
  }

  await Promise.all(
    POLICY_KEYS.map(async (key) => {
      try {
        rawRecords[key] = await client.getEnsText({ name: normalizedName, key });
      } catch {
        rawRecords[key] = null;
      }
    }),
  );

  const hasAnyOnchainRecord = Object.values(rawRecords).some((v) => Boolean(v));
  const maxTradeUsd = rawRecords["agent.policy.maxTradeUsd"]
    ? Number(rawRecords["agent.policy.maxTradeUsd"]) || DEFAULT_POLICY.maxTradeUsd
    : DEFAULT_POLICY.maxTradeUsd;
  const maxSlippageBps = rawRecords["agent.policy.maxSlippageBps"]
    ? Number(rawRecords["agent.policy.maxSlippageBps"]) || DEFAULT_POLICY.maxSlippageBps
    : DEFAULT_POLICY.maxSlippageBps;
  const allowedTokens = rawRecords["agent.policy.allowedTokens"]
    ? rawRecords["agent.policy.allowedTokens"]!
        .split(",")
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean)
    : DEFAULT_POLICY.allowedTokens;

  return {
    ensName: rawName,
    normalizedName,
    nodeHash,
    chain: "Ethereum Sepolia (11155111)",
    resolvedAddress,
    source: hasAnyOnchainRecord ? "onchain-ens" : "policy-fallback",
    records: {
      maxTradeUsd,
      maxSlippageBps,
      allowedTokens,
      x402Provider: rawRecords["agent.x402.provider"] || DEFAULT_POLICY.x402Provider,
      erc8004Registry: rawRecords["agent.erc8004.registry"] || DEFAULT_POLICY.erc8004Registry,
    },
    rawRecords,
    sepoliaEthBalance,
    checkedAt: new Date().toISOString(),
  };
}
