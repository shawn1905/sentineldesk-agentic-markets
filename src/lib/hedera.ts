import { SENTINEL_CONFIG } from "./config";

export interface HederaAuditMessage {
  sequenceNumber: number;
  consensusTimestamp: string;
  messagePreview: string;
}

export interface HederaTestnetState {
  network: "Hedera Testnet (Chain 296)";
  accountId: string;
  evmAddress: string;
  hbarBalance: string;
  mirrorNodeUrl: string;
  explorerAccountUrl: string;
  hcsTopicId: string | null;
  recentHcsMessages: HederaAuditMessage[];
  checkedAt: string;
}

export async function readHederaTestnetState(): Promise<HederaTestnetState> {
  const mirror = SENTINEL_CONFIG.hedera.mirrorNode;
  const evmAddr = SENTINEL_CONFIG.agentWallet;
  let accountId: string = SENTINEL_CONFIG.hedera.accountId;
  let hbarBalance = "0.0000";

  try {
    const res = await fetch(`${mirror}/accounts/${evmAddr}`, { cache: "no-store" });
    if (res.ok) {
      const d = (await res.json()) as {
        account?: string;
        balance?: { balance?: number };
      };
      if (d.account) accountId = d.account;
      if (typeof d.balance?.balance === "number") {
        hbarBalance = (d.balance.balance / 1e8).toFixed(4);
      }
    }
  } catch {
    // keep defaults
  }

  const hcsTopicId = SENTINEL_CONFIG.hedera.hcsTopicId;
  const recentHcsMessages: HederaAuditMessage[] = [];
  if (hcsTopicId) {
    try {
      const mRes = await fetch(`${mirror}/topics/${hcsTopicId}/messages?limit=5&order=desc`, {
        cache: "no-store",
      });
      if (mRes.ok) {
        const md = (await mRes.json()) as {
          messages?: Array<{
            sequence_number: number;
            consensus_timestamp: string;
            message: string;
          }>;
        };
        for (const msg of md.messages || []) {
          const decoded = Buffer.from(msg.message, "base64").toString("utf8");
          recentHcsMessages.push({
            sequenceNumber: msg.sequence_number,
            consensusTimestamp: msg.consensus_timestamp,
            messagePreview: decoded.slice(0, 220),
          });
        }
      }
    } catch {
      // ignore
    }
  }

  return {
    network: "Hedera Testnet (Chain 296)",
    accountId,
    evmAddress: evmAddr,
    hbarBalance,
    mirrorNodeUrl: `${mirror}/accounts/${evmAddr}`,
    explorerAccountUrl: `${SENTINEL_CONFIG.hedera.explorerBase}/account/${accountId}`,
    hcsTopicId,
    recentHcsMessages,
    checkedAt: new Date().toISOString(),
  };
}
