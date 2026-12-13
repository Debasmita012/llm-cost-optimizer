
# TokenWise — System Architecture

## 1. Overview

TokenWise is an LLM cost optimization platform built using Next.js and TypeScript. It combines a client-side workload configuration interface, server-side AI intake, deterministic cost calculations, Supabase persistence, and shareable optimization reports.

The application separates AI-based workload extraction from cost calculations. Google Gemini is used to interpret natural-language descriptions and extract structured workload information, while pricing calculations and optimization recommendations are handled by deterministic TypeScript functions.

The architecture is designed to keep AI processing, financial calculations, private lead information, and public report data separate.

## 2. Technology Stack

| Component | Technology | Responsibility |
|---|---|---|
| Frontend | Next.js 16, React 19 | User interface and navigation |
| Language | TypeScript | Type safety and maintainability |
| Styling | Tailwind CSS | Responsive interface |
| AI Provider | Google Gemini API | Plain-English workload extraction |
| Validation | Zod | Validation of structured AI output and public report data |
| Backend | Next.js Route Handlers | Server-side API processing |
| Database | Supabase PostgreSQL | Leads, reports, and usage accounting |
| Email | Resend | Report-related email delivery |
| Cost Engine | TypeScript | Deterministic cost calculations |
| Testing | Vitest | Unit and schema validation tests |
| Code Quality | ESLint, TypeScript | Static analysis and type checking |
| CI/CD | GitHub Actions | Automated quality checks |
| Hosting | Vercel | Application deployment |

## 3. System Architecture Diagram

```mermaid
flowchart TD
    A[User] --> B[Next.js Frontend]

    B --> C[Manual Workload Input]
    B --> D[Plain-English AI Intake]

    D --> E[Next.js Intake API]
    E --> F[Input Validation]
    F --> G[Request and Budget Checks]
    G --> H[Google Gemini API]
    H --> I[Zod Schema Validation]
    I --> J[Structured Workload Data]

    C --> K[Workload Data]
    J --> K

    K --> L[Deterministic Cost Engine]

    L --> M[Model Optimization]
    L --> N[Caching Optimization]
    L --> O[Batch Optimization]
    L --> P[Routing Optimization]
    L --> Q[Committed Capacity]

    M --> R[Results Dashboard]
    N --> R
    O --> R
    P --> R
    Q --> R

    R --> S[Public Report API]
    S --> T[Strict Zod Validation]
    T --> U[Supabase Reports]
    U --> V[Public Shareable Report]

    R --> W[Lead Capture API]
    W --> X[Supabase Leads]
    W --> Y[Resend Email]

    G --> Z[Supabase Usage Accounting]
```

The architecture separates the natural-language processing layer from the deterministic calculation layer. Public report storage and private lead storage are also handled separately.

## 4. Data Flow: Plain-English Input to Final Report

### Step 1: Workload Input

Users can enter workloads manually or describe their AI usage in plain English.

Each workload can contain:

- Provider and current model.
- Requests per month.
- Average input tokens.
- Average output tokens.
- Task type.
- Quality requirement.
- Repeated prompt-prefix percentage.
- Batch-eligible request percentage.

Workload state is persisted in the browser so users can retain their configuration across reloads.

### Step 2: AI-Powered Workload Extraction

The plain-English description is sent to the server-side `/api/intake` endpoint.

The endpoint performs the following operations:

1. Validates the request body and description length.
2. Checks request limits and estimates token usage.
3. Reserves the estimated AI usage against the daily budget.
4. Sends the description to Google Gemini.
5. Requests structured JSON output.
6. Validates the response using `AIIntakeResponseSchema`.
7. Returns extracted workload fields and any clarification message.

Invalid responses are rejected rather than passed directly into cost calculations.

The user can review and edit extracted information before proceeding.

If AI intake is unavailable or the extraction is incomplete, users can use manual workload entry as a fallback.

### Step 3: Deterministic Cost Calculation

Validated workload data is passed to the cost engine.

The engine calculates:

- Current monthly API spending.
- Potential model downgrade savings.
- Prompt caching savings.
- Batch processing savings.
- Routing savings.
- Committed-capacity savings.

These calculations use configured model pricing and application assumptions.

No LLM is used to calculate the final costs. The same workload inputs and pricing assumptions should produce reproducible calculation results.

### Step 4: Optimization and Results

The optimization engine evaluates eligible model alternatives and cost-saving strategies.

The results interface presents:

- Current monthly spending.
- Estimated optimized monthly spending.
- Estimated annual savings.
- Workload-level cost breakdowns.
- Model alternatives.
- Optimization recommendations.
- Savings comparisons.

The current model optimizer uses internal quality-tier classifications and configured pricing to identify potentially lower-cost alternatives.

It does not independently benchmark model quality or guarantee task-specific quality equivalence. Users should validate alternative models against their own prompts, evaluation datasets, latency requirements, and reliability expectations before switching production workloads.

### Step 5: Public Report Generation

The results can be saved through the `/api/reports` endpoint.

The endpoint performs the following operations:

1. Checks the request body size.
2. Parses the incoming JSON.
3. Validates the report data using the strict `publicReportSchema`.
4. Rejects unexpected fields and invalid values.
5. Applies IP-based rate limiting.
6. Generates a unique report identifier.
7. Stores the validated public report data in Supabase.

The public report page retrieves the saved report using its unique identifier.

Private lead information is submitted separately through the lead capture endpoint and is not included in the public report payload.

### Step 6: Lead Capture and Email Delivery

After viewing the results, users can submit their email and optional company information.

The `/api/leads` endpoint:

1. Validates the incoming lead information.
2. Applies request and rate-limit checks.
3. Uses IP hashing for rate-limit accounting.
4. Stores lead information in Supabase.
5. Uses Resend to send a report-related email.

