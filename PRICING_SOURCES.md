# PRICING_SOURCES.md

## TokenWise — Model Pricing Sources

**Last reviewed:** 2026-12-12  
**Currency:** USD  
**Pricing unit:** USD per 1 million tokens (MTok)  
**Catalog source:** `src/data/models.ts`

This document records the model prices configured in TokenWise and the official provider pages used to check them.

Prices are estimates for comparison, not provider invoices. Actual charges may vary by model version, context length, processing tier, region, modality, cache usage, and provider pricing changes.

## 1. OpenAI

Official source: https://developers.openai.com/api/docs/pricing

| Model | Tier | Input | Output | Cached input | Cache writes |
|---|---|---:|---:|---:|---|
| GPT-4o | Flagship | $2.50 | $10.00 | $1.25 | Not configured |
| GPT-6.2 Astra | Flagship | $8.00 | $40.00 | $0.40 | 30m: $10; 12h: $20 |
| GPT-6.2 Sol | Mid | $2.00 | $10.00 | $0.10 | 30m: $2.50; 12h: $5 |
| GPT-6 Luna | Small | $0.10 | $0.50 | $0.01 | 30m: $0.125; 12h: $0.25 |

**Batch:** The catalog configures a 50% discount for GPT-6.2 Astra, GPT-6.2 Sol, and GPT-6 Luna.

**Important notes:**
- GPT-4o is marked as legacy/deprecated in the catalog. Its configured price needs updating: the current OpenAI pricing page lists $4.25 input and $17 output per MTok, with $2.125 cached input.
- GPT-6.2 Astra and Sol have pricing that can vary by processing tier and context length. The catalog uses standard pricing.
- Batch/Flex pricing should be treated separately from standard pricing. Do not apply a batch discount to requests that are not eligible.

## 2. Anthropic

Official sources:
- https://claude.com/pricing
- https://platform.claude.com/docs/en/about-claude/pricing

| Model | Tier | Input | Output | Cached input | Cache write |
|---|---|---:|---:|---:|---|
| Claude Fable 5.2 | Flagship | $8.00 | $40.00 | $0.20 | 5m: $10; 1h: $16 |
| Claude Opus 5.5 | Flagship | $4.00 | $20.00 | $0.20 | 5m: $5; 1h: $8 |
| Claude Sonnet 5.5 | Mid | $2.00 | $10.00 | $0.10 | 5m: $2.50; 1h: $4 |
| Claude Haiku 5.5 | Small | $0.10* | $0.50* | Not configured | Not configured |

**Batch:** The catalog configures a 50% discount for all four models.

**Important notes:**
- Haiku 5.5 has prompt-length-dependent pricing. The values above apply to prompts up to 100K tokens. The official page lists higher rates for longer prompts.
- Haiku 5.5 also has published cache read and write prices. These are not currently represented in the catalog.
- Cache write duration matters: 5-minute and 1-hour writes have different prices.
- Batch pricing is an eligibility-dependent discount, not a universal reduction for every request.

\* Configured catalog values for prompts up to 100K tokens.

## 3. Google Gemini

Official source: https://ai.google.dev/gemini-api/docs/pricing

| Model | Tier | Input | Output | Cached input | Cache storage |
|---|---|---:|---:|---:|---:|
| Gemini 3.1 Flash-Lite | Small | $0.25 | $1.50 | $0.025 | $1 per MTok-hour |

**Batch:** The catalog configures a 50% discount.

**Important notes:**
- The listed standard prices apply to text, image, and video input. Audio has different rates.
- Cache storage is charged separately from cached input tokens.
- The official pricing page also lists different Batch prices. The cost engine should not treat the standard and Batch rates as interchangeable.

## 4. Mistral

Official source: https://docs.mistral.ai/inference/pricing

| Model | Tier | Input | Output | Cached input |
|---|---|---:|---:|---:|
| Mistral Large 4 | Flagship | $0.70 | $2.10 | $0.07 |
| Mistral Small 4 | Small | $0.15 | $0.60 | $0.015 |

**Batch:** No batch discount is configured in the catalog.

