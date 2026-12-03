export const SENTINEL_CONFIG = {
  appName: "SentinelDesk",
  version: "1.0.0",
  agentWallet: "0xA86c87D80305fD9C25C00cD9DA343a91fbd1f021" as `0x${string}`,
  hedera: {
    network: "testnet",
    chainId: 296,
    accountId: process.env.HEDERA_ACCOUNT_ID || "0.0.11707272",
    evmRpc: "https://testnet.hashio.io/api",
    mirrorNode: "https://testnet.mirrornode.hedera.com/api/v1",
    explorerBase: "https://hashscan.io/testnet",
    hcsTopicId: process.env.HEDERA_HCS_TOPIC_ID || "0.0.11719889",
  },
  sepolia: {
    chainId: 11155111,
    rpc: "https://ethereum-sepolia-rpc.publicnode.com",
    explorerBase: "https://sepolia.etherscan.io",
    ensName: process.env.SENTINEL_ENS_NAME || "vitalik.eth",
    policyEnsName: process.env.SENTINEL_POLICY_ENS || "sentineldesk.eth",
  },
  baseSepolia: {
    chainId: 84532,
    rpc: "https://sepolia.base.org",
    explorerBase: "https://sepolia.basescan.org",
    usdc: "0x036CbD53842c5426634e7929541eC2318f3dCF7e" as `0x${string}`,
    weth: "0x4200000000000000000000000000000000000006" as `0x${string}`,
    uniswapV4: {
      poolManager: "0x05E73354cFDd6745C338b50BcFDfA3Aa6fA03408" as `0x${string}`,
      universalRouter: "0x492e6456d9528771018deb9e87ef7750ef184104" as `0x${string}`,
      quoter: "0x5e6B8B8AFA7e5CEF6C09dd2A67aBA9FB12C75623" as `0x${string}`,
      stateView: "0x571291b572ed32ce6751a2cb2486ebee8defb9b4" as `0x${string}`,
      permit2: "0x000000000022D473030F116dDEE9F6B43aC78BA3" as `0x${string}`,
    },
  },
  erc8004: {
    identityRegistry: "0x8004A818BFB912233c491871b3d84c89A494BD9e" as `0x${string}`,
    reputationRegistry: "0x8004B663056A597Dffe9eCcC1965A193B7388713" as `0x${string}`,
  },
  x402: {
    baseUrl:
      process.env.X402_SIGNAL_BASE_URL ||
      "https://x402-public-domain-signals.x402-zero-proxy-api.workers.dev",
    endpoints: [
      { id: "us-tga-liquidity", label: "US Treasury TGA Liquidity", path: "/v1/macro/us-tga-liquidity" },
      { id: "rhine", label: "Rhine Hydrology (Kaub)", path: "/v1/hydrology/rhine?station=kaub&threshold_cm=115" },
      { id: "us-hdd", label: "NOAA Heating Degree Days", path: "/v1/weather/us-hdd" },
      { id: "us-nowcast", label: "NWS Weather Nowcast (NYC)", path: "/v1/weather/us-nowcast?city=nyc&threshold_f=46" },
      { id: "sec-filings", label: "SEC EDGAR Recent Filings (MSTR)", path: "/v1/sec/recent-filings?ticker=MSTR&form=8-K&limit=5" },
    ],
  },
} as const;
