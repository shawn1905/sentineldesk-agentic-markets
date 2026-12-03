"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  CheckCircle2,
  ExternalLink,
  Layers,
  Lock,
  Play,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Wallet,
} from "lucide-react";

interface StatusPayload {
  ok: boolean;
  ensPolicy: {
    ensName: string;
    normalizedName: string;
    nodeHash: string;
    chain: string;
    resolvedAddress: string | null;
    source: string;
    records: {
      maxTradeUsd: number;
      maxSlippageBps: number;
      allowedTokens: string[];
      x402Provider: string;
      erc8004Registry: string;
    };
    sepoliaEthBalance: string;
  };
  erc8004: {
    chain: string;
    identityRegistry: string;
    reputationRegistry: string;
    identityContractDeployed: boolean;
    reputationContractDeployed: boolean;
    agentIdentityBalance: number;
    agentCardUrl: string;
  };
  x402Probe: {
    providerUrl: string;
    endpointPath: string;
    httpStatus: number;
    x402Active: boolean;
    paymentHeaderPresent: boolean;
    network: string;
    asset: string;
    payTo: string;
    facilitator: string;
    signalDigestSha256: string;
  };
  uniswapV4: {
    chain: string;
    latestBlock?: string;
    baseSepoliaEthBalance: string;
    baseSepoliaUsdcBalance: string;
    routingArchitecture: string;
    permit2SampleCalldata?: string;
    contracts: Record<string, { address: string; deployed: boolean }>;
  };
  hedera: {
    network: string;
    accountId: string;
    evmAddress: string;
    hbarBalance: string;
    explorerAccountUrl: string;
    hcsTopicId: string | null;
    recentHcsMessages: Array<{
      sequenceNumber: number;
      consensusTimestamp: string;
      messagePreview: string;
    }>;
  };
}

interface CycleReport {
  cycleId: string;
  timestamp: string;
  decision: "APPROVED_FOR_EXECUTION" | "BLOCKED_BY_ENS_POLICY";
  blockReasons: string[];
  hcsAuditPayload: {
    schema: string;
    cycleId: string;
    ensNode: string;
    signalDigestSha256: string;
    proposedTradeUsd: number;
    proposedSlippageBps: number;
    targetToken: string;
    decision: string;
    payloadSha256: string;
  };
}

const SIGNALS = [
  { path: "/v1/macro/us-tga-liquidity", label: "US Treasury TGA Liquidity" },
  { path: "/v1/hydrology/rhine?station=kaub&threshold_cm=115", label: "Rhine Hydrology (Kaub)" },
  { path: "/v1/weather/us-hdd", label: "NOAA Heating Degree Days" },
  { path: "/v1/weather/us-nowcast?city=nyc&threshold_f=46", label: "NWS Weather Nowcast (NYC)" },
  { path: "/v1/sec/recent-filings?ticker=MSTR&form=8-K&limit=5", label: "SEC EDGAR Recent Filings" },
];

