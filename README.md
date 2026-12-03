# SentinelDesk — Autonomous Risk-Guarded Cross-Chain Agentic Desk

> Built from scratch for **ETHGlobal Agentic Markets** (Dec 3–10, 2026).  
> Target Sponsor Tracks: **Hedera ($15k)** · **Uniswap Foundation ($5k)** · **ENS ($5k)** + **x402 & ERC-8004**.

## Architecture

```text
[1. ENS Identity & Risk Policy Layer (Ethereum Sepolia 11155111)]
    └─ viem/ens normalize + namehash + getEnsText:
       agent.policy.maxTradeUsd / maxSlippageBps / allowedTokens / x402.provider
         │
         ▼
[2. ERC-8004 Trustless Agent Identity (Base Sepolia 84532)]
    └─ Serves /.well-known/agent-card.json (eip-8004#registration-v1, x402Support: true)
    └─ Verifies official CREATE2 Identity (0x8004A818...) & Reputation (0x8004B663...) registries
         │
         ▼
[3. Live Paid Signal Discovery via x402 (Cloudflare Edge)]
    └─ Probes live HTTP 402 Payment-Required federal/public-domain telemetry API
       (US Treasury TGA, Rhine Hydrology, NOAA HDD, NWS Nowcast, SEC EDGAR)
    └─ Computes deterministic SHA-256 signal digest
         │
         ▼
[4. Autonomous Risk Guard & Uniswap v4 Execution Stack (Base Sepolia 84532)]
    └─ Enforces ENS policy limits (hard-blocks oversized trades or unauthorized tokens)
    └─ Verifies live Uniswap v4 PoolManager, Quoter, StateView, Permit2, Universal Router
         │
         ▼
[5. Immutable Audit Trail on Hedera Testnet (Chain 296)]
    └─ Reads live Mirror Node state for Agent Account 0.0.11707272 (10 HBAR)
    └─ Anchors SHA-256 decision payloads via @hiero-ledger/sdk HCS TopicCreate & TopicMessageSubmit
```

## Verified Live Deployments & On-Chain Proof
- **Live Web Console (Vercel)**: `https://sentineldesk-agentic-markets.vercel.app`
- **ERC-8004 Agent Card**: `https://sentineldesk-agentic-markets.vercel.app/.well-known/agent-card.json`
- **Hedera Testnet HCS Audit Topic**: [`0.0.11719889`](https://hashscan.io/testnet/topic/0.0.11719889) (Anchored Seq #1 TxId: `0.0.11719860@1796337055.090707599`)
- **Live x402 Signal Provider**: `https://x402-public-domain-signals.x402-zero-proxy-api.workers.dev/`

## Quick Start

```bash
npm install
npm run dev
```

Run a dry-run or live Hedera Testnet HCS audit cycle:

```bash
cp .env.example .env
npm run cycle:live
```
