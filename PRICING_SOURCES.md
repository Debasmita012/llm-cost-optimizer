
# Pricing Sources

Last checked: 11 December 2026  
Currency: USD  
Standard pricing unit: USD per 1 million text tokens.

## Official provider sources

| Provider | Official source |
|---|---|
| OpenAI | https://developers.openai.com/api/docs/pricing |
| Anthropic | https://platform.claude.com/docs/en/about-claude/pricing |
| Google Gemini | https://ai.google.dev/gemini-api/docs/pricing |
| Mistral | https://docs.mistral.ai/inference/pricing |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing/ |
| Groq | https://console.groq.com/docs/models |

## Pricing rules

- OpenAI GPT-6.2 Astra and Sol use standard flagship prices.
- GPT-6 Luna uses its model-specific standard price.
- Anthropic cache writes have separate 5-minute and 1-hour prices.
- Anthropic Batch API provides a 50% input/output discount for supported models.
- Gemini 3.1 Flash-Lite has a 50% Batch discount and a separate cache storage charge.
- Mistral cached-input pricing is included only where published.
- DeepSeek uses peak prices to avoid understating costs. Off-peak rates are lower.
- Groq prices are for GroqCloud hosted inference, not self-hosted open-weight deployment.
- No batch discount is assumed for Mistral, DeepSeek or Groq in this catalogue.

## Exclusions and limitations

- Taxes and regional surcharges.
- Provider-specific account agreements and negotiated rates.
- Tool-call, grounding, search, image, audio and video charges.
- Prompt lengths that trigger higher pricing bands.
- Cache-write charges in the current baseline calculator.
- Cache storage charges in the current baseline calculator.
- Quality equivalence between different models.

The application uses these prices for an estimated text-token baseline.
The prices do not constitute a provider invoice or a guarantee of
availability in every account or region.
