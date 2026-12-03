import { createHash } from "crypto";
import { SENTINEL_CONFIG } from "./config";

export interface X402ProbeResult {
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
  providerMetadata: Record<string, unknown> | null;
  checkedAt: string;
}

export async function probeX402Signal(endpointPath = "/v1/macro/us-tga-liquidity"): Promise<X402ProbeResult> {
  const baseUrl = SENTINEL_CONFIG.x402.baseUrl.replace(/\/$/, "");
  const [rootRes, signalRes] = await Promise.all([
    fetch(`${baseUrl}/`, { headers: { Accept: "application/json" }, cache: "no-store" }).catch(() => null),
    fetch(`${baseUrl}${endpointPath}`, { headers: { Accept: "application/json" }, cache: "no-store" }).catch(
      () => null,
    ),
  ]);

  let providerMetadata: Record<string, unknown> | null = null;
  if (rootRes && rootRes.ok) {
    try {
      providerMetadata = (await rootRes.json()) as Record<string, unknown>;
    } catch {
      providerMetadata = null;
    }
  }

  const httpStatus = signalRes ? signalRes.status : 0;
  const paymentHeader =
    signalRes?.headers.get("payment-required") ||
    signalRes?.headers.get("x-payment-required") ||
    signalRes?.headers.get("www-authenticate") ||
    "";
  const bodyText = signalRes ? (await signalRes.text()).slice(0, 2000) : "";

  const paymentMeta = (providerMetadata?.payment as Record<string, string> | undefined) || {};
  const digest = createHash("sha256")
    .update(`${endpointPath}|${httpStatus}|${paymentHeader}|${bodyText.slice(0, 400)}`)
    .digest("hex");

  return {
    providerUrl: baseUrl,
    endpointPath,
    httpStatus,
    x402Active: httpStatus === 402 || Boolean(paymentHeader),
    paymentHeaderPresent: Boolean(paymentHeader),
    network: paymentMeta.network || "eip155:8453",
    asset: paymentMeta.asset || "USDC (Base)",
    payTo: paymentMeta.payTo || SENTINEL_CONFIG.agentWallet,
    facilitator: paymentMeta.facilitator || "https://facilitator.payai.network",
    signalDigestSha256: digest,
    providerMetadata,
    checkedAt: new Date().toISOString(),
  };
}
