# TokenWise — Pricing Sources

**Last reviewed:** December 13, 2026  
**Currency:** USD  
**Pricing unit:** USD per 1 million tokens unless otherwise stated.

## 1. Pricing Methodology

TokenWise uses a manually maintained model catalog with published provider pricing.

The cost engine estimates monthly text-generation costs using:

- Input tokens.
- Output tokens.
- Cached input pricing, where configured.
- Cache write pricing, where configured.
- Cache storage costs, where applicable.
- Batch discounts, where supported.

Pricing is not dynamically fetched from provider APIs. Prices are stored in `src/data/models.ts` and must be reviewed periodically.

The application uses one configured rate per model for its estimates. Actual provider charges can differ because of context length, region, processing mode, caching configuration, time-based pricing, provider terms, or other usage conditions.

## 2. OpenAI

**Official pricing source:**  
https://platform.openai.com/pricing/

**Model documentation:**  
https://developers.openai.com/api/docs/models

| Model name in catalog | Input | Output | Cached input |
|---|---:|---:|---:|
| GPT-4o | $2.50 | $10.00 | $1.25 |
| GPT-6.2 Astra | $8.00 | $40.00 | $0.40 |
| GPT-6.2 Sol | $2.00 | $10.00 | $0.10 |
| GPT-6.1 Terra | $1.00 | $5.00 | Not configured |
| GPT-6 Luna | $0.10 | $0.50 | $0.01 |

These figures represent the values recorded in the TokenWise pricing documentation and must be reconciled with the actual model catalog and the applicable pricing mode.

OpenAI pricing can vary by model, context length, and processing mode. Cached input and cache-write rates must be treated separately.

GPT-4o is retained as a comparison entry. Model availability and current pricing should be checked before production use.

## 3. Anthropic

**Official pricing source:**  
https://platform.claude.com/docs/en/about-claude/pricing

| Model name in catalog | Input | Output | Cached input |
|---|---:|---:|---:|
| Claude Fable 5.2 | $8.00 | $40.00 | $0.20 |
| Claude Opus 5.5 | $4.00 | $20.00 | $0.20 |
| Claude Sonnet 5.5 | $2.00 | $10.00 | $0.10 |
| Claude Haiku 5.5 | $0.10 | $0.50 | Not configured |

Cache write prices are represented separately for supported cache durations.

Anthropic pricing can depend on prompt length and cache duration. Claude Haiku 5.5 has higher rates for prompts exceeding 100,000 tokens. The current catalog's simplified rates should not be interpreted as covering every pricing condition.

## 4. Google Gemini

**Official pricing source:**  
https://ai.google.dev/gemini-api/docs/pricing

| Model | Input | Output | Cached input |
|---|---:|---:|---:|
| Gemini 3.1 Flash-Lite | $0.25 | $1.50 | $0.025 |

Cache storage is configured at $1.00 per million tokens per hour.

Batch pricing is separate from standard pricing. The catalog represents a 50% batch discount for eligible usage.

Audio and other modality-specific pricing are not included in these text-token estimates.

## 5. Mistral

**Official pricing source:**  
https://docs.mistral.ai/inference/pricing

| Model | Input | Output | Cached input |
|---|---:|---:|---:|
| Mistral Large 4 | $0.70 | $2.10 | $0.07 |
| Magistral Medium | $2.00 | $5.00 | Not configured |
| Mistral Small 4 | $0.15 | $0.60 | Not configured |

Mistral pricing can vary by model and processing mode. The current catalog does not assume caching discounts where a cached-input rate has not been configured.

## 6. DeepSeek

**Official pricing source:**  
https://api-docs.deepseek.com/quick_start/pricing/

| Model | Peak input | Peak output | Peak cached input |
|---|---:|---:|---:|
| DeepSeek V4 Pro | $1.32 | $3.96 | $0.044 |
| DeepSeek V4.1 Flash | $0.30 | $1.20 | $0.006 |

These values represent peak pricing.

DeepSeek also provides off-peak rates. The current cost catalog uses peak rates as a conservative pricing assumption. The actual rate depends on the time of the request.

The documented API model identifier for V4.1 Flash is `deepseek-flash`.

## 7. Groq

**Official model documentation:**  
https://console.groq.com/docs/models

| Model | Input | Output | Cached input |
|---|---:|---:|---:|
| GPT-OSS 120B | $0.33 | $0.71 | Not configured |
| GPT-OSS 20B | $0.17 | $0.36 | Not configured |
| Qwen 3.8 27B | $0.80 | $4.00 | Not configured |

These values represent hosted inference pricing through GroqCloud as recorded in the TokenWise catalog.

The official GPT-OSS 120B model page also lists a cached-input rate. The catalog should be updated if caching is intended to be modeled for this entry.

TokenWise does not assume cache or batch discounts for entries where the corresponding price is not configured.

## 8. Batch and Caching Assumptions

The catalog represents a 50% batch discount for models marked as batch-supported where the relevant provider pricing supports it.

Caching is handled separately from ordinary input pricing:

- Cached input prices are used only when explicitly configured.
- Cache write prices depend on the configured cache duration.
- Cache storage charges are separate where applicable.
- Models without configured cache pricing do not receive an assumed cache discount.

The cost engine must avoid applying caching savings and batch discounts twice to the same tokens.

## 9. Pricing Limitations

1. Prices are manually maintained and are not dynamically fetched.
2. Provider prices can change without notice.
3. Some providers use different rates for long contexts, peak periods, regions, or processing modes.
4. The model catalog focuses on text input and output pricing.
5. Some cache and batch pricing dimensions are not represented for every model.
6. Tier classifications and task suitability are TokenWise estimates, not provider-certified rankings.
7. Cost estimates do not guarantee equivalent model quality.
8. The application does not retrieve actual customer billing records.

## 10. Pricing Maintenance

Whenever provider pricing changes:

1. Check the provider's official pricing documentation.
2. Update the corresponding entry in `src/data/models.ts`.
3. Update its `checkedAt` field.
4. Update this document.
5. Run the cost-engine tests.
6. Run the complete project verification.

**Source of truth for application calculations:** `src/data/models.ts`.

**Important:** The documentation must match the exact model names, identifiers, and prices used by the application. Any discrepancy between this file and the catalog must be resolved before submission.