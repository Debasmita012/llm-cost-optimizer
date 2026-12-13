# TokenWise — LLM Cost Optimizer

TokenWise is an LLM cost optimization platform that helps developers and engineering teams estimate their AI API spending and identify opportunities to reduce costs. It analyzes workloads across multiple LLM providers and evaluates optimization strategies such as model selection, prompt caching, batch processing, request routing, and committed-capacity discounts.

Built with Next.js, TypeScript, Gemini, and Supabase, TokenWise combines AI-powered workload extraction with deterministic cost calculations to provide transparent cost comparisons and optimization recommendations.

**Live Demo:** https://llm-cost-optimizer-ronx.vercel.app

**GitHub Repository:** https://github.com/Debasmita012/llm-cost-optimizer

**Demo Video:** [Add your public demo video URL here]

---

## Features

### 1. Multi-Provider Workload Configuration
- Configure workloads across OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq.
- Define workload types, model selections, request volumes, and token usage.
- Support multiple workloads in a single cost analysis.

### 2. AI-Powered Workload Intake
- Describe AI application usage in plain English.
- Use Google Gemini to extract structured workload information.
- Convert shorthand request volumes into numeric values.
- Validate AI-generated responses using Zod.
- Review extracted information before proceeding.
- Retain manual workload entry as a fallback.

### 3. Deterministic Cost Engine
- Estimate monthly input and output token costs.
- Use a manually maintained model pricing catalog.
- Calculate costs using configured provider prices.
- Keep financial calculations separate from LLM-generated output.

### 4. Cost Optimization

Evaluate potential savings through:
- Model downgrade recommendations.
- Prompt caching.
- Batch processing.
- Request routing.
- Committed-capacity discounts.

### 5. Cost Comparison and Results
- Compare estimated current and optimized monthly spending.
- Calculate estimated monthly and annual savings.
- Display workload-level cost breakdowns.
- Present model alternatives and optimization scenarios.

### 6. Public Shareable Reports
- Generate unique report URLs.
- Validate public report data using a strict Zod schema.
- Exclude private lead information from public report storage.
- Allow public reports to be viewed without requiring login.

### 7. Lead Capture and Email
- Collect lead information through the application.
- Store lead data using Supabase.
- Send report-related emails through Resend.

### 8. Security and Abuse Protection
- Server-side Gemini API requests.
- Environment-based secret management.
- Request-size validation.
- IP-based request limiting using HMAC hashing.
- Daily AI usage-budget accounting.
- Public report schema validation.
- Supabase-backed persistence.

> TokenWise provides estimates based on configured pricing and workload assumptions. It does not connect directly to provider billing accounts or guarantee equivalent model quality or actual production savings.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16, React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS |
| AI Integration | Google Gemini API |
| AI Output Validation | Zod |
| Backend | Next.js Route Handlers |
| Database | Supabase PostgreSQL |
| Email Service | Resend |
| Cost Calculation | Custom deterministic TypeScript engine |
| Testing | Vitest |
| Code Quality | ESLint, TypeScript |
| Deployment | Vercel |
| Continuous Integration | GitHub Actions |

---

## System Architecture

```text
                   USER
                    |
                    v
             NEXT.JS FRONTEND
                    |
          +---------+----------+
          |                    |
          v                    v
    MANUAL INPUT          AI INTAKE
                               |
                               v
                         GEMINI API
                               |
                               v
                         ZOD VALIDATION
                               |
          +-------------------+
          |
          v
     WORKLOAD DATA
          |
          v
   DETERMINISTIC COST ENGINE
          |
          v
   MODEL OPTIMIZATION ENGINE
          |
          v
    RESULTS & COMPARISON
          |
       +--+----------------+
       |                   |
       v                   v
  PUBLIC REPORT         LEAD CAPTURE
       |                   |
       v                   v
    SUPABASE              RESEND
```

The AI layer extracts structured workload information. The cost engine and optimization logic use deterministic application code so that identical inputs and pricing assumptions produce reproducible estimates.

---

## Getting Started

### Prerequisites

- Node.js compatible with the project's Next.js requirements.
- npm.
- Git.
- A Supabase project.
- A Google Gemini API key.
- A Resend account for transactional email.

### 1. Clone the repository

```bash
git clone https://github.com/Debasmita012/llm-cost-optimizer.git
cd llm-cost-optimizer
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root.

```env
GEMINI_API_KEY=your_gemini_api_key

NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key

SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

RESEND_API_KEY=your_resend_api_key
EMAIL_FROM=TokenWise <onboarding@resend.dev>

NEXT_PUBLIC_APP_URL=http://localhost:3000

