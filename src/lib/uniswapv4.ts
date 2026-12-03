import { createPublicClient, encodeFunctionData, http, parseUnits } from "viem";
import { baseSepolia } from "viem/chains";
import { SENTINEL_CONFIG } from "./config";

const ERC20_BALANCE_ABI = [
  {
    name: "balanceOf",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
] as const;

const PERMIT2_APPROVE_ABI = [
  {
    name: "approve",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "token", type: "address" },
      { name: "spender", type: "address" },
      { name: "amount", type: "uint160" },
      { name: "expiration", type: "uint48" },
    ],
    outputs: [],
  },
] as const;

export interface UniswapV4State {
  chain: "Base Sepolia (84532)";
  latestBlock: string;
  agentWallet: string;
  baseSepoliaEthBalance: string;
  baseSepoliaUsdcBalance: string;
  contracts: {
    poolManager: { address: string; deployed: boolean };
    universalRouter: { address: string; deployed: boolean };
    quoter: { address: string; deployed: boolean };
    stateView: { address: string; deployed: boolean };
    permit2: { address: string; deployed: boolean };
  };
  permit2SampleCalldata: string;
  routingArchitecture: string;
  checkedAt: string;
}

export async function readUniswapV4State(): Promise<UniswapV4State> {
  const client = createPublicClient({
    chain: baseSepolia,
    transport: http(SENTINEL_CONFIG.baseSepolia.rpc, { timeout: 10_000 }),
  });

  const uv4 = SENTINEL_CONFIG.baseSepolia.uniswapV4;

  const [blockNum, ethWei, usdcRaw, pmCode, urCode, qCode, svCode, p2Code] = await Promise.all([
    client.getBlockNumber().catch(() => 0n),
    client.getBalance({ address: SENTINEL_CONFIG.agentWallet }).catch(() => 0n),
    client
      .readContract({
        address: SENTINEL_CONFIG.baseSepolia.usdc,
        abi: ERC20_BALANCE_ABI,
        functionName: "balanceOf",
        args: [SENTINEL_CONFIG.agentWallet],
      })
      .catch(() => 0n),
    client.getCode({ address: uv4.poolManager }).catch(() => undefined),
    client.getCode({ address: uv4.universalRouter }).catch(() => undefined),
    client.getCode({ address: uv4.quoter }).catch(() => undefined),
    client.getCode({ address: uv4.stateView }).catch(() => undefined),
    client.getCode({ address: uv4.permit2 }).catch(() => undefined),
  ]);

  const isDeployed = (c: string | undefined) => Boolean(c && c !== "0x");
  const expiration = Math.floor(Date.now() / 1000) + 86400 * 7;
  const permit2SampleCalldata = encodeFunctionData({
    abi: PERMIT2_APPROVE_ABI,
    functionName: "approve",
    args: [
      SENTINEL_CONFIG.baseSepolia.usdc,
      uv4.universalRouter,
      parseUnits("100", 6),
      expiration,
    ],
  });

  return {
    chain: "Base Sepolia (84532)",
    latestBlock: blockNum.toString(),
    agentWallet: SENTINEL_CONFIG.agentWallet,
    baseSepoliaEthBalance: (Number(ethWei) / 1e18).toFixed(6),
    baseSepoliaUsdcBalance: (Number(usdcRaw) / 1e6).toFixed(2),
    contracts: {
      poolManager: { address: uv4.poolManager, deployed: isDeployed(pmCode) },
      universalRouter: { address: uv4.universalRouter, deployed: isDeployed(urCode) },
      quoter: { address: uv4.quoter, deployed: isDeployed(qCode) },
      stateView: { address: uv4.stateView, deployed: isDeployed(svCode) },
      permit2: { address: uv4.permit2, deployed: isDeployed(p2Code) },
    },
    permit2SampleCalldata,
    routingArchitecture: "Quoter -> Permit2 -> UniversalRouter (v4 flash-accounting safe path)",
    checkedAt: new Date().toISOString(),
  };
}
