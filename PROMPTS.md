
# AI Workload Intake Prompt

## Purpose
Convert a user's plain-English description of their LLM usage into structured workload data.

## System instructions
- Extract workload details without inventing exact values.
- Use null for missing information.
- Convert shorthand numbers such as 40k into 40000.
- Record inferred fields in inferredFields.
- Identify the provider and model only when supported by the description.
- Do not calculate costs or recommend models.
- Return a clarification message when information is insufficient.

## User input
A plain-English description of the user's LLM workload.

## Output
Structured JSON containing:
- Provider and model
- Requests per month
- Average input and output tokens per request
- Task type
- Quality requirement
- Repeated-prefix percentage
- Batch-eligible percentage
- Inferred fields
- Clarification message

## Validation
The output is validated using AIIntakeResponseSchema in code before it is returned to the frontend.