export default function SentinelDashboard() {
  const [status, setStatus] = useState<StatusPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [ensInput, setEnsInput] = useState("sentineldesk.eth");
  const [signalPath, setSignalPath] = useState("/v1/macro/us-tga-liquidity");
  const [tradeUsd, setTradeUsd] = useState(120);
  const [slippageBps, setSlippageBps] = useState(30);
  const [targetToken, setTargetToken] = useState("WETH");
  const [running, setRunning] = useState(false);
  const [cycleReport, setCycleReport] = useState<CycleReport | null>(null);
  const [connectedWallet, setConnectedWallet] = useState<string | null>(null);
  const [walletMsg, setWalletMsg] = useState<string>("");

  async function handleConnectWallet() {
    const eth = (window as unknown as { ethereum?: { request: (a: { method: string; params?: unknown[] }) => Promise<unknown> } }).ethereum;
    if (!eth) {
      setWalletMsg("No injected EIP-1193 wallet found (install MetaMask or Rabby).");
      return;
    }
    try {
      const accounts = (await eth.request({ method: "eth_requestAccounts" })) as string[];
      if (accounts?.[0]) {
        setConnectedWallet(accounts[0]);
        setWalletMsg(`Connected ${accounts[0].slice(0, 6)}...${accounts[0].slice(-4)}`);
      }
    } catch (e) {
      setWalletMsg(e instanceof Error ? e.message : "Wallet connection rejected");
    }
  }

  const loadStatus = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/status?ens=${encodeURIComponent(ensInput)}&signal=${encodeURIComponent(signalPath)}`,
        { cache: "no-store" },
      );
      const data = (await res.json()) as StatusPayload;
      setStatus(data);
    } finally {
      setLoading(false);
    }
  }, [ensInput, signalPath]);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  async function handleRunCycle() {
    setRunning(true);
    try {
      const res = await fetch("/api/cycle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ensName: ensInput,
          signalPath,
          proposedTradeUsd: tradeUsd,
          proposedSlippageBps: slippageBps,
          targetToken,
        }),
      });
      const data = (await res.json()) as { ok: boolean; report?: CycleReport };
      if (data.ok && data.report) {
        setCycleReport(data.report);
      }
    } finally {
      setRunning(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      {/* Header */}
      <header className="mb-8 flex flex-col gap-4 border-b border-slate-800/80 pb-6 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
            <Activity className="h-3.5 w-3.5" />
            ETHGlobal Agentic Markets · Hedera + Uniswap v4 + ENS + x402 + ERC-8004
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">SentinelDesk</h1>
          <p className="mt-1 text-sm text-slate-400">
            Autonomous risk-guarded cross-chain trading &amp; paid data market desk with live multi-chain telemetry.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => void handleConnectWallet()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20"
          >
            <Wallet className="h-3.5 w-3.5" />
            {connectedWallet ? `${connectedWallet.slice(0, 6)}...${connectedWallet.slice(-4)}` : "Connect Wallet"}
          </button>
          <a
            href="/.well-known/agent-card.json"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:border-cyan-500/60"
          >
            ERC-8004 Agent Card <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <button
            onClick={() => void loadStatus()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh Live RPCs
          </button>
        </div>
      </header>
      {walletMsg && (
        <div className="mb-4 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2 font-mono text-xs text-slate-300">
          Wallet: {walletMsg}
        </div>
      )}

      {/* Live Multi-Chain Wallet Strip */}
      <section className="mb-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-300">
              <Wallet className="h-3.5 w-3.5" /> Hedera Testnet (Chain 296)
            </span>
            {status?.hedera.explorerAccountUrl && (
              <a
                href={status.hedera.explorerAccountUrl}
                target="_blank"
                rel="noreferrer"
                className="text-cyan-400 hover:underline"
              >
                HashScan ↗
              </a>
            )}
          </div>
          <div className="mt-2 text-2xl font-bold text-white">
            {status ? `${status.hedera.hbarBalance} HBAR` : "Loading..."}
          </div>
          <div className="mt-1 font-mono text-xs text-slate-400">
            Account: {status?.hedera.accountId || "0.0.11707272"}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-medium text-blue-300">
              <Layers className="h-3.5 w-3.5" /> Base Sepolia (Uniswap v4 + ERC-8004)
            </span>
            <a
              href="https://sepolia.basescan.org/address/0xA86c87D80305fD9C25C00cD9DA343a91fbd1f021"
              target="_blank"
              rel="noreferrer"
              className="text-cyan-400 hover:underline"
            >
              BaseScan ↗
            </a>
          </div>
          <div className="mt-2 text-2xl font-bold text-white">
            {status ? `${status.uniswapV4.baseSepoliaUsdcBalance} USDC` : "Loading..."}
          </div>
          <div className="mt-1 font-mono text-xs text-slate-400">
            Gas: {status ? `${status.uniswapV4.baseSepoliaEthBalance} ETH` : "..."}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-medium text-purple-300">
              <Lock className="h-3.5 w-3.5" /> Ethereum Sepolia (ENS Policy Layer)
            </span>
            <a
              href="https://sepolia.etherscan.io/address/0xA86c87D80305fD9C25C00cD9DA343a91fbd1f021"
              target="_blank"
              rel="noreferrer"
              className="text-cyan-400 hover:underline"
            >
              Etherscan ↗
            </a>
          </div>
          <div className="mt-2 text-2xl font-bold text-white">
            {status ? `${status.ensPolicy.sepoliaEthBalance} ETH` : "Loading..."}
          </div>
          <div className="mt-1 font-mono text-xs text-slate-400">
            Node: {status ? `${status.ensPolicy.nodeHash.slice(0, 18)}...` : "..."}
          </div>
        </div>
      </section>

      {/* Interactive Autonomous Risk Cycle Simulator */}
      <section className="mb-8 rounded-2xl border border-cyan-500/30 bg-slate-900/80 p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-white">Interactive Autonomous Risk &amp; Execution Cycle</h2>
            <p className="text-xs text-slate-400">
              Probes live ENS policy, live x402 HTTP 402 signal handshake, Base Sepolia Uniswap v4 contracts, and builds
              a deterministic Hedera HCS audit payload. Try setting Trade USD &gt; 250 to trigger an ENS Policy Hard Block.
            </p>
          </div>
          <button
            onClick={() => void handleRunCycle()}
            disabled={running}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
          >
            <Play className="h-4 w-4" />
            {running ? "Running Live Cycle..." : "Run Autonomous Cycle"}
          </button>
        </div>

        <div className="grid gap-3 md:grid-cols-5">
          <label className="block">
            <span className="text-xs text-slate-400">ENS Policy Name</span>
            <input
              value={ensInput}
              onChange={(e) => setEnsInput(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </label>
          <label className="block md:col-span-2">
            <span className="text-xs text-slate-400">Live x402 Signal Endpoint</span>
            <select
              value={signalPath}
              onChange={(e) => setSignalPath(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            >
              {SIGNALS.map((s) => (
                <option key={s.path} value={s.path}>
                  {s.label} ({s.path})
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-xs text-slate-400">Proposed Trade (USD)</span>
            <input
              type="number"
              value={tradeUsd}
              onChange={(e) => setTradeUsd(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="block">
              <span className="text-xs text-slate-400">Slip (bps)</span>
              <input
                type="number"
                value={slippageBps}
                onChange={(e) => setSlippageBps(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-sm text-white"
              />
            </label>
            <label className="block">
              <span className="text-xs text-slate-400">Token</span>
              <input
                value={targetToken}
                onChange={(e) => setTargetToken(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-sm text-white"
              />
            </label>
          </div>
        </div>

        {cycleReport && (
          <div
            className={`mt-5 rounded-xl border p-4 ${
              cycleReport.decision === "APPROVED_FOR_EXECUTION"
                ? "border-emerald-500/40 bg-emerald-950/30"
                : "border-rose-500/40 bg-rose-950/30"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-semibold">
                {cycleReport.decision === "APPROVED_FOR_EXECUTION" ? (
                  <ShieldCheck className="h-5 w-5 text-emerald-400" />
                ) : (
                  <ShieldAlert className="h-5 w-5 text-rose-400" />
                )}
                <span>Decision: {cycleReport.decision}</span>
              </div>
              <span className="font-mono text-xs text-slate-400">
                Cycle {cycleReport.cycleId} · {cycleReport.timestamp}
              </span>
            </div>

            {cycleReport.blockReasons.length > 0 && (
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-rose-200">
                {cycleReport.blockReasons.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            )}

            <div className="mt-3 rounded-lg bg-slate-950/90 p-3 font-mono text-xs text-cyan-200">
              <div className="mb-1 text-slate-400">Hedera HCS Immutable Audit Payload (SHA-256 anchored):</div>
              <pre className="overflow-x-auto whitespace-pre-wrap">
                {JSON.stringify(cycleReport.hcsAuditPayload, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </section>

      {/* 5-Layer Live Verification Grid */}
      <section className="grid gap-4 md:grid-cols-2">
        {/* Layer 1: ENS */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <h3 className="text-sm font-semibold text-purple-300">1. ENS Identity &amp; Risk Policy (Sepolia)</h3>
          <p className="mt-1 text-xs text-slate-400">
            Normalized via <code className="text-slate-200">viem/ens</code> · Source:{" "}
            <span className="text-slate-200">{status?.ensPolicy.source || "..."}</span>
          </p>
          <dl className="mt-3 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <dt className="text-slate-400">agent.policy.maxTradeUsd</dt>
              <dd className="font-mono text-white">${status?.ensPolicy.records.maxTradeUsd ?? 250}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-400">agent.policy.maxSlippageBps</dt>
              <dd className="font-mono text-white">{status?.ensPolicy.records.maxSlippageBps ?? 50} bps</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-400">agent.policy.allowedTokens</dt>
              <dd className="font-mono text-white">
                {status?.ensPolicy.records.allowedTokens.join(", ") || "USDC, WETH, HBAR"}
              </dd>
            </div>
          </dl>
        </div>

        {/* Layer 2: x402 */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <h3 className="text-sm font-semibold text-cyan-300">2. Live x402 Paid Signal Handshake</h3>
          <p className="mt-1 text-xs text-slate-400">
            Commercial-compliant public-domain telemetry (NOAA / WSV / US Treasury / SEC EDGAR)
          </p>
          <dl className="mt-3 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <dt className="text-slate-400">HTTP Status</dt>
              <dd className="font-mono text-emerald-300">
                {status ? `HTTP ${status.x402Probe.httpStatus} (${status.x402Probe.x402Active ? "x402 LIVE" : "WAIT"})` : "..."}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-400">Settlement Network</dt>
              <dd className="font-mono text-white">
                {status?.x402Probe.network} · {status?.x402Probe.asset}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-400">Facilitator</dt>
              <dd className="font-mono text-white">{status?.x402Probe.facilitator}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-400">Signal Digest (SHA-256)</dt>
              <dd className="font-mono text-cyan-200">
                {status ? `${status.x402Probe.signalDigestSha256.slice(0, 20)}...` : "..."}
              </dd>
            </div>
          </dl>
        </div>

        {/* Layer 3: Uniswap v4 */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-pink-300">3. Uniswap v4 Execution Stack (Base Sepolia)</h3>
            {status?.uniswapV4.latestBlock && (
              <span className="font-mono text-[11px] text-slate-400">Block #{status.uniswapV4.latestBlock}</span>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-400">{status?.uniswapV4.routingArchitecture}</p>
          <ul className="mt-3 space-y-1.5 text-xs">
            {status &&
              Object.entries(status.uniswapV4.contracts).map(([name, info]) => (
                <li key={name} className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-slate-300">
                    <CheckCircle2 className={`h-3.5 w-3.5 ${info.deployed ? "text-emerald-400" : "text-slate-600"}`} />
                    {name}
                  </span>
                  <span className="font-mono text-slate-400">
                    {info.address.slice(0, 10)}...{info.address.slice(-6)}
                  </span>
                </li>
              ))}
          </ul>
          {status?.uniswapV4.permit2SampleCalldata && (
            <div className="mt-3 rounded bg-slate-950/80 px-2.5 py-1.5 font-mono text-[11px] text-pink-200/90">
              Permit2 Approve Calldata: {status.uniswapV4.permit2SampleCalldata.slice(0, 38)}...
            </div>
          )}
        </div>

        {/* Layer 4: ERC-8004 + Hedera HCS */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <h3 className="text-sm font-semibold text-emerald-300">4. ERC-8004 Identity &amp; Hedera HCS Audit</h3>
          <dl className="mt-3 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <dt className="text-slate-400">ERC-8004 Identity Registry</dt>
              <dd className="font-mono text-emerald-300">
                {status?.erc8004.identityContractDeployed ? "LIVE ON BASE SEPOLIA" : "CHECKING"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-400">ERC-8004 Reputation Registry</dt>
              <dd className="font-mono text-emerald-300">
                {status?.erc8004.reputationContractDeployed ? "LIVE ON BASE SEPOLIA" : "CHECKING"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-400">Hedera Testnet Account</dt>
              <dd className="font-mono text-white">
                {status?.hedera.accountId} ({status?.hedera.hbarBalance} HBAR)
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-400">Hedera HCS Audit Topic</dt>
              <dd className="font-mono text-cyan-200">
                {status?.hedera.hcsTopicId ? (
                  <a
                    href={`https://hashscan.io/testnet/topic/${status.hedera.hcsTopicId}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-cyan-300 underline hover:text-cyan-200"
                  >
                    {status.hedera.hcsTopicId} (HashScan ↗)
                  </a>
                ) : (
                  "Loading..."
                )}
              </dd>
            </div>
          </dl>
          {status?.hedera.recentHcsMessages && status.hedera.recentHcsMessages.length > 0 && (
            <div className="mt-3 space-y-1.5 border-t border-slate-800 pt-2.5">
              <div className="text-[11px] font-medium text-emerald-300">
                Live Mirror Node HCS Messages ({status.hedera.recentHcsMessages.length})
              </div>
              {status.hedera.recentHcsMessages.slice(0, 3).map((m) => (
                <div key={m.sequenceNumber} className="rounded bg-slate-950/90 p-2 font-mono text-[11px] text-slate-300">
                  <span className="text-emerald-400">Seq #{m.sequenceNumber}</span> · {m.consensusTimestamp}
                  <div className="mt-0.5 truncate text-cyan-200/90">{m.messagePreview}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
