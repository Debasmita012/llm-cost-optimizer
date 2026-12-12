# MODEL_TIERS.md

## TokenWise — Model Quality Tiers

**Reviewed:** 2026-12-12  
**Purpose:** Document the reasoning behind model tier assignments and explain how model suitability should be evaluated for different workload types.

## 1. Important limitation

TokenWise currently uses three catalog labels:

- `flagship`
- `mid`
- `small`

These labels are a practical grouping for cost comparisons. They are **not a universal quality ranking** and do not prove that models in the same tier deliver equivalent accuracy, reasoning, latency, or reliability.

A model that performs well on coding benchmarks may not be the best choice for classification or summarization. Production recommendations should therefore be validated against representative workload evaluations.

The current model optimizer uses the catalog's global tier labels and the user's quality requirement. It does not yet maintain a separate, benchmark-verified ranking for every task type. The task matrix below is a decision framework for evaluation, not a claim that the application already implements task-specific rankings.

## 2. Current catalog placements

### OpenAI

| Model | Catalog tier | Placement rationale | Evidence |
|---|---|---|---|
| GPT-6.2 Astra | Flagship | Provider identifies it as its most capable model for complex reasoning, coding, and demanding work. | [OpenAI model page](https://developers.openai.com/api/docs/models/gpt-6.2-astra) |
| GPT-6.2 Sol | Mid | Provider positions it as a balance of capability and cost for everyday work and agentic workflows. | [OpenAI model selection](https://developers.openai.com/api/docs/guides/model-selection) |
| GPT-6 Luna | Small | Provider describes it as an efficient model for frequent, bounded, high-volume tasks. | [OpenAI model selection](https://developers.openai.com/api/docs/guides/model-selection) |
| GPT-4o | Flagship (legacy) | Retained as a legacy comparison option; it should not be treated as the current flagship. | [OpenAI models](https://developers.openai.com/api/docs/models) |

**Judgment:** GPT-4o is retained for users with existing workloads, not as a current-generation flagship recommendation. The three GPT-6 models are assigned according to the provider's published model-selection guidance.

### Anthropic

| Model | Catalog tier | Placement rationale | Evidence |
|---|---|---|---|
| Claude Fable 5.2 | Flagship | Provider recommends it for demanding reasoning and long-horizon agentic work. | [Anthropic model overview](https://platform.claude.com/docs/en/models/overview) |
| Claude Opus 5.5 | Flagship | Provider recommends it for long-running agentic coding and knowledge work. | [Anthropic model overview](https://platform.claude.com/docs/en/models/overview) |
| Claude Sonnet 5.5 | Mid | Provider describes it as a combination of speed and intelligence for general workloads. | [Anthropic model overview](https://platform.claude.com/docs/en/models/overview) |
| Claude Haiku 5.5 | Small | Provider positions it for high-volume, latency-sensitive classification, extraction, and routing. | [Anthropic model overview](https://platform.claude.com/docs/en/models/overview) |

**Judgment:** Fable and Opus are both retained in the flagship tier because their documented strengths include demanding reasoning and agentic work. They are not assumed to be interchangeable. Haiku is a natural candidate for simpler, high-throughput tasks, but its output must still be checked against task-specific quality requirements.

### Google Gemini

| Model | Catalog tier | Placement rationale | Evidence |
|---|---|---|---|
| Gemini 3.1 Flash-Lite | Small | The model is positioned for efficient, lower-cost inference. Its model card publishes evaluations across reasoning, coding, factuality, speed, and multimodal tasks. | [Gemini 3.1 Flash-Lite model card](https://deepmind.google/models/model-cards/gemini-3-1-flash-lite/) |

**Catalog gap:** Only the small tier is currently represented. A flagship and mid-tier Gemini model must be added before claiming complete three-tier coverage for this provider.

**Judgment:** Flash-Lite is a candidate for high-volume classification, extraction, and straightforward summarization. Its benchmark results should not be generalized to every agentic or complex reasoning workload.

### Mistral

| Model | Catalog tier | Placement rationale | Evidence |
|---|---|---|---|
| Mistral Large 4 | Flagship | Provider describes it as a capable general-purpose model for agentic coding and cybersecurity. It supports reasoning, tool use, and multimodal input. | [Mistral Large 4](https://docs.mistral.ai/models/mistral-large-4) |
| Mistral Small 4 | Small | Provider describes it as a hybrid model combining instruction, reasoning, and coding capabilities in an efficient model. | [Mistral model comparison](https://docs.mistral.ai/inference/model-selection) |

**Catalog gap:** A mid-tier model is missing. Add and verify a current mid-tier Mistral model before claiming full tier coverage.

**Judgment:** Large 4 is a candidate for complex coding and agentic tasks. Small 4 is a lower-cost candidate for general instruction and simpler reasoning. Their relative suitability should be validated using the application's target workload.

### DeepSeek

| Model | Catalog tier | Placement rationale | Evidence |
|---|---|---|---|
| DeepSeek V4.1 Flash | Small | The provider describes it as a smaller model designed for high capability, faster inference, and lower cost. Its release information includes reasoning, coding, and agentic benchmark results. | [DeepSeek V4.1 Flash release](https://deepseek.com/en/news/deepseek-v4-1-flash/) |
| DeepSeek V4 Pro | Flagship (currently configured) | Existing catalog entry, but its status needs review because the provider announced that V4 Pro API requests would route to V4.1 Flash at V4.1 Flash rates. | [DeepSeek API updates](https://api-docs.deepseek.com/updates/) |

**Catalog gap:** A distinct current mid-tier model has not been established.

**Important correction:** DeepSeek's September 2026 announcement says V4 Pro requests would route to V4.1 Flash at V4.1 Flash rates. The existing V4 Pro catalog entry should not be presented as a distinct, currently available flagship without rechecking the provider's current API status.

**Judgment:** Do not infer that a model is a flagship solely from its name or historical position. Confirm that the API exposes a distinct model and that its current performance and pricing support the placement.

### Groq — Hosted Open-Weight Models

| Model | Catalog tier | Placement rationale | Evidence |
|---|---|---|---|
| GPT-OSS 120B | Flagship | The hosted model page describes strong reasoning, coding, and agentic capabilities and publishes benchmark results. | [Groq GPT-OSS 120B](https://console.groq.com/docs/model/openai/gpt-oss-120b) |
| Qwen 3.8 27B | Mid | The model page publishes reasoning, coding, and agentic benchmark results and documents its thinking and instruction modes. | [Groq Qwen 3.8 27B](https://console.groq.com/docs/model/qwen/qwen3.8-27b) |
| GPT-OSS 20B | Small | The hosted model page describes a compact model optimized for cost-efficient deployment and agentic workflows. | [Groq GPT-OSS 20B](https://console.groq.com/docs/model/openai/gpt-oss-20b) |

**Judgment:** These are open-weight models served through GroqCloud. The tier describes the selected hosted model's relative role in this catalog, not the cost or performance of self-hosting the weights.

## 3. Task-type evaluation framework

The following matrix describes which kinds of models should be evaluated first for each task. It is a starting point for testing, not a guarantee of quality.

| Task type | First candidates to evaluate | What to measure |
|---|---|---|
| Chat | Mid and flagship | Response quality, instruction following, latency, and user satisfaction |
| Classification / extraction | Small and mid | Accuracy, precision, recall, structured-output validity, and cost per item |
| Summarization | Small and mid | Coverage of key facts, factual consistency, omissions, and output length |
| Code generation | Flagship and mid | Unit-test pass rate, functional correctness, debugging success, and latency |
| RAG / Q&A | Mid and flagship | Answer correctness, citation faithfulness, retrieval-groundedness, and hallucination rate |
| Agentic / multi-step | Flagship and mid | Task completion rate, tool-call correctness, recovery from failures, and total cost per completed task |

### Why the task type matters

- **Classification and extraction:** A smaller model may be sufficient when the output schema is clear and errors can be measured automatically.
- **Summarization:** A smaller model can be a good candidate for routine summaries, but long or sensitive documents need stronger factuality checks.
- **Code generation:** Evaluate actual code execution and test results instead of relying only on a model's general reasoning reputation.
- **RAG / Q&A:** Evaluate whether the model stays grounded in retrieved evidence, not just whether the answer sounds convincing.
- **Agentic workloads:** Measure the complete workflow, including tool calls, retries, and total tokens. A cheaper model per call may still cost more if it needs many attempts.
- **Chat:** Include latency and user preference because a technically correct answer may still be unsuitable if it is too slow or inconsistent.

## 4. Quality requirements and recommendation policy

TokenWise exposes three user requirements:

| User requirement | Recommendation policy |
|---|---|
| `must_stay_frontier` | Restrict candidates to the flagship tier. |
| `good_enough` | Consider mid and flagship models. |
| `cheapest_that_works` | Consider all configured tiers, subject to workload constraints. |

The optimizer currently applies these rules using catalog tiers. It then compares configured model prices.

This is a deterministic price-based heuristic. It is not a benchmark score, quality guarantee, or proof that the cheapest model can complete the user's workload successfully.

## 5. Benchmark and validation policy

Before promoting a model into a recommendation tier:

1. Confirm that the model is currently available through the provider's API.
2. Read the provider's model documentation and model card.
3. Review public benchmark results relevant to the intended task.
4. Check benchmark methodology, model version, and whether tools or reasoning modes were enabled.
5. Run representative workload tests wherever possible.
6. Compare accuracy, latency, failure rate, and total cost—not just price per token.
7. Record the evidence and date of review.

Useful evidence sources include:

- OpenAI model documentation and model-selection guidance.
- Anthropic model documentation and system cards.
- Google DeepMind model cards and evaluation methodology.
- Mistral model documentation and comparison pages.
- DeepSeek technical reports and API updates.
- Groq hosted model pages and published benchmark details.

## 6. Known limitations and next improvements

The current catalog and optimizer are a first-pass implementation. The following improvements are needed before treating its recommendations as production-grade:

- Add missing mid-tier and flagship models for Google Gemini, Mistral, and DeepSeek.
- Recheck the DeepSeek V4 Pro entry and remove it as a distinct flagship if the provider no longer serves it independently.
- Add task-specific model suitability data instead of relying only on global tier labels.
- Build a repeatable evaluation dataset for classification, summarization, coding, RAG, and agentic tasks.
- Record benchmark source, model version, test date, and evaluation configuration for each placement.
- Add quality thresholds so a cheaper model is recommended only after it passes the relevant workload tests.

**Final principle:** TokenWise should recommend a cheaper model only when there is evidence that it is suitable for the workload. A lower token price alone is not sufficient evidence of a better recommendation.
