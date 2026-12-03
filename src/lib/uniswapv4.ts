import { createPublicClient, http } from "viem";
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

export interface UniswapV4State {
  chain: "Base Sepolia (84532)";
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
  routingArchitecture: string;
  checkedAt: string;
}

export async function readUniswapV4State(): Promise<UniswapV4State> {
  const client = createPublicClient({
    chain: baseSepolia,
    transport: http(SENTINEL_CONFIG.baseSepolia.rpc, { timeout: 10_000 }),
  });

  const uv4 = SENTINEL_CONFIG.baseSepolia.uniswapV4;

  const [ethWei, usdcRaw, pmCode, urCode, qCode, svCode, p2Code] = await Promise.all([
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

  return {
    chain: "Base Sepolia (84532)",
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
    routingArchitecture: "Quoter -> Permit2 -> UniversalRouter (v4 flash-accounting safe path)",
    checkedAt: new Date().toISOString(),
  };
}
