
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Plus,
  Trash2,
  Save,
  Database,
  CheckCircle2,
  Info,
} from "lucide-react";

import type {
  Workload,
  Provider,
  TaskType,
  QualityRequirement,
} from "@/types/workload";

import {
  PROVIDERS,
  TASK_TYPES,
  QUALITY_REQUIREMENTS,
} from "@/data/options";

const STORAGE_KEY = "tokenwise-workloads-v1";

function createEmptyWorkload(): Workload {
  return {
    id: crypto.randomUUID(),
    provider: "OpenAI",
    model: "",
    requestsPerMonth: 0,
    inputTokens: 0,
    outputTokens: 0,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixPercentage: 0,
    batchEligiblePercentage: 0,
  };
}

export default function AnalyzePage() {
  const [workloads, setWorkloads] = useState<Workload[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // LOAD SAVED WORKLOADS

useEffect(() => {
  const loadSavedWorkloads = () => {
    try {
      const savedData = localStorage.getItem(STORAGE_KEY);

      if (savedData) {
        const parsedData: unknown = JSON.parse(savedData);

        if (Array.isArray(parsedData) && parsedData.length > 0) {
          setWorkloads(parsedData as Workload[]);
        } else {
          setWorkloads([createEmptyWorkload()]);
        }
      } else {
        setWorkloads([createEmptyWorkload()]);
      }
    } catch (error) {
      console.error("Unable to load saved workloads:", error);
      setWorkloads([createEmptyWorkload()]);
    } finally {
      setIsLoaded(true);
    }
  };

  queueMicrotask(loadSavedWorkloads);
}, []);

  // UPDATE A PARTICULAR WORKLOAD FIELD

  function updateWorkload<K extends keyof Workload>(
    id: string,
    field: K,
    value: Workload[K]
  ) {
    setWorkloads((current) =>
      current.map((workload) =>
        workload.id === id
          ? { ...workload, [field]: value }
          : workload
      )
    );

    setSubmitted(false);
  }

  // ADD A NEW WORKLOAD

  function addWorkload() {
    setWorkloads((current) => [
      ...current,
      createEmptyWorkload(),
    ]);

    setSubmitted(false);
  }

  // REMOVE A WORKLOAD

  function removeWorkload(id: string) {
    setWorkloads((current) =>
      current.filter((workload) => workload.id !== id)
    );

    setSubmitted(false);
  }

  // RESET ALL WORKLOADS

  function resetWorkloads() {
    setWorkloads([createEmptyWorkload()]);
    setSubmitted(false);
  }

  // HANDLE FORM SUBMISSION

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (workloads.length === 0) return;

    setSubmitted(true);
  }

  if (!isLoaded) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080d18] text-slate-300">
        Loading your saved workloads...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080d18] text-slate-100">

      {/* HEADER */}

      <header className="border-b border-white/10 bg-[#080d18]">

        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

          <Link href="/" className="flex items-center gap-2">

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-400 text-slate-950">
              <Database size={22} />
            </div>

            <span className="text-xl font-bold">
              Token<span className="text-teal-400">Wise</span>
            </span>

          </Link>

          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to home
          </Link>

        </div>

      </header>

      {/* MAIN CONTENT */}

      <section className="mx-auto max-w-5xl px-5 py-12 md:px-8">

        {/* PAGE INTRODUCTION */}

        <div className="mb-10">

          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-400/20 bg-teal-400/10 px-4 py-2 text-xs font-medium text-teal-300">
            <Database size={14} />
            Workload configuration
          </div>

          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            Let&apos;s understand your
            <span className="text-teal-400"> AI workload.</span>
          </h1>

          <p className="mt-4 max-w-2xl leading-7 text-slate-400">
            Tell us which models you use, how frequently you use them,
            and what kind of tasks they perform. We will use this
            information to analyze your AI spending.
          </p>

        </div>

        {/* AI INTAKE PLACEHOLDER */}

        <div className="mb-8 rounded-2xl border border-blue-400/20 bg-blue-400/5 p-5">

          <div className="flex items-start gap-3">

            <Info className="mt-1 shrink-0 text-blue-400" size={20} />

            <div>

              <h2 className="font-semibold text-blue-300">
                Prefer describing your workload?
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                Soon, you will be able to describe your AI usage in
                plain English and let AI extract the workload details.
                For now, complete the manual form below.
              </p>

              <span className="mt-3 inline-block rounded-full bg-blue-400/10 px-3 py-1 text-xs text-blue-300">
                AI intake coming next
              </span>

            </div>

          </div>

        </div>

        {/* FORM */}

        <form onSubmit={handleSubmit} className="space-y-7">

          {workloads.map((workload, index) => (

            <section
              key={workload.id}
              className="rounded-2xl border border-white/10 bg-[#101827] p-5 md:p-7"
            >

              {/* WORKLOAD HEADER */}

              <div className="mb-7 flex items-center justify-between gap-3">

                <div>

                  <p className="text-xs font-medium uppercase tracking-widest text-teal-400">
                    Workload configuration
                  </p>

                  <h2 className="mt-2 text-xl font-semibold">
                    Workload {index + 1}
                  </h2>

                </div>

                {workloads.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeWorkload(workload.id)}
                    className="flex items-center gap-2 rounded-lg border border-red-400/20 px-3 py-2 text-sm text-red-400 transition hover:bg-red-400/10"
                    aria-label={`Remove workload ${index + 1}`}
                  >
                    <Trash2 size={16} />
                    <span className="hidden sm:inline">Remove</span>
                  </button>
                )}

              </div>

              {/* PROVIDER AND MODEL */}

              <div className="mb-7 grid gap-5 md:grid-cols-2">

                <div>

                  <label
                    htmlFor={`provider-${workload.id}`}
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    Current provider
                  </label>

                  <select
                    id={`provider-${workload.id}`}
                    value={workload.provider}
                    onChange={(e) =>
                      updateWorkload(
                        workload.id,
                        "provider",
                        e.target.value as Provider
                      )
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#080d18] px-4 py-3 text-sm text-white outline-none transition focus:border-teal-400"
                  >

                    {PROVIDERS.map((provider) => (
                      <option key={provider} value={provider}>
                        {provider}
                      </option>
                    ))}

                  </select>

                </div>

                <div>

                  <label
                    htmlFor={`model-${workload.id}`}
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    Current model
                  </label>

                  <input
                    id={`model-${workload.id}`}
                    type="text"
                    required
                    value={workload.model}
                    onChange={(e) =>
                      updateWorkload(
                        workload.id,
                        "model",
                        e.target.value
                      )
                    }
                    placeholder="Enter your model name or ID"
                    className="w-full rounded-xl border border-white/10 bg-[#080d18] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-teal-400"
                  />

                </div>

              </div>

              {/* REQUESTS AND TOKENS */}

              <div className="mb-7">

                <h3 className="mb-4 text-sm font-semibold text-slate-200">
                  Usage information
                </h3>

                <div className="grid gap-5 md:grid-cols-3">

                  <div>

                    <label
                      htmlFor={`requests-${workload.id}`}
                      className="mb-2 block text-sm text-slate-400"
                    >
                      Requests per month
                    </label>

                    <input
                      id={`requests-${workload.id}`}
                      type="number"
                      required
                      min="1"
                      step="1"
                      value={workload.requestsPerMonth || ""}
                      onChange={(e) =>
                        updateWorkload(
                          workload.id,
                          "requestsPerMonth",
                          Number(e.target.value)
                        )
                      }
                      placeholder="100000"
                      className="w-full rounded-xl border border-white/10 bg-[#080d18] px-4 py-3 text-sm outline-none focus:border-teal-400"
                    />

                  </div>

                  <div>

                    <label
                      htmlFor={`input-${workload.id}`}
                      className="mb-2 block text-sm text-slate-400"
                    >
                      Input tokens / request
                    </label>

                    <input
                      id={`input-${workload.id}`}
                      type="number"
                      required
                      min="1"
                      step="1"
                      value={workload.inputTokens || ""}
                      onChange={(e) =>
                        updateWorkload(
                          workload.id,
                          "inputTokens",
                          Number(e.target.value)
                        )
                      }
                      placeholder="2000"
                      className="w-full rounded-xl border border-white/10 bg-[#080d18] px-4 py-3 text-sm outline-none focus:border-teal-400"
                    />

                  </div>

                  <div>

                    <label
                      htmlFor={`output-${workload.id}`}
                      className="mb-2 block text-sm text-slate-400"
                    >
                      Output tokens / request
                    </label>

                    <input
                      id={`output-${workload.id}`}
                      type="number"
                      required
                      min="1"
                      step="1"
                      value={workload.outputTokens || ""}
                      onChange={(e) =>
                        updateWorkload(
                          workload.id,
                          "outputTokens",
                          Number(e.target.value)
                        )
                      }
                      placeholder="500"
                      className="w-full rounded-xl border border-white/10 bg-[#080d18] px-4 py-3 text-sm outline-none focus:border-teal-400"
                    />

                  </div>

                </div>

              </div>

              {/* TASK AND QUALITY */}

              <div className="mb-7 grid gap-5 md:grid-cols-2">

                <div>

                  <label
                    htmlFor={`task-${workload.id}`}
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    Task type
                  </label>

                  <select
                    id={`task-${workload.id}`}
                    value={workload.taskType}
                    onChange={(e) =>
                      updateWorkload(
                        workload.id,
                        "taskType",
                        e.target.value as TaskType
                      )
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#080d18] px-4 py-3 text-sm outline-none focus:border-teal-400"
                  >

                    {TASK_TYPES.map((task) => (
                      <option key={task.value} value={task.value}>
                        {task.label}
                      </option>
                    ))}

                  </select>

                </div>

                <div>

                  <label
                    htmlFor={`quality-${workload.id}`}
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    Quality requirement
                  </label>

                  <select
                    id={`quality-${workload.id}`}
                    value={workload.qualityRequirement}
                    onChange={(e) =>
                      updateWorkload(
                        workload.id,
                        "qualityRequirement",
                        e.target.value as QualityRequirement
                      )
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#080d18] px-4 py-3 text-sm outline-none focus:border-teal-400"
                  >

                    {QUALITY_REQUIREMENTS.map((quality) => (
                      <option key={quality.value} value={quality.value}>
                        {quality.label}
                      </option>
                    ))}

                  </select>

                </div>

              </div>

              {/* OPTIMIZATION INPUTS */}

              <div>

                <h3 className="mb-2 text-sm font-semibold text-slate-200">
                  Optimization eligibility
                </h3>

                <p className="mb-5 text-xs leading-5 text-slate-500">
                  These values help estimate opportunities for
                  prompt caching and batch processing.
                </p>

                <div className="grid gap-5 md:grid-cols-2">

                  <div>

                    <label
                      htmlFor={`prefix-${workload.id}`}
                      className="mb-2 block text-sm text-slate-400"
                    >
                      Repeated input prefix (%)
                    </label>

                    <div className="relative">

                      <input
                        id={`prefix-${workload.id}`}
                        type="number"
                        min="0"
                        max="100"
                        step="1"
                        required
                        value={workload.repeatedPrefixPercentage}
                        onChange={(e) =>
                          updateWorkload(
                            workload.id,
                            "repeatedPrefixPercentage",
                            Number(e.target.value)
                          )
                        }
                        className="w-full rounded-xl border border-white/10 bg-[#080d18] px-4 py-3 pr-12 text-sm outline-none focus:border-teal-400"
                      />

                      <span className="absolute right-4 top-3 text-slate-500">
                        %
                      </span>

                    </div>

                    <p className="mt-2 text-xs text-slate-500">
                      Percentage of input that is repeated across requests.
                    </p>

                  </div>

                  <div>

                    <label
                      htmlFor={`batch-${workload.id}`}
                      className="mb-2 block text-sm text-slate-400"
                    >
                      Requests that can wait 24 hours (%)
                    </label>

                    <div className="relative">

                      <input
                        id={`batch-${workload.id}`}
                        type="number"
                        min="0"
                        max="100"
                        step="1"
                        required
                        value={workload.batchEligiblePercentage}
                        onChange={(e) =>
                          updateWorkload(
                            workload.id,
                            "batchEligiblePercentage",
                            Number(e.target.value)
                          )
                        }
                        className="w-full rounded-xl border border-white/10 bg-[#080d18] px-4 py-3 pr-12 text-sm outline-none focus:border-teal-400"
                      />

                      <span className="absolute right-4 top-3 text-slate-500">
                        %
                      </span>

                    </div>

                    <p className="mt-2 text-xs text-slate-500">
                      Percentage of requests that can be processed later.
                    </p>

                  </div>

                </div>

              </div>

            </section>

          ))}

          {/* ADD WORKLOAD */}

          <button
            type="button"
            onClick={addWorkload}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-teal-400/40 bg-teal-400/5 py-5 text-sm font-semibold text-teal-300 transition hover:bg-teal-400/10"
          >
            <Plus size={18} />
            Add another workload
          </button>

          {/* FORM ACTIONS */}

          <div className="flex flex-col gap-4 border-t border-white/10 pt-7 sm:flex-row sm:items-center sm:justify-between">

            <button
              type="button"
              onClick={resetWorkloads}
              className="text-sm text-slate-400 transition hover:text-red-400"
            >
              Reset all workloads
            </button>

            <button
              type="submit"
              className="flex items-center justify-center gap-2 rounded-xl bg-teal-400 px-7 py-4 font-semibold text-slate-950 transition hover:bg-teal-300"
            >
              <Save size={18} />
              Validate workload details
              <ArrowRight size={17} />
            </button>

          </div>

          {/* SUCCESS MESSAGE */}

          {submitted && (

            <div
              role="status"
              className="flex items-start gap-3 rounded-xl border border-teal-400/20 bg-teal-400/10 p-5"
            >

              <CheckCircle2 className="mt-1 shrink-0 text-teal-400" />

              <div>

                <h3 className="font-semibold text-teal-300">
                  Workload details are valid!
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Your {workloads.length} workload configuration(s)
                  have been saved locally. The cost analysis feature
                  will be connected in a later development stage.
                </p>

              </div>

            </div>

          )}

        </form>

        {/* STORAGE INFORMATION */}

        <div className="mt-8 flex items-start gap-3 rounded-xl border border-white/10 bg-[#101827] p-5">

          <Database className="mt-1 shrink-0 text-teal-400" size={20} />

          <div>

            <h3 className="text-sm font-semibold">
              Your data is saved in this browser
            </h3>

            <p className="mt-2 text-xs leading-6 text-slate-500">
              Your workload configurations are stored using browser
              LocalStorage so that they remain available after a page
              reload. This is temporary browser-side storage, not yet
              cloud storage.
            </p>

          </div>

        </div>

      </section>

    </main>
  );
}
