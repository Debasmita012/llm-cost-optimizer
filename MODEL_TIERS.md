# TokenWise — Model Tier Classification

**Last reviewed:** December 13, 2026

## 1. Purpose

TokenWise groups models into three internal cost-comparison tiers.

These classifications help users explore potentially lower-cost alternatives. They are internal product classifications, not official provider rankings or guarantees of equivalent model quality.

## 2. Tier Definitions

| Tier | Meaning |
|---|---|
| Flagship | Higher-cost models intended for demanding workloads. |
| Mid | Models positioned for a balance of cost and capability. |
| Small | Lower-cost models intended for simpler or cost-sensitive workloads. |

## 3. Current Model Catalog

| Provider | Flagship | Mid | Small |
|---|---|---|---|
| OpenAI | GPT-4o, GPT-6.2 Astra | GPT-6.2 Sol, GPT-6.1 Terra | GPT-6 Luna |
| Anthropic | Claude Fable 5.2, Claude Opus 5.5 | Claude Sonnet 5.5 | Claude Haiku 5.5 |
| Google Gemini | Not yet included | Not yet included | Gemini 3.1 Flash-Lite |
| Mistral | Mistral Large 4 | Magistral Medium | Mistral Small 4 |
| DeepSeek | DeepSeek V4 Pro | Not yet included | DeepSeek V4.1 Flash |
| Groq | GPT-OSS 120B | Qwen 3.8 27B | GPT-OSS 20B |

The catalog represents the model entries currently selected for the application. Missing tiers indicate incomplete catalog coverage, not the absence of suitable models from those providers.

## 4. Task Suitability

The application defines the following workload categories:

- Chat
- Classification and extraction
- Summarization
- Code generation
- RAG question answering
- Agentic workflows

The model catalog optionally stores task classifications for selected models.

Current explicit mappings include:

- Claude Fable 5.2: agentic workflows, RAG question answering, and summarization.
- Claude Opus 5.5: agentic workflows, code generation, and RAG question answering.
- Claude Haiku 5.5: classification and extraction.

These mappings are indicative use-case classifications. They are not benchmark results.

An absent task mapping means that task suitability has not been individually classified. It does not prove that a model is incompatible with that task.

## 5. Recommendation Methodology

TokenWise filters available models by the selected quality tier and estimates their monthly cost using:

- Input token volume.
- Output token volume.
- Configured input prices.
- Configured output prices.

The optimizer uses the configured model catalog and cost calculations to identify potentially cheaper alternatives.

The current optimizer does not establish task-specific quality equivalence through automated benchmarks. Its tier assignments should therefore be treated as internal comparison categories rather than objective performance rankings.

Users should validate shortlisted alternatives against their own prompts, evaluation datasets, latency requirements, and reliability expectations before switching production workloads.

## 6. Classification Considerations

Model classifications consider the intended role of the model within the catalog, its relative pricing position, and its expected use cases.

However, model quality is multidimensional. Reasoning ability, coding performance, instruction following, context handling, latency, reliability, and output consistency can differ significantly.

A lower-priced model should not automatically be considered a suitable replacement for a more expensive model.

## 7. Limitations

- Tier assignments are TokenWise classifications.
- Prices can change and may vary by context length, region, processing mode, or provider terms.
- Some model families have incomplete catalog coverage.
- Task suitability has only been explicitly classified for selected entries.
- The application does not currently run independent model benchmarks.
- Cost recommendations do not guarantee equivalent quality or production performance.

## 8. Future Evaluation Criteria

Further model evaluation could include:

1. Task-specific benchmark datasets.
2. Accuracy and output-quality comparisons.
3. Latency and throughput measurements.
4. Reliability and failure-rate measurements.
5. Cost per successfully completed task.

These measurements would make model recommendations more evidence-based and help distinguish a genuinely cost-effective alternative from a model that is merely cheaper per token.

**Source of model pricing:** `src/data/models.ts`.

**Source of tier assignments:** TokenWise internal model catalog.