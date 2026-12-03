import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SentinelDesk — Cross-Chain Autonomous Risk & x402 Agentic Desk",
  description:
    "ETHGlobal Agentic Markets: ENS Policy Guard + ERC-8004 Identity + Live x402 Signals + Uniswap v4 Base Sepolia + Hedera HCS Immutable Audit Trail",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#070B14] text-slate-100 antialiased selection:bg-cyan-500/30 selection:text-cyan-100">
        {children}
      </body>
    </html>
  );
}
