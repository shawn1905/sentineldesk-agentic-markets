#!/usr/bin/env tsx
/**
 * SentinelDesk Live Testnet Cycle Runner
 * Executes real signed Hedera Testnet HCS TopicCreate / TopicMessageSubmit using @hiero-ledger/sdk
 * when HEDERA_ACCOUNT_ID and HEDERA_PRIVATE_KEY are provided in local .env (never committed).
 */
import {
  Client,
  PrivateKey,
  TopicCreateTransaction,
  TopicMessageSubmitTransaction,
} from "@hiero-ledger/sdk";
import { runAutonomousRiskCycle } from "../src/lib/engine";

async function main() {
  const report = await runAutonomousRiskCycle({
    ensName: process.env.SENTINEL_POLICY_ENS || "sentineldesk.eth",
    signalPath: "/v1/macro/us-tga-liquidity",
    proposedTradeUsd: 120,
    proposedSlippageBps: 30,
    targetToken: "WETH",
  });

  console.log("=== SentinelDesk Risk Cycle Report ===");
  console.log(JSON.stringify(report.hcsAuditPayload, null, 2));

  const accountId = process.env.HEDERA_ACCOUNT_ID;
  const privateKeyStr = process.env.HEDERA_PRIVATE_KEY;
  if (!accountId || !privateKeyStr) {
    console.log(
      "\n[DRY-RUN] Set HEDERA_ACCOUNT_ID and HEDERA_PRIVATE_KEY in local .env to anchor this payload on Hedera Testnet HCS.",
    );
    return;
  }

  const client = Client.forTestnet();
  const key = PrivateKey.fromStringECDSA(privateKeyStr);
  client.setOperator(accountId, key);

  let topicId = process.env.HEDERA_HCS_TOPIC_ID;
  if (!topicId) {
    console.log("Creating new Hedera HCS Audit Topic on Testnet...");
    const tx = await new TopicCreateTransaction()
      .setTopicMemo("SentinelDesk ETHGlobal Agentic Markets Audit Log")
      .execute(client);
    const receipt = await tx.getReceipt(client);
    topicId = receipt.topicId?.toString();
    console.log(`Created HCS Topic: ${topicId} (https://hashscan.io/testnet/topic/${topicId})`);
  }

  if (topicId) {
    const submitTx = await new TopicMessageSubmitTransaction()
      .setTopicId(topicId)
      .setMessage(JSON.stringify(report.hcsAuditPayload))
      .execute(client);
    const submitReceipt = await submitTx.getReceipt(client);
    console.log(
      `Anchored HCS message! Status=${submitReceipt.status.toString()} Seq=${submitReceipt.topicSequenceNumber?.toString()} TxId=${submitTx.transactionId.toString()}`,
    );
  }
  client.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