IP_HASH_SECRET=your_random_secret
```

Use your own credentials.

**Security notes:**
- Never commit `.env.local`.
- Never expose the Supabase service-role key in client-side code.
- Keep Gemini and Resend API keys on the server.
- Use a strong, independent secret for `IP_HASH_SECRET`.
- Configure the required environment variables in Vercel.

### 4. Run the development server

```bash
npm run dev
```

Open http://localhost:3000.

### 5. Run automated tests

```bash
npm test
```

### 6. Run linting

```bash
npm run lint
```

### 7. Run TypeScript checks

```bash
npx tsc --noEmit
```

### 8. Run the production build

```bash
npm run build
```

---

## Testing

TokenWise uses Vitest for automated testing.

The current automated test suite contains **40 passing tests across three test files**.

| Test File | Tests | Coverage |
|---|---:|---|
| `cost-engine.test.ts` | 17 | Cost calculations and optimization scenarios |
| `model-optimizer.test.ts` | 16 | Model recommendation and tier selection |
| `ai-intake-schema.test.ts` | 7 | AI response schema validation |
| **Total** | **40** | |

Run all tests:

```bash
npm test
```

Additional verification:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

The project also uses GitHub Actions for continuous integration.

---

## Engineering Decisions

### 1. Next.js with TypeScript

Next.js provides frontend rendering and server-side API routes within a single application. TypeScript improves maintainability and helps catch errors during development.

### 2. Deterministic Cost Calculations

An LLM is not used to calculate financial estimates. Instead, workload data is passed to a deterministic cost engine that applies configured pricing formulas.

This makes results reproducible, testable, and easier to debug.

### 3. Zod for Schema Validation

AI-generated JSON is treated as untrusted input. Zod validates the extracted workload structure before the information is used by the application.

Public report creation also uses strict schema validation to restrict the data accepted for storage.

### 4. Supabase for Persistence

Supabase provides PostgreSQL-backed storage for leads, public reports, and usage accounting without requiring a separately managed database server.

### 5. Server-Side AI Requests and Usage Accounting

Gemini requests are handled through server-side API routes. Request-size limits, IP-based rate limiting, and daily usage accounting help reduce abuse and control unexpected AI spending.

---

## Pricing and Model Selection

TokenWise maintains a manually configured model catalog in:

`src/data/models.ts`

The catalog includes model pricing for:
- OpenAI
- Anthropic
- Google Gemini
- Mistral
- DeepSeek
- Groq

Model tiers are internal classifications used for cost comparison. They are not provider-certified rankings or guarantees of equivalent quality.

Pricing sources, assumptions, and model-tier methodology are documented in:
- `PRICING_SOURCES.md`
- `MODEL_TIERS.md`

Prices are not dynamically fetched from provider APIs. They should be checked against official provider documentation before making production decisions.

---

## Deployment

TokenWise is deployed on Vercel.

**Production URL:**

https://llm-cost-optimizer-ronx.vercel.app

Deployment process:

1. Import the GitHub repository into Vercel.
2. Configure the required environment variables.
3. Deploy the application.
4. Verify the production URL.
5. Test workload input, cost analysis, public reports, and lead capture.

---

## Continuous Integration

GitHub Actions is used to automate project verification.

The intended CI checks include:
- ESLint.
- TypeScript type checking.
- Automated tests.
- Production build.

Workflow configuration:

`.github/workflows/ci.yml`

Check the latest GitHub Actions run for the final verification status.

---

## Project Structure

```text
llm-cost-optimizer/
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── public/
│   └── screenshots/
│
├── src/
│   ├── app/
│   │   ├── api/
│   │   ├── analyze/
│   │   ├── report/
│   │   └── results/
│   │
│   ├── data/
│   │   └── models.ts
│   │
│   ├── lib/
│   │   ├── cost-engine.ts
│   │   ├── model-optimizer.ts
│   │   └── ...
│   │
│   └── types/
│
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
├── ARCHITECTURE.md
├── BUILD_LOG.md
├── RETRO.md
├── TESTS.md
├── PRICING_SOURCES.md
├── MODEL_TIERS.md
├── PROMPTS.md
├── GTM.md
├── UNIT_ECONOMICS.md
├── CUSTOMER_CONVERSATIONS.md
├── LANDING_COPY.md
└── METRICS.md
```

---

## Assignment Context

TokenWise was developed as part of a web development internship take-home assignment.

The project focuses on workload-based LLM cost estimation, deterministic optimization scenarios, AI-assisted workload extraction, shareable public reports, lead capture, and basic abuse protection.

The current implementation has limitations, including manually maintained pricing, incomplete model-tier coverage, and the absence of benchmark-based quality equivalence validation.

---

# Application Screenshots

The following screenshots show the TokenWise application interface and its main workflows.

![TokenWise Screenshot 1](public/screenshots/Screenshot%202026-12-12%20214519.png)

![TokenWise Screenshot 2](public/screenshots/Screenshot%202026-12-12%20214540.png)

![TokenWise Screenshot 3](public/screenshots/Screenshot%202026-12-12%20214602.png)

![TokenWise Screenshot 4](public/screenshots/Screenshot%202026-12-12%20214911.png)

![TokenWise Screenshot 5](public/screenshots/Screenshot%202026-12-12%20214930.png)

![TokenWise Screenshot 6](public/screenshots/Screenshot%202026-12-12%20214944.png)

![TokenWise Screenshot 7](public/screenshots/Screenshot%202026-12-12%20215001.png)

![TokenWise Screenshot 8](public/screenshots/Screenshot%202026-12-12%20215021.png)

![TokenWise Screenshot 9](public/screenshots/Screenshot%202026-12-12%20215044.png)

![TokenWise Screenshot 10](public/screenshots/Screenshot%202026-12-12%20215057.png)

![TokenWise Screenshot 11](public/screenshots/Screenshot%202026-12-12%20215111.png)

![TokenWise Screenshot 12](public/screenshots/Screenshot%202026-12-12%20215135.png)

![TokenWise Screenshot 13](public/screenshots/Screenshot%202026-12-12%20215151.png)

![TokenWise Screenshot 14](public/screenshots/Screenshot%202026-12-12%20215208.png)

![TokenWise Screenshot 15](public/screenshots/Screenshot%202026-12-12%20215242.png)

![TokenWise Screenshot 16](public/screenshots/Screenshot%202026-12-12%20215311.png)

![TokenWise Screenshot 17](public/screenshots/Screenshot%202026-12-12%20215327.png)

![TokenWise Screenshot 18](public/screenshots/Screenshot%202026-12-12%20215341.png)

![TokenWise Screenshot 19](public/screenshots/Screenshot%202026-12-12%20215421.png)