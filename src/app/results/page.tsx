
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import ShareReportButton from "@/components/ShareReportButton";
import LeadCaptureForm from "@/components/LeadCaptureForm";
import { calculateRoutingOptimization } from "@/lib/optimization-engine";
import {
  ArrowLeft,
  Wallet,
  TrendingDown,
  Info,
  RefreshCw,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  SlidersHorizontal,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import type { Workload } from "@/types/workload";
import {
  calculateCurrentCost,
  calculateCachingSavings,
} from "@/lib/cost-engine";
import { optimizeModel } from "@/lib/model-optimizer";

const STORAGE_KEY = "tokenwise-workloads-v1";

function money(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

function percentage(value: number): string {
  return `${value.toFixed(1)}%`;
}

interface WorkloadResult {
  id: string;
  taskType: string;
  provider: string;
  currentModel: string;
  currentCost: number;
  inputCost: number;
  outputCost: number;
  cachingScenarioSavings: number;
  cachingAssumption: string;
  optimization: ReturnType<typeof optimizeModel>;
  routing: ReturnType<typeof calculateRoutingOptimization>;
}

export default function ResultsPage() {
  const [workloads, setWorkloads] = useState<Workload[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState("");
const [routePercentage, setRoutePercentage] = useState(30);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed: unknown = JSON.parse(saved);

        if (!Array.isArray(parsed)) {
          throw new Error("Saved workload data has an invalid format.");
        }

        // Load saved browser data once when the results page mounts.
// eslint-disable-next-line react-hooks/set-state-in-effect
setWorkloads(parsed as Workload[]);
      }
    } catch (loadError) {
      console.error(loadError);
      setError(
        "Unable to read saved workloads. Please return to the workload form and check your data."
      );
    } finally {
      setIsLoaded(true);
    }
  }, []);

 const results = useMemo<WorkloadResult[]>(() => {
  return workloads.map((workload) => {
    const current = calculateCurrentCost(workload);
    const caching = calculateCachingSavings(workload);
    const optimization = optimizeModel(workload);

    const routing = calculateRoutingOptimization(
      workload,
      routePercentage
    );

    return {
      id: workload.id,
      taskType: workload.taskType,
      provider: current.provider,
      currentModel: current.model,
      currentCost: current.totalMonthlyCost,
      inputCost: current.inputCost,
      outputCost: current.outputCost,
      cachingScenarioSavings: caching.monthlySavings,
      cachingAssumption: caching.assumption,
      optimization,
      routing,
    };
  });
}, [workloads, routePercentage]);

  const totals = useMemo(() => {
    return results.reduce(
      (acc, item) => ({
        routingSavings:
  acc.routingSavings + item.routing.monthlySavings,

routedMonthlyCost:
  acc.routedMonthlyCost + item.routing.monthlyCost,
        current: acc.current + item.currentCost,
        input: acc.input + item.inputCost,
        output: acc.output + item.outputCost,
        cachingScenario:
          acc.cachingScenario + item.cachingScenarioSavings,
        potentialModelSavings:
          acc.potentialModelSavings +
          (item.optimization.recommendedModel?.monthlySavings ?? 0),
      }),
      {
        routingSavings: 0,
        routedMonthlyCost: 0,
        current: 0,
        input: 0,
        output: 0,
        cachingScenario: 0,
        potentialModelSavings: 0,
      }
    );
  }, [results]);