**Important notes:**
- Mistral Small 4 has a published cached-input price of $0.015 per MTok. The current catalog does not configure this value and should be updated.
- Prices are for the listed API model rates. Verify the exact model identifier and current availability before production use.

## 5. DeepSeek

Official source: https://api-docs.deepseek.com/quick_start/pricing/

| Model | Tier | Input (cache miss, peak) | Output (peak) | Cached input (peak) |
|---|---|---:|---:|---:|
| DeepSeek V4 Pro | Flagship | $1.32 | $3.96 | $0.044 |
| DeepSeek V4.1 Flash | Small | $0.30 | $1.20 | $0.006 |

**Batch:** No batch discount is configured in the catalog.

**Important notes:**
- The catalog uses peak pricing. DeepSeek also publishes lower off-peak rates.
- Peak and off-peak pricing depends on the provider's published schedule. The current cost engine uses one configured rate and does not dynamically determine the time-based rate.
- The Flash API model identifier is `deepseek-flash`; it is served by DeepSeek V4.1 Flash.
- The catalog's `deepseek-flash` model ID is consistent with the API model identifier.

## 6. Groq — Hosted Open-Weight Models

Official sources:
- https://console.groq.com/docs/models
- https://console.groq.com/docs/model/openai/gpt-oss-120b
- https://console.groq.com/docs/model/openai/gpt-oss-20b
- https://console.groq.com/docs/model/qwen/qwen3.8-27b

| Model | Tier | Input | Output |
|---|---|---:|---:|
| GPT-OSS 120B | Flagship | $0.33* | $0.71* |
| GPT-OSS 20B | Small | $0.075 | $0.30 |
| Qwen 3.8 27B | Mid | $0.80 | $4.00 |

**Batch:** No batch discount is configured in the catalog.

**Important notes:**
- These are GroqCloud hosted-inference prices, not self-hosting costs.
- The current Groq GPT-OSS 120B model page lists $0.15 input and $0.60 output per MTok. The catalog values of $0.33 and $0.71 need updating.
- GPT-OSS 20B and Qwen 3.8 27B match the listed Groq model-page prices.
- Groq pricing and model availability can change independently of the underlying open-weight model.

\* Existing catalog values; flagged for correction.

## 7. Pricing and Cost-Engine Assumptions

TokenWise uses the following conventions:

1. Input and output prices are stored separately in USD per million tokens.
2. Cached-input prices are stored separately from normal input prices.
3. Cache-write prices are duration-specific where the provider publishes them.
4. Gemini cache storage is represented separately as USD per million cached tokens per hour.
5. Batch discounts apply only when the selected model supports the relevant batch option and the workload is eligible.
6. Missing optional cache or batch prices are not treated as free provider services. They are treated as unavailable or unsupported for the relevant calculation.
7. Committed-capacity savings are modeled as a separate estimate, not as a provider-confirmed discount for every account.
8. Model recommendations are price-based estimates and do not establish equivalent quality, latency, or reliability.

## 8. Required Catalog Corrections

Before treating the catalog as fully verified, update or explicitly resolve these items:

| Priority | Model / field | Required action |
|---|---|---|
| High | GPT-4o input/output/cached input | Update to current listed prices or remove the legacy model from selectable options. |
| High | Groq GPT-OSS 120B input/output | Update to $0.15 / $0.60 per MTok. |
| Medium | Mistral Small 4 cached input | Add `cachedInputPrice: 0.015`. |
| Medium | Claude Haiku 5.5 | Add cache prices and account for prompt-length-dependent rates. |
| Medium | DeepSeek models | Make clear that the catalog uses peak pricing; off-peak pricing is not modeled. |
| Medium | Gemini 3.1 Flash-Lite | Ensure Batch calculations use the correct Batch rates rather than assuming the standard rate is simply discounted in every case. |

## 9. Verification Policy

- Recheck official provider pricing pages before changing catalog values.
- Record the date of verification in `checkedAt`.
- Keep source URLs next to every model entry.
- Do not use third-party pricing aggregators as the sole source for a model's price.
- Treat unverified prices as provisional estimates.
- Re-run cost-engine tests after changing any price or discount.
- Recheck the catalog whenever a provider announces a model release, deprecation, or pricing change.

**Verification date for this document:** 2026-12-12.