Private lead records are stored separately from public reports.

## 5. Cost and Latency Controls

TokenWise uses several controls to reduce unnecessary AI usage and prevent abuse.

### 5.1 Input Restrictions

- Maximum description length is limited.
- Request body size is checked.
- Invalid or malformed requests are rejected.
- Structured output is validated before use.

### 5.2 AI Usage Accounting

The AI intake endpoint uses Supabase-backed usage accounting.

The implementation tracks:

- Daily request counts.
- IP-based usage.
- Estimated reserved spending.
- Recorded actual spending.

The configured daily AI budget is $5.

Requests are checked against the remaining budget before generation. An estimated amount is reserved before the Gemini request, and recorded usage is reconciled afterward when usage information is available.

If actual usage cannot be determined, the reservation is retained rather than automatically assuming that the request cost was zero.

**Important limitation:** This is application-level budget accounting based on estimated reservations and recorded usage. It is not an absolute provider-enforced guarantee that actual charges can never exceed $5.

### 5.3 Rate Limiting

The application uses persistent rate-limit accounting to restrict repeated requests.

IP addresses are hashed using HMAC with a dedicated server-side secret rather than storing raw IP addresses as rate-limit identifiers.

Supabase-backed accounting is used for request limits across application instances.

### 5.4 Deterministic Calculations

Only natural-language workload extraction requires an LLM.

Cost calculations and optimization recommendations run locally in TypeScript. This avoids unnecessary model calls, reduces latency, and makes financial calculations easier to test.

### 5.5 Request Size and Validation Controls

The report creation endpoint enforces request-size restrictions and validates submitted report data against a strict Zod schema.

This ensures that only explicitly approved public report fields are accepted and stored.

## 6. Security Considerations

TokenWise applies security controls across its frontend, API routes, and database operations.

### API Security

- Gemini API calls are performed server-side.
- Request bodies are size-limited.
- Input fields are validated before processing.
- AI-generated output is validated before use.
- Public report creation uses strict schema validation.

### Secret Management

- Environment variables are used for sensitive credentials.
- Supabase service-role credentials remain server-side.
- Gemini and Resend API keys are not exposed to client-side code.
- IP hashing uses a dedicated server-side secret.

### Data Privacy

- Public report data and private lead information are stored separately.
- Private lead information is excluded from public report payloads.
- Public reports contain only explicitly approved report fields.
- Supabase access is performed through the configured server-side database client.

### Abuse Protection

- IP-based request limits.
- Persistent usage accounting.
- Daily AI budget reservations.
- Input-length restrictions.
- Request-size validation.
- Strict public report validation.

## 7. Scaling to 10,000 Reports Per Day

The current implementation is suitable for an internship project and initial usage. Supporting 10,000 reports per day would require additional infrastructure and performance testing.

The following improvements represent a proposed scaling architecture, not functionality currently claimed as implemented.

### 7.1 Background Processing

Move expensive report-generation and email tasks into a background queue so API requests return quickly.

Workers can process report creation, email delivery, and other asynchronous tasks independently.

### 7.2 Distributed Rate Limiting

Use Redis or an equivalent shared store for high-volume rate limiting.

A distributed rate limiter would allow consistent request limits across multiple application instances.

### 7.3 Database Optimization

- Add appropriate indexes.
- Use connection pooling.
- Optimize frequently executed queries.
- Monitor database connections and query latency.
- Review report retention and cleanup policies.

### 7.4 Caching

Cache reusable pricing metadata and model information to reduce repeated database reads and unnecessary processing.

### 7.5 Observability

Introduce:

- Structured application logs.
- Error tracking.
- API latency monitoring.
- Database performance monitoring.
- AI usage dashboards.
- Cost and budget alerts.

### 7.6 Horizontal Scaling

Use scalable serverless or containerized workers for background processing and report-related operations.

### 7.7 Idempotency

Introduce idempotency keys to prevent duplicate report creation and duplicate email delivery when requests are retried.

### 7.8 Stronger Budget Enforcement

Use provider-side quota controls where available, alongside conservative usage reservations and reconciliation of actual usage.

This would provide stronger controls over unexpected AI spending.

## 8. Design Principles

The architecture follows four main principles.

### 8.1 Deterministic Financial Calculations

Cost estimates should be reproducible and testable. Financial calculations are handled by application code rather than generated by an LLM.

### 8.2 AI Only Where Useful

An LLM is used for natural-language workload extraction, where language understanding is useful. It is not used for arithmetic or final cost calculations.

### 8.3 Validation at Boundaries

User input, AI-generated output, and public report data are validated before further processing.

### 8.4 Privacy by Design

Credentials and private lead information are kept away from public report pages and client-side code.

## 9. Current Limitations

The current implementation has several limitations:

- Model pricing is maintained manually rather than fetched dynamically.
- Model quality tiers are internal classifications.
- Task-specific model quality equivalence is not established through independent benchmarks.
- Some provider-specific pricing dimensions are not represented in the catalog.
- The application estimates costs from user-provided workload assumptions rather than actual provider billing records.
- The proposed high-volume scaling architecture has not yet been implemented or load-tested.

These limitations are documented so users can understand the assumptions behind the estimates and recommendations.

---

## Conclusion

TokenWise combines AI-assisted workload extraction with deterministic cost optimization logic.

Its modular architecture separates the frontend, API routes, AI intake, cost engine, optimization engine, and persistence layer. This makes the application easier to test, maintain, and extend.

By keeping financial calculations deterministic, validating data at API boundaries, and separating public reports from private lead information, TokenWise provides a structured foundation for workload-based LLM cost analysis and optimization.
