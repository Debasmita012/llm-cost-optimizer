
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
export const instant = false;
interface ReportItem {
  taskType?: string;
  provider?: string;
  currentModel?: string;
  currentMonthlyCost?: number;
  inputCost?: number;
  outputCost?: number;
  recommendedModel?: {
    name?: string;
    provider?: string;
    estimatedMonthlyCost?: number;
    estimatedMonthlySavings?: number;
  } | null;
  cachingScenarioSavings?: number;
  routing?: {
    routedModel?: string;
    routePercentage?: number;
    monthlyCost?: number;
    monthlySavings?: number;
  };
}

interface SavedReport {
  id: string;
  report_data: ReportItem[];
  created_at: string;
}

async function getReport(id: string): Promise<SavedReport | null> {
  const { data, error } = await supabase
    .from("reports")
    .select("id, report_data, created_at")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Failed to fetch public report:", error);
    return null;
  }

  if (!data || !Array.isArray(data.report_data)) {
    return null;
  }

  return data as SavedReport;
}

function money(value: number | undefined): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(typeof value === "number" && Number.isFinite(value) ? value : 0);
}

function safeDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const report = await getReport(id);

  if (!report) {
    return {
      title: "Report not found | TokenWise",
      description: "This TokenWise cost report could not be found.",
    };
  }

  const items = report.report_data;
  const total = items.reduce(
    (sum, item) => sum + (item.currentMonthlyCost ?? 0),
    0
  );

  return {
    title: "AI Usage Cost Report | TokenWise",
    description: `Explore an AI workload cost report with an estimated monthly baseline of ${money(total)}.`,
    openGraph: {
      title: "AI Usage Cost Report | TokenWise",
      description: `Estimated monthly AI API cost: ${money(total)}. View the workload breakdown and optimization scenarios.`,
      type: "website",
      siteName: "TokenWise",
    },
    twitter: {
      card: "summary_large_image",
      title: "AI Usage Cost Report | TokenWise",
      description: `Estimated monthly AI API cost: ${money(total)}.`,
    },
  };
}

