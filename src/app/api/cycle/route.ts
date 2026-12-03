import { NextRequest, NextResponse } from "next/server";
import { runAutonomousRiskCycle } from "@/lib/engine";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      ensName?: string;
      signalPath?: string;
      proposedTradeUsd?: number;
      proposedSlippageBps?: number;
      targetToken?: string;
    };

    const report = await runAutonomousRiskCycle(
      {
        ensName: body.ensName,
        signalPath: body.signalPath || "/v1/macro/us-tga-liquidity",
        proposedTradeUsd: Number(body.proposedTradeUsd ?? 100),
        proposedSlippageBps: Number(body.proposedSlippageBps ?? 30),
        targetToken: String(body.targetToken || "WETH"),
      },
      req.nextUrl.origin,
    );

    return NextResponse.json({ ok: true, report });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : String(err) },
      { status: 400 },
    );
  }
}
