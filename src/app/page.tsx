
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  BrainCircuit,
  ChartNoAxesCombined,
  ChevronRight,
  Layers3,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: BrainCircuit,
    title: "Smarter model selection",
    description:
      "Discover lower-cost models that can handle your workload without sacrificing the quality you need.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Transparent cost analysis",
    description:
      "Understand your current spending and see where every potential saving comes from.",
  },
  {
    icon: Zap,
    title: "Multiple optimization levers",
    description:
      "Explore model downgrades, prompt caching, batch pricing and intelligent routing.",
  },
  {
    icon: ShieldCheck,
    title: "Evidence-based recommendations",
    description:
      "Make decisions using model quality tiers, published pricing and transparent assumptions.",
  },
];

const steps = [
  {
    number: "01",
    title: "Describe your workload",
    description:
      "Enter your existing models, request volumes, token usage and quality requirements.",
  },
  {
    number: "02",
    title: "Analyze your costs",
    description:
      "Evaluate model alternatives and different ways to reduce your API expenditure.",
  },
  {
    number: "03",
    title: "Discover your savings",
    description:
      "Review your optimized costs, recommendations and potential monthly savings.",
  },
];

const providers = [
  "OpenAI",
  "Anthropic",
  "Gemini",
  "Mistral",
  "DeepSeek",
  "Groq",
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#080d18] text-slate-100">

      {/* NAVIGATION */}

      <nav className="sticky top-0 z-50 border-b border-white/10 bg-[#080d18]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500 text-slate-950">
              <Layers3 size={23} />
            </div>

            <span className="text-xl font-bold tracking-tight">
              Token<span className="text-teal-400">Wise</span>
            </span>
          </Link>

          <div className="hidden items-center gap-8 text-sm text-slate-400 md:flex">
            <Link href="#features" className="hover:text-white">
              Features
            </Link>
            <Link href="#how-it-works" className="hover:text-white">
              How it works
            </Link>
            <Link href="#providers" className="hover:text-white">
              Providers
            </Link>
          </div>

          <Link
            href="/analyze"
            className="flex items-center gap-2 rounded-xl bg-teal-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-teal-300"
          >
            Analyze costs
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </nav>

      {/* HERO */}

      <section className="relative px-6 pb-24 pt-24 md:pt-32">

        <div className="pointer-events-none absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-teal-500/10 blur-[130px]" />

        <div className="relative mx-auto max-w-5xl text-center">

          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-teal-400/20 bg-teal-400/10 px-4 py-2 text-sm text-teal-300">
            <Sparkles size={15} />
            Intelligent LLM cost optimization
          </div>

          <h1 className="text-4xl font-bold leading-tight tracking-tight md:text-7xl">
            Stop overpaying for
            <span className="block bg-gradient-to-r from-teal-300 to-blue-400 bg-clip-text text-transparent">
              AI intelligence.
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-slate-400 md:text-lg">
            Analyze your LLM workloads, discover smarter model alternatives,
            and uncover opportunities to reduce your AI API spending.
          </p>

          <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">

            <Link
              href="/analyze"
              className="flex items-center justify-center gap-2 rounded-xl bg-teal-400 px-7 py-4 font-semibold text-slate-950 transition hover:bg-teal-300"
            >
              Analyze My LLM Costs
              <ArrowRight size={18} />
            </Link>

            <Link
              href="#how-it-works"
              className="flex items-center justify-center gap-2 rounded-xl border border-white/15 px-7 py-4 font-medium text-white transition hover:bg-white/5"
            >
              Explore how it works
              <ChevronRight size={18} />
            </Link>

          </div>

          <p className="mt-5 text-xs text-slate-500">
            Free analysis · No login required · Transparent recommendations
          </p>

        </div>

        {/* DASHBOARD PREVIEW */}

        <div className="relative mx-auto mt-20 max-w-5xl rounded-2xl border border-white/10 bg-[#101827] p-5 shadow-2xl shadow-teal-950/20 md:p-8">

          <div className="mb-7 flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">
                Optimization overview
              </p>
              <h2 className="mt-1 text-xl font-semibold">
                Your AI spending
              </h2>
            </div>

            <span className="rounded-full border border-teal-400/20 bg-teal-400/10 px-3 py-2 text-xs text-teal-300">
              Preview only
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-3">

            <div className="rounded-xl border border-white/10 bg-[#080d18] p-5">
              <p className="text-sm text-slate-400">
                Current monthly spend
              </p>
              <p className="mt-3 text-3xl font-bold">$2,400</p>
              <p className="mt-2 text-xs text-slate-500">
                Illustrative example
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#080d18] p-5">
              <p className="text-sm text-slate-400">
                Optimized monthly spend
              </p>
              <p className="mt-3 text-3xl font-bold">$1,520</p>
              <p className="mt-2 text-xs text-teal-400">
                Illustrative example
              </p>
            </div>

            <div className="rounded-xl border border-teal-400/20 bg-teal-400/5 p-5">
              <p className="text-sm text-slate-400">
                Potential monthly savings
              </p>
              <p className="mt-3 text-3xl font-bold text-teal-300">
                $880
              </p>
              <p className="mt-2 text-xs text-teal-400">
                Illustrative example
              </p>
            </div>

          </div>

          <div className="mt-6 rounded-xl border border-white/10 bg-[#080d18] p-5">

            <div className="mb-5 flex items-center justify-between">
              <p className="font-medium">Optimization opportunities</p>
              <ChartNoAxesCombined className="text-teal-400" />
            </div>

            {[
              ["Model downgrade", 75],
              ["Prompt caching", 55],
              ["Batch processing", 40],
              ["Model routing", 65],
            ].map(([name, percentage]) => (
              <div key={name} className="mb-5 last:mb-0">

                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-slate-300">{name}</span>
                  <span className="text-slate-500">
                    Illustrative
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-teal-500 to-blue-400"
                    style={{ width: `${percentage}%` }}
                  />
                </div>

              </div>
            ))}

          </div>

          <p className="mt-4 text-center text-xs text-slate-500">
            Sample interface data, not actual pricing or a calculated result.
          </p>

        </div>

      </section>

      {/* FEATURES */}

      <section id="features" className="border-t border-white/10 px-6 py-24">

        <div className="mx-auto max-w-7xl">

          <div className="mx-auto mb-14 max-w-2xl text-center">

            <p className="text-sm font-semibold uppercase tracking-widest text-teal-400">
              What TokenWise offers
            </p>

            <h2 className="mt-4 text-3xl font-bold md:text-4xl">
              Optimize every layer of your LLM spending.
            </h2>

            <p className="mt-5 leading-7 text-slate-400">
              Understand your costs and make more informed decisions
              about the AI models powering your applications.
            </p>

          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">

            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-white/10 bg-[#101827] p-6 transition hover:-translate-y-1 hover:border-teal-400/30"
                >

                  <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-400/10 text-teal-400">
                    <Icon size={24} />
                  </div>

                  <h3 className="text-lg font-semibold">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-400">
                    {feature.description}
                  </p>

                </div>
              );
            })}

          </div>

        </div>

      </section>

      {/* HOW IT WORKS */}

      <section
        id="how-it-works"
        className="border-t border-white/10 bg-[#0b1220] px-6 py-24"
      >

        <div className="mx-auto max-w-7xl">

          <div className="mb-14 text-center">

            <p className="text-sm font-semibold uppercase tracking-widest text-teal-400">
              Simple workflow
            </p>

            <h2 className="mt-4 text-3xl font-bold md:text-4xl">
              From API spending to smarter decisions.
            </h2>

          </div>

          <div className="grid gap-6 md:grid-cols-3">

            {steps.map((step) => (
              <div
                key={step.number}
                className="rounded-2xl border border-white/10 bg-[#101827] p-8"
              >

                <span className="text-4xl font-bold text-teal-400/40">
                  {step.number}
                </span>

                <h3 className="mt-7 text-xl font-semibold">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-400">
                  {step.description}
                </p>

              </div>
            ))}

          </div>

        </div>

      </section>

      {/* PROVIDERS */}

      <section id="providers" className="border-t border-white/10 px-6 py-20">

        <div className="mx-auto max-w-5xl text-center">

          <p className="text-sm font-semibold uppercase tracking-widest text-teal-400">
            Multi-provider support
          </p>

          <h2 className="mt-4 text-3xl font-bold">
            Compare across your AI stack.
          </h2>

          <p className="mt-4 text-slate-400">
            Bring multiple workloads together for a unified cost analysis.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-3">

            {providers.map((provider) => (
              <span
                key={provider}
                className="rounded-xl border border-white/10 bg-[#101827] px-6 py-4 text-sm font-medium text-slate-300"
              >
                {provider}
              </span>
            ))}

          </div>

          <p className="mt-5 text-xs text-slate-500">
            Provider coverage is planned for the workload analyzer.
          </p>

        </div>

      </section>

      {/* CTA */}

      <section className="px-6 py-24">

        <div className="mx-auto max-w-5xl rounded-3xl border border-teal-400/20 bg-gradient-to-br from-teal-500/10 to-blue-500/10 px-6 py-16 text-center md:px-16">

          <Bot className="mx-auto mb-6 text-teal-300" size={42} />

          <h2 className="text-3xl font-bold md:text-4xl">
            Your AI bill deserves a second look.
          </h2>

          <p className="mx-auto mt-5 max-w-xl leading-7 text-slate-400">
            Start with your current workloads and discover where
            optimization opportunities might exist.
          </p>

          <Link
            href="/analyze"
            className="mt-9 inline-flex items-center gap-2 rounded-xl bg-teal-400 px-7 py-4 font-semibold text-slate-950 transition hover:bg-teal-300"
          >
            Start Free Analysis
            <ArrowRight size={18} />
          </Link>

        </div>

      </section>

      {/* FOOTER */}

      <footer className="border-t border-white/10 px-6 py-8">

        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-sm text-slate-500 md:flex-row">

          <p>
            © 2026 TokenWise. LLM Cost Optimizer.
          </p>

          <p>
            Built to make AI spending more transparent.
          </p>

        </div>

      </footer>

    </main>
  );
}
