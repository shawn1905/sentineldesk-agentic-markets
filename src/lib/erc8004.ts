import { createPublicClient, http } from "viem";
import { baseSepolia } from "viem/chains";
import { SENTINEL_CONFIG } from "./config";

const ERC721_BALANCE_ABI = [
  {
    name: "balanceOf",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "owner", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
] as const;

export interface Erc8004Status {
  chain: "Base Sepolia (84532)";
  identityRegistry: string;
  reputationRegistry: string;
  identityContractDeployed: boolean;
  reputationContractDeployed: boolean;
  agentWallet: string;
  agentIdentityBalance: number;
  agentCardUrl: string;
  checkedAt: string;
}

export async function readErc8004Status(origin = ""): Promise<Erc8004Status> {
  const client = createPublicClient({
    chain: baseSepolia,
    transport: http(SENTINEL_CONFIG.baseSepolia.rpc, { timeout: 10_000 }),
  });

  const [idCode, repCode] = await Promise.all([
    client.getCode({ address: SENTINEL_CONFIG.erc8004.identityRegistry }).catch(() => undefined),
    client.getCode({ address: SENTINEL_CONFIG.erc8004.reputationRegistry }).catch(() => undefined),
  ]);

  let agentIdentityBalance = 0;
  if (idCode && idCode !== "0x") {
    try {
      const bal = await client.readContract({
        address: SENTINEL_CONFIG.erc8004.identityRegistry,
        abi: ERC721_BALANCE_ABI,
        functionName: "balanceOf",
        args: [SENTINEL_CONFIG.agentWallet],
      });
      agentIdentityBalance = Number(bal);
    } catch {
      agentIdentityBalance = 0;
    }
  }

  return {
    chain: "Base Sepolia (84532)",
    identityRegistry: SENTINEL_CONFIG.erc8004.identityRegistry,
    reputationRegistry: SENTINEL_CONFIG.erc8004.reputationRegistry,
    identityContractDeployed: Boolean(idCode && idCode !== "0x"),
    reputationContractDeployed: Boolean(repCode && repCode !== "0x"),
    agentWallet: SENTINEL_CONFIG.agentWallet,
    agentIdentityBalance,
    agentCardUrl: `${origin}/.well-known/agent-card.json`,
    checkedAt: new Date().toISOString(),
  };
}
