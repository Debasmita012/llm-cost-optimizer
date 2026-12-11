
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TokenWise | LLM Cost Optimizer",
  description:
    "Understand your LLM API spending, discover cheaper model alternatives, and optimize your AI infrastructure costs.",
  applicationName: "TokenWise",
  keywords: [
    "LLM cost optimizer",
    "AI API pricing",
    "LLM optimization",
    "AI cost reduction",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
