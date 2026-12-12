# TokenWise — System Architecture

## 1. Overview

TokenWise is built using Next.js with TypeScript. It combines a client-side workload configuration interface, server-side AI intake, deterministic cost calculations, Supabase persistence, and shareable optimization reports.

The application separates AI-based workload extraction from cost calculations. Gemini is used to interpret natural-language descriptions, while all pricing calculations and optimization recommendations are handled by deterministic TypeScript functions.

## 2. Technology Stack

| Component | Technology | Responsibility |
|---|---|---|
| Frontend | Next.js, React | User interface and navigation |
| Language | TypeScript | Type safety and maintainability |
| Styling | Tailwind CSS | Responsive interface |
| AI provider | Google Gemini | Plain-English workload extraction |
| Validation | Zod | Validation of structured AI output |
| Backend | Next.js Route Handlers | Server-side API processing |
| Database | Supabase PostgreSQL | Leads, reports, and usage accounting |
| Email | Resend | Report delivery |
| Testing | Vitest | Unit and schema validation tests |
| CI/CD | GitHub Actions | Automated quality checks |
| Hosting | Vercel | Application deployment |

## 3. System Architecture Diagram

```mermaid
flowchart TD
    A[User] --> B[Next.js Frontend]

    B --> C[Workload Input]
    B --> D[Plain-English AI Intake]

    D --> E[Next.js Intake API]
    E --> F[Input Validation]
    F --> G[Usage Budget Reservation]
    G --> H[Google Gemini API]
    H --> I[Zod Schema Validation]
    I --> B

    C --> J[Workload Data]
    I --> J

    J --> K[Deterministic Cost Engine]
    K --> L[Model Optimization]
    K --> M[Caching Optimization]
    K --> N[Batch Optimization]
    K --> O[Routing Optimization]
    K --> P[Committed Capacity]

    L --> Q[Results Dashboard]
    M --> Q
    N --> Q
    O --> Q
    P --> Q

    Q --> R[Report API]
    R --> S[Supabase Reports]

    Q --> T[Lead Capture API]
    T --> U[Supabase Leads]
    T --> V[Resend Email]

    S --> W[Public Shareable Report]
```

## 4. Data Flow: Plain-English Input to Final Report

### Step 1: Workload input

Users can enter workloads manually or describe their AI usage in plain English.

Each workload can contain:

- Provider and current model
- Requests per month
- Average input tokens
- Average output tokens
- Task type
- Quality requirement
- Repeated prompt-prefix percentage
- Batch-eligible request percentage

Workload state is persisted in the browser so users can retain their configuration across reloads.

### Step 2: AI-powered extraction

The plain-English description is sent to the server-side `/api/intake` endpoint.

The endpoint:

1. Validates the request body and description length.
2. Applies request and usage-budget checks.
3. Sends the description to Google Gemini.
4. Requests structured JSON output.
5. Validates the response using `AIIntakeResponseSchema`.
6. Returns the extracted workload fields and clarification message.

Invalid responses are rejected rather than passed directly into cost calculations. The user can review and edit extracted information before proceeding.

If AI intake is unavailable, users can use manual workload entry.

### Step 3: Deterministic cost calculation

The validated workload data is passed to the cost engine.

The engine calculates:

- Current monthly API spending
- Potential model downgrade savings
- Prompt caching savings
- Batch processing savings
- Routing savings
- Committed-capacity savings

These calculations use configured model pricing and application assumptions. No LLM is used to calculate the final costs.

### Step 4: Optimization and results

The optimization engine evaluates eligible model alternatives and cost-saving strategies.

The results interface presents:

- Current monthly spending
- Estimated optimized monthly spending
- Estimated annual savings
- Workload-level cost breakdown
- Model alternatives
- Optimization recommendations
- Savings comparisons

Recommendations are estimates and depend on the configured pricing and quality assumptions.

### Step 5: Report generation

The results can be saved through the `/api/reports` endpoint.

A unique report identifier is generated, and the report data is stored in Supabase. The public report page uses this identifier to retrieve and display the saved report.

Private lead information is excluded from the public report payload.

### Step 6: Lead capture and email delivery

After viewing the results, users can submit their email and optional company information.

The `/api/leads` endpoint validates the request, applies rate limits, stores the lead in Supabase, and uses Resend to send a report link.

## 5. Cost and Latency Controls

TokenWise uses several controls to reduce unnecessary AI usage and prevent abuse.

### Input restrictions

- Maximum description length is limited.
- Request body size is checked.
- Invalid or malformed requests are rejected.

### Usage accounting

The AI intake endpoint uses Supabase-backed usage accounting.

The implementation tracks daily request counts, IP-based usage, reserved estimated spending, and actual recorded spending.

The configured daily budget is $5. Requests are reserved against the remaining budget before generation, and actual usage is recorded after generation.

**Important limitation:** The reservation is based on estimated token usage. It is not a provider-enforced spending ceiling, so the implementation should not be described as an absolute guarantee that actual provider charges can never exceed $5.

### Rate limiting

The application uses persistent rate-limit accounting to restrict repeated requests from the same IP address.

### Deterministic calculations

Only natural-language extraction requires an LLM. Cost calculations and optimization recommendations run locally in TypeScript, avoiding unnecessary model calls and associated latency.

## 6. Security Considerations

- Gemini API calls are performed server-side.
- Supabase service-role credentials remain server-side.
- Environment variables are used for sensitive credentials.
- AI responses are validated before use.
- Request size and input length are restricted.
- Public reports exclude private lead information.
- API endpoints apply rate limiting and usage accounting.

## 7. Scaling to 10,000 Reports Per Day

The current implementation is suitable for an internship project and initial usage. Supporting 10,000 reports per day would require additional infrastructure.

### Proposed improvements

1. **Background processing:** Move expensive report-generation and email tasks into a queue so API requests return quickly.
2. **Distributed rate limiting:** Use Redis or an equivalent shared store for high-volume request limits.
3. **Database optimization:** Add appropriate indexes, connection pooling, and query optimization for Supabase PostgreSQL.
4. **Caching:** Cache reusable pricing metadata and model information to reduce repeated reads.
5. **Observability:** Introduce structured logging, error tracking, latency monitoring, and usage dashboards.
6. **Horizontal scaling:** Use scalable serverless or containerized workers for report processing.
7. **Idempotency:** Add idempotency keys to prevent duplicate report creation and duplicate email delivery.
8. **Budget enforcement:** Use provider-side quota controls where available, alongside conservative reservations and reconciliation of actual usage.

## 8. Design Principles

The architecture follows four principles:

- **Deterministic financial calculations:** Cost estimates should be reproducible and testable.
- **AI only where useful:** Use an LLM for natural-language extraction, not arithmetic.
- **Validation at boundaries:** Validate user input and AI output before processing.
- **Privacy by design:** Keep credentials and private lead information away from public report pages and client-side code.

---

## Conclusion

TokenWise combines AI-assisted workload extraction with deterministic optimization logic. Its modular structure separates the frontend, API routes, cost engine, optimization engine, and persistence layer, making the application easier to test, maintain, and extend.