const shareReportData = results.map((item) => ({
  taskType: item.taskType,
  provider: item.provider,
  currentModel: item.currentModel,
  currentMonthlyCost: item.currentCost,
  inputCost: item.inputCost,
  outputCost: item.outputCost,
  recommendedModel: item.optimization.recommendedModel
    ? {
        name: item.optimization.recommendedModel.modelName,
        provider: item.optimization.recommendedModel.provider,
        estimatedMonthlyCost:
          item.optimization.recommendedModel.monthlyCost,
        estimatedMonthlySavings:
          item.optimization.recommendedModel.monthlySavings,
      }
    : null,
  cachingScenarioSavings: item.cachingScenarioSavings,
  routing: {
    routedModel: item.routing.routedModel,
    routePercentage: item.routing.routePercentage,
    monthlyCost: item.routing.monthlyCost,
    monthlySavings: item.routing.monthlySavings,
  },
}));
  const chartData = [
    { name: "Input tokens", cost: totals.input },
    { name: "Output tokens", cost: totals.output },
  ];

  if (!isLoaded) {
    return (
      <main className="min-h-screen bg-[#07111f] p-8 text-white">
        Loading your results...
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-[#07111f] p-8 text-white">
        <p className="text-red-400">{error}</p>
        <Link
          href="/analyze"
          className="mt-4 inline-block text-cyan-400"
        >
          Return to workload input
        </Link>
      </main>
    );
  }

  if (workloads.length === 0 || results.length === 0) {
    return (
      <main className="min-h-screen bg-[#07111f] px-6 py-16 text-white">
        <div className="mx-auto max-w-2xl rounded-2xl border border-white/10 bg-white/[0.04] p-8 text-center">
          <Wallet className="mx-auto mb-4 h-10 w-10 text-cyan-400" />
          <h1 className="text-2xl font-semibold">No results yet</h1>
          <p className="mt-3 text-sm text-slate-400">
            Add and save at least one workload before generating your cost
            report.
          </p>
          <Link
            href="/analyze"
            className="mt-6 inline-flex rounded-lg bg-cyan-400 px-5 py-3 font-semibold text-slate-950"
          >
            Add workloads
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#07111f] px-5 py-8 text-white md:px-10">
      <div className="mx-auto max-w-7xl">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/analyze"
              className="mb-4 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-cyan-400"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to workloads
            </Link>

            <h1 className="text-3xl font-bold md:text-4xl">
              AI usage cost report
            </h1>

            <p className="mt-2 text-slate-400">
              Baseline costs, model recommendations, and optimization
              scenarios.
            </p>
          </div>

          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300 hover:bg-white/5"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
        </header>
        <ShareReportButton reportData={shareReportData} />
        {/* Overview metrics */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Calculated monthly API cost"
            value={money(totals.current)}
            icon={<Wallet className="h-5 w-5" />}
          />

          <MetricCard
            label="Annualized baseline cost"
            value={money(totals.current * 12)}
            icon={<TrendingDown className="h-5 w-5" />}
          />

          <MetricCard
            label="Potential model downgrade savings"
            value={money(totals.potentialModelSavings)}
            icon={<Sparkles className="h-5 w-5" />}
          />

          <MetricCard
            label="Potential caching savings"
            value={money(totals.cachingScenario)}
            icon={<Info className="h-5 w-5" />}
          />
        </section>

        {/* Important estimation notice */}
        <section className="mt-5 rounded-2xl border border-amber-400/20 bg-amber-400/[0.06] p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-1 h-5 w-5 shrink-0 text-amber-400" />
            <div>
              <h2 className="font-semibold text-amber-300">
                Estimates, not actual provider billing
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                This report estimates token charges using configured model
                prices and your workload inputs. It does not read provider
                invoices or usage logs. Verify model IDs, prices, context
                bands, cache eligibility, and account-specific rates before
                making production decisions.
              </p>
            </div>
          </div>
        </section>

        {/* Model recommendation notice */}
        <section className="mt-5 rounded-2xl border border-cyan-400/20 bg-cyan-400/[0.05] p-5">
          <div className="flex items-start gap-3">
            <Info className="mt-1 h-5 w-5 shrink-0 text-cyan-400" />
            <div>
              <h2 className="font-semibold text-cyan-300">
                How model recommendations work
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                Candidate models are filtered using your selected quality
                requirement and a provisional model-tier rule. Tier labels
                are not proof of equivalent quality. Test shortlisted models
                against representative prompts before switching.
              </p>
            </div>
          </div>
        </section>
        {/* Intelligent model routing */}
<section className="mt-5 rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.04] p-6">
  <div className="flex items-center gap-3">
    <SlidersHorizontal className="h-6 w-6 text-emerald-400" />

    <div>
      <h2 className="text-lg font-semibold text-emerald-300">
        Intelligent model routing
      </h2>

      <p className="mt-1 text-sm text-slate-400">
        Simulate routing a portion of your workload to a cheaper model.
      </p>
    </div>
  </div>

  <div className="mt-6">
    <div className="flex items-center justify-between">
      <label className="text-sm text-slate-300">
        Traffic routed to the lower-cost candidate
      </label>

      <span className="text-lg font-bold text-emerald-300">
        {routePercentage}%
      </span>
    </div>

    <input
      type="range"
      min="0"
      max="100"
      step="5"
      value={routePercentage}
      onChange={(event) =>
        setRoutePercentage(Number(event.target.value))
      }
      className="mt-4 w-full accent-emerald-400"
    />

    <div className="mt-2 flex justify-between text-xs text-slate-500">
      <span>0% routing</span>
      <span>100% routing</span>
    </div>
  </div>

  <div className="mt-6 grid gap-4 sm:grid-cols-3">
    <SmallMetric
      label="Baseline monthly cost"
      value={money(totals.current)}
    />

    <SmallMetric
      label="Routed monthly cost"
      value={money(totals.routedMonthlyCost)}
    />

    <SmallMetric
      label="Potential monthly routing savings"
      value={money(totals.routingSavings)}
    />
  </div>

  <div className="mt-4 rounded-xl bg-white/[0.04] p-4">
    <p className="text-sm font-semibold text-emerald-300">
      Annualized routing savings
    </p>

    <p className="mt-2 text-2xl font-bold">
      {money(totals.routingSavings * 12)}
    </p>
  </div>

  <div className="mt-4 flex items-start gap-2 text-xs leading-5 text-slate-400">
    <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />

    <p>
      This is a price-only simulation. It assumes the selected percentage
      of traffic can be served by the cheaper candidate. It does not
      establish equivalent quality, latency, or reliability.
    </p>
  </div>
</section>
        {/* Cost chart and summary */}
        <section className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
            <h2 className="text-lg font-semibold">
              Baseline cost composition
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Calculated input and output token charges.
            </p>

            <div className="mt-6 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  layout="vertical"
                  margin={{ left: 12, right: 20 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#263449"
                  />
                  <XAxis
                    type="number"
                    tickFormatter={(value: number) => `$${value}`}
                    stroke="#94a3b8"
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={100}
                    stroke="#94a3b8"
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip
                    formatter={(value) => money(Number(value))}
                    contentStyle={{
                      backgroundColor: "#101e30",
                      border: "1px solid #334155",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar
                    dataKey="cost"
                    fill="#22d3ee"
                    radius={[0, 5, 5, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
            <h2 className="text-lg font-semibold">
              Cost calculation summary
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Baseline costs are calculated without assumed discounts.
            </p>

            <div className="mt-6 space-y-5">
              <SummaryRow
                label="Input token charges"
                value={totals.input}
              />
              <SummaryRow
                label="Output token charges"
                value={totals.output}
              />
              <SummaryRow
                label="Total monthly API cost"
                value={totals.current}
                strong
              />

              <div className="border-t border-white/10 pt-4">
                <SummaryRow
                  label="Potential model downgrade savings"
                  value={totals.potentialModelSavings}
                />
                <SummaryRow
                  label="Potential annual model savings"
                  value={totals.potentialModelSavings * 12}
                />
                <p className="mt-2 text-xs leading-5 text-slate-500">
                  Assumes each workload switches to its cheapest
                  tier-eligible candidate. These savings are estimates,
                  not confirmed savings.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Workload details */}
        <section className="mt-8">
          <h2 className="mb-4 text-xl font-semibold">
            Workload-level breakdown
          </h2>

          <div className="space-y-4">
            {results.map((item, index) => {
              const recommendation =
                item.optimization.recommendedModel;

              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-cyan-400">
                        Workload {index + 1}
                      </p>
                      <h3 className="mt-1 text-lg font-semibold capitalize">
                        {item.taskType.replaceAll("_", " ")}
                      </h3>
                      <p className="mt-1 text-sm text-slate-400">
                        Provider: {item.provider}
                      </p>
                      <p className="mt-1 text-sm text-slate-400">
                        Selected model: {item.currentModel}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-slate-400">
                        Calculated monthly cost
                      </p>
                      <p className="mt-1 text-2xl font-bold text-cyan-300">
                        {money(item.currentCost)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-3">
                    <SmallMetric
                      label="Input cost"
                      value={money(item.inputCost)}
                    />
                    <SmallMetric
                      label="Output cost"
                      value={money(item.outputCost)}
                    />
                    <SmallMetric
                      label="Annualized cost"
                      value={money(item.currentCost * 12)}
                    />
                  </div>

                  {/* Model recommendation */}
                  <div className="mt-6 rounded-xl border border-cyan-400/20 bg-cyan-400/[0.04] p-5">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-cyan-400" />
                      <h4 className="font-semibold text-cyan-300">
                        Model optimization recommendation
                      </h4>
                    </div>

                    <p className="mt-2 text-sm text-slate-400">
                      {item.optimization.qualityRule}
                    </p>

                    {recommendation ? (
                      <div className="mt-4">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <p className="text-xs text-slate-400">
                              Recommended model
                            </p>
                            <p className="mt-1 text-lg font-semibold text-white">
                              {recommendation.modelName}
                            </p>
                            <p className="mt-1 text-sm text-slate-400">
                              {recommendation.provider} ·{" "}
                              {recommendation.tier}
                            </p>
                          </div>

                          <div className="text-right">
                            <p className="text-xs text-slate-400">
                              Estimated monthly cost
                            </p>
                            <p className="mt-1 text-xl font-bold text-cyan-300">
                              {money(recommendation.monthlyCost)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 grid gap-3 sm:grid-cols-3">
                          <SmallMetric
                            label="Monthly savings"
                            value={money(recommendation.monthlySavings)}
                          />
                          <SmallMetric
                            label="Annual savings"
                            value={money(
                              recommendation.monthlySavings * 12
                            )}
                          />
                          <SmallMetric
                            label="Estimated reduction"
                            value={percentage(
                              recommendation.savingsPercentage
                            )}
                          />
                        </div>

                        <div className="mt-4 flex items-start gap-2 text-sm text-cyan-200">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                          <p>
                            This candidate has a lower estimated token
                            cost under the configured tier rule.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-4 text-sm text-slate-300">
                        No cheaper eligible model was found under the
                        current tier rule. Your current model may already
                        be the lowest-cost eligible option.
                      </p>
                    )}

                    <p className="mt-4 text-xs leading-5 text-slate-500">
                      {item.optimization.warning}
                    </p>
                  </div>
                {/* Workload routing breakdown */}
<div className="mt-6 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.04] p-5">
  <h4 className="font-semibold text-emerald-300">
    Routing scenario
  </h4>

  <div className="mt-4 grid gap-3 sm:grid-cols-2">
    <SmallMetric
      label="Original model"
      value={item.routing.originalModel}
    />

    <SmallMetric
      label="Lower-cost candidate"
      value={item.routing.routedModel}
    />

    <SmallMetric
      label="Original traffic"
      value={`${item.routing.originalTrafficPercentage}%`}
    />

    <SmallMetric
      label="Routed traffic"
      value={`${item.routing.routePercentage}%`}
    />

    <SmallMetric
      label="Routed monthly cost"
      value={money(item.routing.monthlyCost)}
    />

    <SmallMetric
      label="Monthly routing savings"
      value={money(item.routing.monthlySavings)}
    />
  </div>

  <p className="mt-4 text-xs leading-5 text-slate-400">
    Price-only scenario. Validate the candidate using representative
    prompts and task-specific quality benchmarks before production use.
  </p>
</div>
                  {/* Alternative models */}
                  <div className="mt-6">
                    <h4 className="mb-2 text-sm font-semibold text-slate-300">
                      Lowest-cost eligible alternatives
                    </h4>
                    <p className="mb-3 text-xs text-slate-500">
                      Ranked by estimated token cost. Tier filtering is
                      heuristic and does not establish equivalent quality,
                      latency, or task performance.
                    </p>

                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[600px] text-left text-sm">
                        <thead className="text-xs text-slate-500">
                          <tr>
                            <th className="pb-3">Model</th>
                            <th className="pb-3">Provider</th>
                            <th className="pb-3">Tier</th>
                            <th className="pb-3 text-right">
                              Monthly cost
                            </th>
                            <th className="pb-3 text-right">
                              Monthly savings
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {item.optimization.alternatives.map((model) => (
                            <tr
                              key={model.modelId}
                              className="border-t border-white/10"
                            >
                              <td className="py-3 font-medium">
                                {model.modelName}
                                {model.modelId ===
                                  recommendation?.modelId && (
                                  <span className="ml-2 text-xs text-cyan-400">
                                    Recommended
                                  </span>
                                )}
                              </td>
                              <td className="py-3 text-slate-400">
                                {model.provider}
                              </td>
                              <td className="py-3 capitalize text-slate-400">
                                {model.tier}
                              </td>
                              <td className="py-3 text-right">
                                {money(model.monthlyCost)}
                              </td>
                              <td
                                className={`py-3 text-right ${
                                  model.monthlySavings > 0
                                    ? "text-emerald-400"
                                    : "text-slate-400"
                                }`}
                              >
                                {money(model.monthlySavings)}
                              </td>
                            </tr>
                          ))}

                          {item.optimization.alternatives.length === 0 && (
                            <tr>
                              <td
                                colSpan={5}
                                className="py-4 text-center text-slate-500"
                              >
                                No eligible models found.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Caching scenario */}
                  <div className="mt-6 rounded-xl border border-amber-400/20 bg-amber-400/[0.04] p-4">
                    <h4 className="text-sm font-semibold text-amber-300">
                      Prompt caching scenario
                    </h4>
                    <p className="mt-2 text-sm text-slate-300">
                      Potential savings:{" "}
                      {money(item.cachingScenarioSavings)}
                    </p>
                    <p className="mt-2 text-xs leading-5 text-slate-500">
                      {item.cachingAssumption}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
        {/* Lead capture */}
<section className="mt-16 mb-12">
 <LeadCaptureForm reportData={shareReportData} />
</section>

        <p className="mt-8 text-xs leading-6 text-slate-500">
          Methodology: monthly input tokens = requests per month × input
          tokens per request. Monthly output tokens = requests per month ×
          output tokens per request. Each is multiplied by its configured
          per-million-token price. Annualized cost is monthly cost × 12.
          Model recommendations compare token prices using the configured
          quality-tier heuristic. No model downgrade, caching, batch, or
          committed-capacity discount is included in baseline costs.
        </p>
      </div>
    </main>
  );
}

function MetricCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
      <div className="flex items-center justify-between text-slate-400">
        <span className="text-sm">{label}</span>
        <span className="text-cyan-400">{icon}</span>
      </div>
      <p className="mt-4 text-2xl font-bold">{value}</p>
    </div>
  );
}

function SmallMetric({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-white/[0.04] p-4">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-2 font-semibold">{value}</p>
    </div>
  );
}

function SummaryRow({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: number;
  strong?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span
        className={
          strong
            ? "font-semibold text-white"
            : "text-sm text-slate-400"
        }
      >
        {label}
      </span>
      <span
        className={
          strong
            ? "font-bold text-cyan-300"
            : "text-sm font-medium text-white"
        }
      >
        {money(value)}
      </span>
    </div>
  );
}
