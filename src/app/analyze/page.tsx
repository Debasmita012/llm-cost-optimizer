
"use client";

import { useEffect, useState, type FormEvent } from "react";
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

import { getModelsByProvider } from "@/data/models";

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

type ExtractedReview = {
  provider: Provider;
  model: string;
  requestsPerMonth: number | null;
  inputTokens: number | null;
  outputTokens: number | null;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixPercentage: number | null;
  batchEligiblePercentage: number | null;
  inferredFields: string[];
};

export default function AnalyzePage() {
  const [workloads, setWorkloads] = useState<Workload[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [description, setDescription] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiMessage, setAiMessage] = useState("");

  const [extractedWorkloads, setExtractedWorkloads] =
    useState<ExtractedReview[]>([]);

  // GEMINI AI EXTRACTION

  async function extractWithAI() {
    const trimmed = description.trim();

    if (!trimmed) {
      setAiError("Describe your workload before extracting it.");
      return;
    }

    if (trimmed.length > 4000) {
      setAiError("Please keep the description under 4,000 characters.");
      return;
    }

    setAiLoading(true);
    setAiError("");
    setAiMessage("");
    setExtractedWorkloads([]);

    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          description: trimmed,
        }),
      });

      const result = await response.json();

      if (!response.ok || result?.success === false) {
        throw new Error(
          result?.error ||
          result?.message ||
          "AI extraction failed. Please try again."
        );
      }

      const rows =
        result?.data?.workloads ??
        result?.workloads;

      if (!Array.isArray(rows) || rows.length === 0) {
        throw new Error(
          result?.data?.clarification ||
          result?.clarification ||
          "No workloads were extracted. Please add more detail or use the manual form."
        );
      }
