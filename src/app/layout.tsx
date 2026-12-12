
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://llm-cost-optimizer-ronx.vercel.app"),

  title: "TokenWise | LLM Cost Optimizer",

  description:
    "Understand your LLM API spending, discover cheaper model alternatives, and optimize your AI infrastructure costs with TokenWise.",

  applicationName: "TokenWise",

  keywords: [
    "LLM cost optimizer",
    "AI API pricing",
    "LLM optimization",
    "AI cost reduction",
    "LLM model comparison",
    "AI infrastructure costs",
    "LLM caching optimization",
    "AI model routing",
  ],

  authors: [{ name: "TokenWise" }],

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },

  openGraph: {
    title: "TokenWise | LLM Cost Optimizer",
    description:
      "Understand and optimize your LLM API spending with smarter model selection, caching, and routing.",
    siteName: "TokenWise",
    url: "https://llm-cost-optimizer-ronx.vercel.app",
    type: "website",
    locale: "en_US",
  },

  twitter: {
    card: "summary_large_image",
    title: "TokenWise | LLM Cost Optimizer",
    description:
      "Optimize your AI infrastructure costs with TokenWise.",
  },

  category: "technology",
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
