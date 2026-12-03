import { NextRequest, NextResponse } from "next/server";
import { readEnsPolicy } from "@/lib/ens";
import { readErc8004Status } from "@/lib/erc8004";
import { readHederaTestnetState } from "@/lib/hedera";
import { readUniswapV4State } from "@/lib/uniswapv4";
import { probeX402Signal } from "@/lib/x402";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  const ensName = req.nextUrl.searchParams.get("ens") || undefined;
  const signalPath = req.nextUrl.searchParams.get("signal") || "/v1/macro/us-tga-liquidity";

  const [ensPolicy, erc8004, x402Probe, uniswapV4, hedera] = await Promise.all([
    readEnsPolicy(ensName),
    readErc8004Status(origin),
    probeX402Signal(signalPath),
    readUniswapV4State(),
    readHederaTestnetState(),
  ]);

  return NextResponse.json({
    ok: true,
    ensPolicy,
    erc8004,
    x402Probe,
    uniswapV4,
    hedera,
  });
}