const reviews: ExtractedReview[] = rows.map(
  (rawRow: unknown) => {
    const row =
      rawRow !== null &&
      typeof rawRow === "object" &&
      !Array.isArray(rawRow)
        ? (rawRow as Record<string, unknown>)
        : {};

    const rawData = row.data;

    const data =
      rawData !== null &&
      typeof rawData === "object" &&
      !Array.isArray(rawData)
        ? (rawData as Record<string, unknown>)
        : row;

          const inferred = Array.isArray(row?.inferredFields)
            ? row.inferredFields
            : Array.isArray(data?.inferredFields)
              ? data.inferredFields
              : [];

          const provider =
  typeof data.provider === "string" &&
  PROVIDERS.includes(data.provider as Provider)
    ? (data.provider as Provider)
    : "OpenAI";

          const taskType = TASK_TYPES.some(
            (item) => item.value === data?.taskType
          )
            ? (data.taskType as TaskType)
            : "chat";

          const qualityRequirement = QUALITY_REQUIREMENTS.some(
            (item) => item.value === data?.qualityRequirement
          )
            ? (data.qualityRequirement as QualityRequirement)
            : "good_enough";

          return {
            provider,

            model:
              typeof data?.model === "string"
                ? data.model
                : "",

            requestsPerMonth:
              typeof data?.requestsPerMonth === "number"
                ? data.requestsPerMonth
                : null,

            inputTokens:
              typeof data?.inputTokens === "number"
                ? data.inputTokens
                : null,

            outputTokens:
              typeof data?.outputTokens === "number"
                ? data.outputTokens
                : null,

            taskType,
            qualityRequirement,

            repeatedPrefixPercentage:
              typeof data?.repeatedPrefixPercentage === "number"
                ? data.repeatedPrefixPercentage
                : null,

            batchEligiblePercentage:
              typeof data?.batchEligiblePercentage === "number"
                ? data.batchEligiblePercentage
                : null,

            inferredFields: inferred,
          };
        }
      );

      setExtractedWorkloads(reviews);

      setAiMessage(
        `${reviews.length} workload${reviews.length === 1 ? "" : "s"} extracted. Review and edit the values before adding them.`
      );
    } catch (error) {
      setAiError(
        error instanceof Error
          ? error.message
          : "Unable to extract workloads."
      );
    } finally {
      setAiLoading(false);
    }
  }

  // UPDATE EXTRACTED AI VALUE

  function updateExtracted<K extends keyof ExtractedReview>(
    index: number,
    field: K,
    value: ExtractedReview[K]
  ) {
    setExtractedWorkloads((current) =>
      current.map((item, i) =>
        i === index
          ? { ...item, [field]: value }
          : item
      )
    );
  }

  // ADD EXTRACTED WORKLOADS TO FORM

  function addExtractedToForm() {
    const converted: Workload[] = extractedWorkloads.map(
      (item) => {
        const modelsForProvider = getModelsByProvider(
          item.provider
        );

        const normalized = item.model
          .trim()
          .toLowerCase()
          .replace(/[\s_-]+/g, "");

        const matched = modelsForProvider.find((model) => {
          const normalizedId = model.id
            .toLowerCase()
            .replace(/[\s_-]+/g, "");

          const normalizedName = model.name
            .toLowerCase()
            .replace(/[\s_-]+/g, "");

          return (
            normalizedId === normalized ||
            normalizedName === normalized
          );
        });

        return {
          id: crypto.randomUUID(),
          provider: item.provider,
          model: matched?.id ?? item.model.trim(),
          requestsPerMonth: item.requestsPerMonth ?? 0,
          inputTokens: item.inputTokens ?? 0,
          outputTokens: item.outputTokens ?? 0,
          taskType: item.taskType,
          qualityRequirement: item.qualityRequirement,
          repeatedPrefixPercentage:
            item.repeatedPrefixPercentage ?? 0,
          batchEligiblePercentage:
            item.batchEligiblePercentage ?? 0,
        };
      }
    );

    // Prevent duplicate workload imports.

    const fingerprint = (workload: Workload) =>
      [
        workload.provider,
        workload.model.toLowerCase(),
        workload.requestsPerMonth,
        workload.inputTokens,
        workload.outputTokens,
        workload.taskType,
        workload.qualityRequirement,
        workload.repeatedPrefixPercentage,
        workload.batchEligiblePercentage,
      ].join("|");

    setWorkloads((current) => {
      const meaningful = current.filter(
        (workload) =>
          workload.requestsPerMonth > 0 ||
          workload.model.trim() !== ""
      );

      const existing = new Set(
        meaningful.map(fingerprint)
      );

      const additions: Workload[] = [];

      for (const workload of converted) {
        const key = fingerprint(workload);

        if (!existing.has(key)) {
          additions.push(workload);
          existing.add(key);
        }
      }

      const base =
        meaningful.length === 0
          ? []
          : meaningful;

      return [...base, ...additions];
    });

    setExtractedWorkloads([]);
    setSubmitted(false);

    setAiMessage(
      "Reviewed workloads added to the configuration form."
    );
  }

  // LOAD SAVED WORKLOADS

  useEffect(() => {
    const loadSavedWorkloads = () => {
      try {
        const savedData = localStorage.getItem(STORAGE_KEY);

        if (savedData) {
          const parsedData: unknown = JSON.parse(savedData);

          if (
            Array.isArray(parsedData) &&
            parsedData.length > 0
          ) {
            const restored = (parsedData as Workload[]).map(
              (item) => {
                const availableModels = getModelsByProvider(
                  item.provider
                );

                const rawModel = item.model
                  ?.trim()
                  .toLowerCase()
                  .replace(/[\s_-]+/g, "");

                const matchingModel = availableModels.find(
                  (model) => {
                    const id = model.id
                      .toLowerCase()
                      .replace(/[\s_-]+/g, "");

                    const name = model.name
                      .toLowerCase()
                      .replace(/[\s_-]+/g, "");

                    return (
                      id === rawModel ||
                      name === rawModel
                    );
                  }
                );

                return {
                  ...item,
                  model: matchingModel?.id ?? item.model ?? "",
                };
              }
            );

            setWorkloads(restored);
          } else {
            setWorkloads([createEmptyWorkload()]);
          }
        } else {
          setWorkloads([createEmptyWorkload()]);
        }
      } catch (error) {
        console.error(
          "Unable to load saved workloads:",
          error
        );

        setWorkloads([createEmptyWorkload()]);
      } finally {
        setIsLoaded(true);
      }
    };

    queueMicrotask(loadSavedWorkloads);
  }, []);

  // SAVE WORKLOADS TO LOCAL STORAGE

  useEffect(() => {
    if (!isLoaded) return;

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(workloads)
    );
  }, [workloads, isLoaded]);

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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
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

        {/* AI WORKLOAD INTAKE */}

        <div className="mb-8 rounded-2xl border border-blue-400/20 bg-[#0d1728] p-5 md:p-7">

          <div className="flex items-start gap-3">

            <Info
              className="mt-1 shrink-0 text-blue-400"
              size={20}
            />

            <div className="w-full">

              <h2 className="font-semibold text-blue-300">
                Describe your workload with AI
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                Gemini will extract workload details from plain English.
                Review and edit every value before adding it to the form.
              </p>

              <textarea
                value={description}
                onChange={(event) =>
                  setDescription(event.target.value)
                }
                maxLength={4000}
                rows={5}
                placeholder="Example: We run a customer support chatbot using OpenAI GPT-4o. It handles 40,000 requests per month, with 2,000 input tokens and 500 output tokens per request. About 30% of the input is repeated."
                className="mt-5 w-full rounded-xl border border-white/10 bg-[#080d18] px-4 py-3 text-sm leading-6 text-white outline-none placeholder:text-slate-600 focus:border-teal-400"
              />

              <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                <span>Maximum 4,000 characters</span>
                <span>{description.length}/4000</span>
              </div>

              <button
                type="button"
                onClick={extractWithAI}
                disabled={aiLoading || !description.trim()}
                className="mt-4 rounded-xl bg-blue-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-blue-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {aiLoading ? "Extracting..." : "Extract with Gemini"}
              </button>

              {aiError && (
                <p role="alert" className="mt-3 text-sm text-red-400">
                  {aiError}
                </p>
              )}

              {aiMessage && (
                <p role="status" className="mt-3 text-sm text-teal-300">
                  {aiMessage}
                </p>
              )}

            </div>
          </div>

          {/* EDITABLE AI REVIEW */}

          {extractedWorkloads.length > 0 && (
            <div className="mt-7 border-t border-white/10 pt-6">

              <h3 className="text-lg font-semibold">
                Review extracted workloads
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                Edit the extracted values below. Values marked as inferred
                need your confirmation. Missing numeric values are left blank.
              </p>

              <div className="mt-5 space-y-5">

                {extractedWorkloads.map((item, index) => {
                  const modelOptions = getModelsByProvider(
                    item.provider
                  );

                  const inferred = (field: string) =>
                    item.inferredFields.includes(field);

                  const numberField = (
                    label: string,
                    field:
                      | "requestsPerMonth"
                      | "inputTokens"
                      | "outputTokens"
                      | "repeatedPrefixPercentage"
                      | "batchEligiblePercentage"
                  ) => (
                    <label className="block text-sm text-slate-300">

                      <span className="mb-2 block">
                        {label}

                        {inferred(field) && (
                          <span className="ml-2 text-amber-300">
                            Inferred
                          </span>
                        )}
                      </span>

                      <input
                        type="number"
                        min="0"
                        value={item[field] ?? ""}
                        onChange={(event) =>
                          updateExtracted(
                            index,
                            field,
                            event.target.value === ""
                              ? null
                              : Number(event.target.value)
                          )
                        }
                        className="w-full rounded-lg border border-white/10 bg-[#080d18] px-3 py-2.5 text-white outline-none focus:border-teal-400"
                      />

                    </label>
                  );

                  return (
                    <section
                      key={index}
                      className="rounded-xl border border-white/10 bg-[#101827] p-4"
                    >

                      <h4 className="mb-4 font-semibold text-teal-300">
                        Extracted workload {index + 1}
                      </h4>

                      <div className="grid gap-4 md:grid-cols-2">

                        {/* PROVIDER */}

                        <label className="block text-sm text-slate-300">

                          <span className="mb-2 block">
                            Provider
                          </span>

                          <select
                            value={item.provider}
                            onChange={(event) =>
                              updateExtracted(
                                index,
                                "provider",
                                event.target.value as Provider
                              )
                            }
                            className="w-full rounded-lg border border-white/10 bg-[#080d18] px-3 py-2.5 text-white"
                          >

                            {PROVIDERS.map((provider) => (
                              <option
                                key={provider}
                                value={provider}
                              >
                                {provider}
                              </option>
                            ))}

                          </select>
                        </label>

                        {/* MODEL */}

                        <label className="block text-sm text-slate-300">

                          <span className="mb-2 block">
                            Model
                          </span>

                          <select
                            value={
                              modelOptions.some(
                                (model) => model.id === item.model
                              )
                                ? item.model
                                : ""
                            }
                            onChange={(event) =>
                              updateExtracted(
                                index,
                                "model",
                                event.target.value
                              )
                            }
                            className="w-full rounded-lg border border-white/10 bg-[#080d18] px-3 py-2.5 text-white"
                          >

                            <option value="">
                              Select a model
                            </option>

                            {modelOptions.map((model) => (
                              <option
                                key={model.id}
                                value={model.id}
                              >
                                {model.name} ({model.tier})
                              </option>
                            ))}

                          </select>

                          <input
                            value={item.model}
                            onChange={(event) =>
                              updateExtracted(
                                index,
                                "model",
                                event.target.value
                              )
                            }
                            placeholder="Or enter model name / ID"
                            className="mt-2 w-full rounded-lg border border-white/10 bg-[#080d18] px-3 py-2.5 text-white placeholder:text-slate-600"
                          />

                        </label>

                        {numberField(
                          "Requests per month",
                          "requestsPerMonth"
                        )}

                        {numberField(
                          "Input tokens per request",
                          "inputTokens"
                        )}

                        {numberField(
                          "Output tokens per request",
                          "outputTokens"
                        )}

                        {/* TASK TYPE */}

                        <label className="block text-sm text-slate-300">

                          <span className="mb-2 block">
                            Task type
                          </span>

                          <select
                            value={item.taskType}
                            onChange={(event) =>
                              updateExtracted(
                                index,
                                "taskType",
                                event.target.value as TaskType
                              )
                            }
                            className="w-full rounded-lg border border-white/10 bg-[#080d18] px-3 py-2.5 text-white"
                          >

                            {TASK_TYPES.map((task) => (
                              <option
                                key={task.value}
                                value={task.value}
                              >
                                {task.label}
                              </option>
                            ))}

                          </select>

                        </label>

                        {/* QUALITY REQUIREMENT */}

                        <label className="block text-sm text-slate-300">

                          <span className="mb-2 block">
                            Quality requirement

                            {inferred("qualityRequirement") && (
                              <span className="ml-2 text-amber-300">
                                Inferred / defaulted
                              </span>
                            )}
                          </span>

                          <select
                            value={item.qualityRequirement}
                            onChange={(event) =>
                              updateExtracted(
                                index,
                                "qualityRequirement",
                                event.target.value as QualityRequirement
                              )
                            }
                            className="w-full rounded-lg border border-white/10 bg-[#080d18] px-3 py-2.5 text-white"
                          >

                            {QUALITY_REQUIREMENTS.map((quality) => (
                              <option
                                key={quality.value}
                                value={quality.value}
                              >
                                {quality.label}
                              </option>
                            ))}

                          </select>

                        </label>

                        {numberField(
                          "Repeated input prefix (%)",
                          "repeatedPrefixPercentage"
                        )}

                        {numberField(
                          "Batch-eligible requests (%)",
                          "batchEligiblePercentage"
                        )}

                      </div>
                    </section>
                  );
                })}

              </div>

              <button
                type="button"
                onClick={addExtractedToForm}
                className="mt-5 rounded-xl bg-teal-400 px-6 py-3 font-semibold text-slate-950 transition hover:bg-teal-300"
              >
                Add extracted workloads to form
              </button>

            </div>
          )}

        </div>

        {/* MANUAL WORKLOAD FORM */}

        <form
          onSubmit={handleSubmit}
          className="space-y-7"
        >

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
                    <span className="hidden sm:inline">
                      Remove
                    </span>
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
                    onChange={(event) =>
                      updateWorkload(
                        workload.id,
                        "provider",
                        event.target.value as Provider
                      )
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#080d18] px-4 py-3 text-sm text-white outline-none transition focus:border-teal-400"
                  >

                    {PROVIDERS.map((provider) => (
                      <option
                        key={provider}
                        value={provider}
                      >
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
                    onChange={(event) =>
                      updateWorkload(
                        workload.id,
                        "model",
                        event.target.value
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
                      onChange={(event) =>
                        updateWorkload(
                          workload.id,
                          "requestsPerMonth",
                          Number(event.target.value)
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
                      onChange={(event) =>
                        updateWorkload(
                          workload.id,
                          "inputTokens",
                          Number(event.target.value)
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
                      onChange={(event) =>
                        updateWorkload(
                          workload.id,
                          "outputTokens",
                          Number(event.target.value)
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
                    onChange={(event) =>
                      updateWorkload(
                        workload.id,
                        "taskType",
                        event.target.value as TaskType
                      )
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#080d18] px-4 py-3 text-sm outline-none focus:border-teal-400"
                  >

                    {TASK_TYPES.map((task) => (
                      <option
                        key={task.value}
                        value={task.value}
                      >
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
                    onChange={(event) =>
                      updateWorkload(
                        workload.id,
                        "qualityRequirement",
                        event.target.value as QualityRequirement
                      )
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#080d18] px-4 py-3 text-sm outline-none focus:border-teal-400"
                  >

                    {QUALITY_REQUIREMENTS.map((quality) => (
                      <option
                        key={quality.value}
                        value={quality.value}
                      >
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
                        onChange={(event) =>
                          updateWorkload(
                            workload.id,
                            "repeatedPrefixPercentage",
                            Number(event.target.value)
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
                        onChange={(event) =>
                          updateWorkload(
                            workload.id,
                            "batchEligiblePercentage",
                            Number(event.target.value)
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

                <Link
                  href="/results"
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-teal-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-teal-300"
                >
                  View cost analysis
                  <ArrowRight size={16} />
                </Link>

              </div>

            </div>

          )}

        </form>

        {/* STORAGE INFORMATION */}

        <div className="mt-8 flex items-start gap-3 rounded-xl border border-white/10 bg-[#101827] p-5">

          <Database
            className="mt-1 shrink-0 text-teal-400"
            size={20}
          />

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
