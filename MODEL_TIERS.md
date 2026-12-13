
# Model Tier Classification

Last reviewed: 2026-12-13

## Purpose

TokenWise groups models into three internal cost-comparison tiers. These are product classifications, not official provider rankings or guarantees of equivalent model quality.

## Tier definitions

| Tier | Meaning |
|---|---|
| Flagship | Higher-cost models intended for demanding workloads. |
| Mid | Models positioned for a balance of cost and capability. |
| Small | Lower-cost models intended for simpler or cost-sensitive workloads. |

## Current catalog

| Provider | Flagship | Mid | Small |
|---|---|---|---|
| OpenAI | GPT-4o, GPT-6.2 Astra | GPT-6.2 Sol, GPT-6.1 Terra | GPT-6 Luna |
| Anthropic | Claude Fable 5.2, Claude Opus 5.5 | Claude Sonnet 5.5 | Claude Haiku 5.5 |
| Google Gemini | Not yet included | Not yet included | Gemini 3.1 Flash-Lite |
| Mistral | Mistral Large 4 | Magistral Medium | Mistral Small 4 |
| DeepSeek | DeepSeek V4 Pro | Not yet included | DeepSeek V4.1 Flash |
| Groq | GPT-OSS 120B | Qwen 3.8 27B | GPT-OSS 20B |

## Task suitability

The catalog optionally supports task classifications:

- Chat
- Classification and extraction
- Summarization
- Code generation
- RAG question answering
- Agentic workflows

Only explicitly classified models have a task mapping. An absent mapping means task suitability has not been individually classified; it does not prove that a model supports every task equally well.

Current explicit mappings:

- Claude Fable 5.2: agentic, RAG QA, summarization.
- Claude Opus 5.5: agentic, code generation, RAG QA.
- Claude Haiku 5.5: classification and extraction.

These mappings are indicative use-case classifications, not benchmark results.

## Recommendation methodology

TokenWise filters available models by the selected quality tier and any explicitly configured task mapping. It then estimates monthly cost from input tokens, output tokens, and published per-million-token prices.

The optimizer does not currently run model benchmarks or establish quality equivalence. Users should validate shortlisted alternatives against their own prompts and evaluation datasets.

## Limitations

- Tier assignments are TokenWise classifications.
- Prices can change and may vary by context length, region, processing mode, or provider terms.
- Some model families have incomplete catalog coverage.
- Unclassified task suitability must not be interpreted as validated compatibility.