export default async function PublicReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  ) {
    notFound();
  }

  const report = await getReport(id);

  if (!report) {
    notFound();
  }

  const items = report.report_data;

  const totals = items.reduce(
    (acc, item) => ({
      current: acc.current + (item.currentMonthlyCost ?? 0),
      input: acc.input + (item.inputCost ?? 0),
      output: acc.output + (item.outputCost ?? 0),
      modelSavings:
        acc.modelSavings +
        (item.recommendedModel?.estimatedMonthlySavings ?? 0),
      cachingSavings: acc.cachingSavings + (item.cachingScenarioSavings ?? 0),
      routingSavings: acc.routingSavings + (item.routing?.monthlySavings ?? 0),
    }),
    {
      current: 0,
      input: 0,
      output: 0,
      modelSavings: 0,
      cachingSavings: 0,
      routingSavings: 0,
    }
  );

  return (
    <main className="min-h-screen bg-[#07111f] px-5 py-10 text-white md:px-10">
      <div className="mx-auto max-w-5xl">
        <header className="mb-10">
          <Link href="/" className="text-xl font-bold text-cyan-400">
            TokenWise
          </Link>

          <p className="mt-8 text-sm font-medium uppercase tracking-wider text-cyan-400">
            Shared AI cost report
          </p>

          <h1 className="mt-2 text-3xl font-bold md:text-4xl">
            AI usage cost report
          </h1>

          <p className="mt-3 text-sm text-slate-400">
            Generated on {safeDate(report.created_at)}
          </p>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Metric
            label="Monthly baseline cost"
            value={money(totals.current)}
          />
          <Metric
            label="Annualized baseline"
            value={money(totals.current * 12)}
          />
          <Metric
            label="Potential model savings"
            value={money(totals.modelSavings)}
          />
          <Metric
            label="Potential caching savings"
            value={money(totals.cachingSavings)}
          />
        </section>

        <section className="mt-6 rounded-2xl border border-amber-400/20 bg-amber-400/[0.05] p-5">
          <h2 className="font-semibold text-amber-300">
            Important: These are estimates
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-300">
            Costs are calculated from configured model prices and submitted
            workload assumptions. They are not actual provider invoices.
            Model recommendations use provisional tier rules and do not prove
            equivalent quality, latency, or reliability. Validate candidates
            before making production changes.
          </p>
        </section>

        <section className="mt-8">
          <h2 className="mb-4 text-xl font-semibold">
            Workload breakdown
          </h2>

          <div className="space-y-4">
            {items.map((item, index) => (
              <article
                key={`${item.taskType ?? "workload"}-${index}`}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-6"
              >
                <div className="flex flex-wrap justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-cyan-400">
                      Workload {index + 1}
                    </p>
                    <h3 className="mt-1 text-lg font-semibold capitalize">
                      {(item.taskType ?? "AI workload").replaceAll("_", " ")}
                    </h3>
                    <p className="mt-1 text-sm text-slate-400">
                      {item.provider ?? "Provider unavailable"} ·{" "}
                      {item.currentModel ?? "Model unavailable"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">
                      Monthly baseline
                    </p>
                    <p className="mt-1 text-2xl font-bold text-cyan-300">
                      {money(item.currentMonthlyCost)}
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <Metric
                    label="Input token cost"
                    value={money(item.inputCost)}
                  />
                  <Metric
                    label="Output token cost"
                    value={money(item.outputCost)}
                  />
                </div>

                <div className="mt-5 rounded-xl border border-cyan-400/20 bg-cyan-400/[0.04] p-4">
                  <h4 className="font-semibold text-cyan-300">
                    Model recommendation
                  </h4>

                  {item.recommendedModel ? (
                    <>
                      <p className="mt-2 font-medium">
                        {item.recommendedModel.name ?? "Candidate model"}
                      </p>
                      <p className="text-sm text-slate-400">
                        {item.recommendedModel.provider ?? "Provider unavailable"}
                      </p>
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <Metric
                          label="Estimated monthly cost"
                          value={money(
                            item.recommendedModel.estimatedMonthlyCost
                          )}
                        />
                        <Metric
                          label="Potential monthly savings"
                          value={money(
                            item.recommendedModel.estimatedMonthlySavings
                          )}
                        />
                      </div>
                    </>
                  ) : (
                    <p className="mt-2 text-sm text-slate-400">
                      No cheaper eligible model was identified.
                    </p>
                  )}
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <Metric
                    label="Potential caching savings"
                    value={money(item.cachingScenarioSavings)}
                  />
                  <Metric
                    label="Potential routing savings"
                    value={money(item.routing?.monthlySavings)}
                  />
                </div>

                {item.routing && (
                  <p className="mt-3 text-xs text-slate-400">
                    Routing scenario: {item.routing.routePercentage ?? 0}% of
                    traffic to {item.routing.routedModel ?? "a lower-cost candidate"}.
                    Estimated routed monthly cost:{" "}
                    {money(item.routing.monthlyCost)}.
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-white/10 bg-white/[0.04] p-6">
          <h2 className="text-lg font-semibold">Optimization summary</h2>
          <div className="mt-4 space-y-3">
            <SummaryRow
              label="Potential model downgrade savings"
              value={totals.modelSavings}
            />
            <SummaryRow
              label="Potential caching savings"
              value={totals.cachingSavings}
            />
            <SummaryRow
              label="Potential routing savings"
              value={totals.routingSavings}
            />
          </div>
          <p className="mt-4 text-xs leading-5 text-slate-500">
            These are separate scenario estimates. They have not been added
            together because the scenarios may overlap and should not be
            treated as guaranteed or cumulative savings.
          </p>
        </section>

        <footer className="mt-12 border-t border-white/10 pt-6 text-center text-sm text-slate-500">
          <p>Shared using TokenWise · AI usage cost optimization</p>
          <Link
            href="/"
            className="mt-2 inline-block text-cyan-400 hover:underline"
          >
            Explore TokenWise
          </Link>
        </footer>
      </div>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white/[0.04] p-4">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-2 font-semibold">{value}</p>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-sm text-slate-400">{label}</span>
      <span className="font-semibold text-cyan-300">{money(value)}</span>
    </div>
  );
}