import { NextRequest, NextResponse } from "next/server";
import { SENTINEL_CONFIG } from "@/lib/config";

export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  return NextResponse.json({
    type: "https://eips.ethereum.org/EIPS/eip-8004#registration-v1",
    name: "SentinelDesk Autonomous Risk Agent",
    description:
      "Cross-chain risk-guarded agentic trading & paid data market desk combining ENS policy records, x402 federal/public-domain signals, Uniswap v4 Base Sepolia execution, and Hedera Consensus Service (HCS) immutable audit logging.",
    image: `${origin}/icon.svg`,
    active: true,
    x402Support: true,
    supportedTrust: ["reputation"],
    agentWallet: SENTINEL_CONFIG.agentWallet,
    hederaAccountId: SENTINEL_CONFIG.hedera.accountId,
    registries: {
      erc8004Identity: SENTINEL_CONFIG.erc8004.identityRegistry,
      erc8004Reputation: SENTINEL_CONFIG.erc8004.reputationRegistry,
    },
    services: [
      {
        name: "A2A",
        endpoint: `${origin}/api/cycle`,
      },
      {
        name: "x402-Signals",
        endpoint: SENTINEL_CONFIG.x402.baseUrl,
      },
    ],
  });
}
