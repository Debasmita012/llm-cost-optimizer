# Pricing Sources

**Last reviewed:** December 13, 2026  
**Currency:** USD  
**Pricing unit:** USD per 1 million tokens unless otherwise stated.

## 1. Pricing methodology

TokenWise uses a manually maintained model catalog with published provider pricing.

The cost engine calculates estimated monthly text-generation costs using:

- Input tokens
- Output tokens
- Cached input pricing, where available
- Cache write pricing, where available
- Batch discounts, where supported

Pricing is not dynamically fetched from provider APIs. Prices are stored in `src/data/models.ts` and must be reviewed periodically.

The estimates use standard published pricing where applicable. Actual charges may differ because of context length, region, processing mode, caching configuration, provider terms, or other usage conditions.

## 2. OpenAI

Official sources:

- https://platform.openai.com/pricing/
- https://developers.openai.com/api/docs/models

| Model | Input | Output | Cached input |
|---|---:|---:|---:|
| GPT-4o | $2.50 | $10.00 | $1.25 |
| GPT-6.2 Astra | $8.00 | $40.00 | $0.40 |
| GPT-6.2 Sol | $2.00 | $10.00 | $0.10 |
| GPT-6.1 Terra | $1.00 | $5.00 | Not configured |
| GPT-6 Luna | $0.10 | $0.50 | $0.01 |

Additional cache write prices are configured for GPT-6.2 Astra, GPT-6.2 Sol, and GPT-6 Luna in the model catalog.

GPT-4o is retained as a legacy comparison entry. Its availability and current pricing should be checked before production use.

## 3. Anthropic

Official source:

- https://platform.claude.com/docs/en/about-claude/pricing

| Model | Input | Output | Cached input |
|---|---:|---:|---:|
| Claude Fable 5.2 | $8.00 | $40.00 | $0.20 |
| Claude Opus 5.5 | $4.00 | $20.00 | $0.20 |
| Claude Sonnet 5.5 | $2.00 | $10.00 | $0.10 |
| Claude Haiku 5.5 | $0.10 | $0.50 | Not configured |

Cache write prices for Fable, Opus, and Sonnet are represented separately for the supported cache durations.

Haiku pricing can vary with prompt length. The catalog uses its published starting prices and does not configure its cache pricing.

## 4. Google Gemini

Official source:

- https://ai.google.dev/gemini-api/docs/pricing

| Model | Input | Output | Cached input |
|---|---:|---:|---:|
| Gemini 3.1 Flash-Lite | $0.25 | $1.50 | $0.025 |

Cache storage is configured at $1.00 per million tokens per hour.

Batch pricing is separate from standard pricing. The catalog currently represents a 50% batch discount for eligible usage.

Audio and other modality-specific pricing are not included in these text-token estimates.

## 5. Mistral

Official source:

- https://docs.mistral.ai/inference/pricing

| Model | Input | Output | Cached input |
|---|---:|---:|---:|
| Mistral Large 4 | $0.70 | $2.10 | $0.07 |
| Magistral Medium | $2.00 | $5.00 | Not configured |
| Mistral Small 4 | $0.15 | $0.60 | Not configured |

Mistral Small 4 has no cached-input price configured in the current catalog. TokenWise does not assume an unsupported caching discount.

## 6. DeepSeek

Official source:

- https://api-docs.deepseek.com/quick_start/pricing/

| Model | Input | Output | Cached input |
|---|---:|---:|---:|
| DeepSeek V4 Pro | $1.32 | $3.96 | $0.044 |
| DeepSeek V4.1 Flash | $0.30 | $1.20 | $0.006 |

The catalog represents peak pricing. DeepSeek may offer different rates during off-peak periods.

These values should be rechecked against the official pricing page before treating them as current production prices.

## 7. Groq

Official source:

- https://console.groq.com/docs/models

| Model | Input | Output | Cached input |
|---|---:|---:|---:|
| GPT-OSS 120B | $0.33 | $0.71 | Not configured |
| GPT-OSS 20B | $0.17 | $0.36 | Not configured |
| Qwen 3.8 27B | $0.80 | $4.00 | Not configured |

These are hosted inference prices through GroqCloud. TokenWise does not assume cache or batch discounts for these entries.

## 8. Batch and caching assumptions

The catalog represents a 50% batch discount for models marked as batch-supported where the relevant provider pricing supports it.

Caching is handled separately from ordinary input pricing:

- Cached input prices are used only when explicitly configured.
- Cache write prices depend on the configured cache duration.
- Cache storage charges are separate where applicable.
- Models without cache pricing do not receive an assumed cache discount.

The cost engine must avoid applying caching savings and batch discounts twice to the same tokens.

## 9. Important limitations

1. Prices are manually maintained, not fetched dynamically.
2. Prices can change without notice.
3. Some providers use different rates for long contexts, peak periods, regions, or processing modes.
4. The model catalog focuses on text input and output pricing.
5. Missing cache prices are intentionally left unconfigured rather than estimated.
6. Tier classifications and task suitability are TokenWise estimates, not provider-certified rankings.
7. Cost estimates do not guarantee equivalent model quality.

## 10. Maintenance

Whenever pricing changes:

1. Check the provider's official pricing documentation.
2. Update the corresponding entry in `src/data/models.ts`.
3. Update the `checkedAt` field.
4. Update this document.
5. Run the cost-engine tests and full project verification.

**Source of truth for application calculations:** `src/data/models.ts`.