import assert from "node:assert/strict";
import { runAutonomousRiskCycle } from "../src/lib/engine";

async function runTests() {
  console.log("Running SentinelDesk Risk Engine & Multi-Chain Integration Tests...\n");

  // 1. Valid trade within ENS policy cap ($120 <= $250, 30 bps <= 50 bps, WETH allowed)
  const approved = await runAutonomousRiskCycle({
    ensName: "sentineldesk.eth",
    signalPath: "/v1/macro/us-tga-liquidity",
    proposedTradeUsd: 120,
    proposedSlippageBps: 30,
    targetToken: "WETH",
  });
  assert.equal(approved.decision, "APPROVED_FOR_EXECUTION", "Expected valid trade to be approved");
  assert.equal(approved.blockReasons.length, 0, "Expected zero block reasons");
  assert.equal(approved.x402Probe.x402Active, true, "Expected live x402 HTTP 402 handshake");
  assert.equal(approved.hcsAuditPayload.payloadSha256.length, 64, "Expected 64-hex SHA-256 audit digest");
  assert.equal(approved.hedera.hcsTopicId, "0.0.11719889", "Expected verified Hedera HCS Topic ID");
  console.log("  [PASS] 1. Approved cycle within ENS policy + live x402 402 + Hedera HCS Topic");

  // 2. Hard block on oversized trade ($500 > $250 ENS cap)
  const blockedSize = await runAutonomousRiskCycle({
    ensName: "sentineldesk.eth",
    signalPath: "/v1/hydrology/rhine?station=kaub&threshold_cm=115",
    proposedTradeUsd: 500,
    proposedSlippageBps: 30,
    targetToken: "WETH",
  });
  assert.equal(blockedSize.decision, "BLOCKED_BY_ENS_POLICY", "Expected oversized trade to be blocked");
  assert.ok(
    blockedSize.blockReasons.some((r) => r.includes("exceeds ENS policy cap")),
    "Expected ENS trade cap block reason",
  );
  console.log("  [PASS] 2. Hard-blocked oversized trade ($500 > $250 ENS cap)");

  // 3. Hard block on excessive slippage (120 bps > 50 bps) & unallowlisted token (PEPE)
  const blockedMulti = await runAutonomousRiskCycle({
    ensName: "sentineldesk.eth",
    signalPath: "/v1/weather/us-hdd",
    proposedTradeUsd: 100,
    proposedSlippageBps: 120,
    targetToken: "PEPE",
  });
  assert.equal(blockedMulti.decision, "BLOCKED_BY_ENS_POLICY", "Expected slippage + token violation block");
  assert.equal(blockedMulti.blockReasons.length, 2, "Expected 2 distinct policy violation reasons");
  console.log("  [PASS] 3. Hard-blocked slippage overflow (120 bps) + non-allowlisted token (PEPE)");

  // 4. Verify Uniswap v4 Base Sepolia contracts & ERC-8004 registries deployed on-chain
  assert.equal(approved.uniswapV4.contracts.poolManager.deployed, true, "PoolManager must be deployed");
  assert.equal(approved.uniswapV4.contracts.universalRouter.deployed, true, "UniversalRouter must be deployed");
  assert.equal(approved.uniswapV4.contracts.quoter.deployed, true, "Quoter must be deployed");
  assert.equal(approved.uniswapV4.contracts.permit2.deployed, true, "Permit2 must be deployed");
  assert.equal(approved.erc8004.identityContractDeployed, true, "ERC-8004 Identity must be deployed");
  assert.equal(approved.erc8004.reputationContractDeployed, true, "ERC-8004 Reputation must be deployed");
  console.log("  [PASS] 4. All Base Sepolia Uniswap v4 & ERC-8004 contracts verified live on-chain");

  console.log("\nALL 4 SENTINELDESK TESTS PASSED!");
}

runTests().catch((err) => {
  console.error("TEST FAILED:", err);
  process.exit(1);
});
