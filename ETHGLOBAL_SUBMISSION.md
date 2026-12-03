# ETHGlobal `Agentic Markets` — Ready-to-Paste Submission Kit (`SentinelDesk`)

## Project Name
`SentinelDesk`

## Short Tagline (<= 100 chars)
`ENS-governed autonomous trading & x402 paid data desk with Uniswap v4 and Hedera HCS audit trails.`

## Live Links
- **Live Demo URL**: `https://sentineldesk-agentic-markets.vercel.app`
- **Public GitHub Repo**: `https://github.com/shawn1905/sentineldesk-agentic-markets`
- **ERC-8004 Agent Identity Card**: `https://sentineldesk-agentic-markets.vercel.app/.well-known/agent-card.json`
- **Live Hedera Testnet HCS Audit Topic (HashScan)**: `https://hashscan.io/testnet/topic/0.0.11719889`
- **Live x402 Paid Signal Provider (Cloudflare Edge)**: `https://x402-public-domain-signals.x402-zero-proxy-api.workers.dev/`

## Selected Sponsor Tracks (3)
1. **Hedera ($15,000)** — Immutable HCS Audit Trail (`Topic 0.0.11719889`, `@hiero-ledger/sdk`, live Mirror Node message stream) + Agentic x402 paid data workflow.
2. **Uniswap Foundation ($5,000)** — Base Sepolia Uniswap v4 `Quoter -> Permit2 -> UniversalRouter` flash-accounting-safe execution stack & live on-chain contract/block/calldata verification.
3. **ENS ($5,000)** — Ethereum Sepolia ENS `viem/ens` (`normalize`, `namehash`, `getEnsText`) human-readable on-chain risk policy guard (`agent.policy.maxTradeUsd`, `agent.policy.maxSlippageBps`, `agent.policy.allowedTokens`, `agent.x402.provider`, `agent.erc8004.registry`).

## Project Description (Copy-Paste)
Autonomous AI trading agents face three fatal blockers in production: (1) hardcoded, opaque risk limits, (2) reliance on unverified or license-encumbered data feeds, and (3) zero tamper-proof auditability for why a trade was approved or rejected.

**SentinelDesk** solves all three by orchestrating five live on-chain and protocol layers into a single verifiable execution loop:
1. **ENS Policy Guard (Ethereum Sepolia)**: Uses `viem/ens` (`normalize`, `namehash`, `getEnsText`) to resolve human-readable risk limits (`maxTradeUsd`, `maxSlippageBps`, `allowedTokens`) directly from ENS Text Records. Oversized or non-allowlisted trade proposals are deterministically hard-blocked before execution.
2. **ERC-8004 Trustless Agent Identity (Base Sepolia)**: Serves a standards-compliant `/.well-known/agent-card.json` (`eip-8004#registration-v1`, `x402Support: true`) and verifies the live official CREATE2 Identity (`0x8004A818...`) and Reputation (`0x8004B663...`) registries on Base Sepolia.
3. **Live x402 Paid Data Market Handshake**: Probes real commercial-compliant US federal & German public-domain telemetry endpoints (US Treasury TGA Liquidity, Rhine Hydrology, NOAA HDD, NWS Nowcast, SEC EDGAR) over live HTTP `402 Payment Required` (Base USDC + PayAI Facilitator) and anchors the signal's SHA-256 digest.
4. **Uniswap v4 Execution Stack (Base Sepolia)**: Verifies all five Base Sepolia Uniswap v4 core contracts (`PoolManager`, `UniversalRouter`, `Quoter`, `StateView`, `Permit2`) against live chain state and encodes Permit2 approval calldata for flash-accounting-safe routing (`Quoter -> Permit2 -> UniversalRouter`).
5. **Hedera Consensus Service (HCS) Immutable Audit Log (Hedera Testnet, Chain 296)**: Anchors every approved AND policy-blocked decision payload (including ENS node hash, x402 signal SHA-256 digest, and trade parameters) onto live Hedera Testnet HCS Topic `0.0.11719889` via `@hiero-ledger/sdk`, streamed live in the dashboard from Hedera Mirror Node with direct HashScan proof links.

## How It's Made (Copy-Paste)
- **Frontend & API**: Next.js 15 App Router, React 19, TypeScript, Tailwind CSS v4, deployed to Vercel with `ssoProtection: null` for frictionless judge access.
- **On-Chain & Protocol SDKs**: `viem` + `viem/ens` (Ethereum Sepolia & Base Sepolia RPCs, ENS text record resolution, Permit2 calldata encoding, EIP-1193 wallet connect), `@hiero-ledger/sdk` (Hedera Testnet `TopicCreateTransaction` & `TopicMessageSubmitTransaction`), Hedera Mirror Node REST API, and live Cloudflare Workers x402 endpoints.
- **Verified On-Chain Proof**:
  - Hedera HCS Audit Topic: `0.0.11719889` (`https://hashscan.io/testnet/topic/0.0.11719889`)
  - Seq #1 (`APPROVED_FOR_EXECUTION`): `0.0.11719860@1796337055.090707599`
  - Seq #2 (`BLOCKED_BY_ENS_POLICY` at $500 > $250 cap): anchored live on Topic `0.0.11719889`
