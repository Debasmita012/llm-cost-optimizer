
"use client";

import { useState } from "react";
import { Share2, Copy, CheckCircle2 } from "lucide-react";

interface ShareReportButtonProps {
  reportData: Array<Record<string, unknown>>;
}

export default function ShareReportButton({
  reportData,
}: ShareReportButtonProps) {
  const [loading, setLoading] = useState(false);
  const [reportUrl, setReportUrl] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function createReport() {
    setLoading(true);
    setError("");
    setCopied(false);

    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportData }),
      });

      const data = await response.json();

      if (!response.ok || !data.success || !data.reportUrl) {
        throw new Error(data.error || "Could not create the report.");
      }

      const absoluteUrl = new URL(
        data.reportUrl,
        window.location.origin
      ).toString();

      setReportUrl(absoluteUrl);

      await navigator.clipboard.writeText(absoluteUrl);
      setCopied(true);
    } catch (err) {
      console.error("Share report error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mt-8 rounded-2xl border border-cyan-400/20 bg-cyan-400/[0.04] p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-cyan-300">
            Share your cost report
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Generate a public link to share these optimization results.
          </p>
        </div>

        <button
          onClick={createReport}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Share2 className="h-4 w-4" />
          {loading ? "Creating link..." : "Create shareable link"}
        </button>
      </div>

      {reportUrl && (
        <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.04] p-4">
          <div className="flex items-center gap-2 text-sm text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            {copied ? "Link created and copied!" : "Report link created."}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <a
              href={reportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-w-0 break-all text-sm text-cyan-300 underline"
            >
              {reportUrl}
            </a>

            <button
              onClick={async () => {
                await navigator.clipboard.writeText(reportUrl);
                setCopied(true);
              }}
              className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm hover:bg-white/5"
            >
              <Copy className="h-4 w-4" />
              Copy
            </button>
          </div>
        </div>
      )}

      {error && (
        <p className="mt-4 text-sm text-red-400">{error}</p>
      )}
    </section>
  );
}
