
# TokenWise — LLM Cost Optimizer

TokenWise is an LLM cost optimization tool that helps engineering teams understand their AI API spending and identify opportunities to reduce costs through model selection, prompt caching, batch processing, request routing, and committed-capacity discounts. It is designed for developers, AI engineers, and technical teams building applications powered by large language models.

**Live Demo:** https://llm-cost-optimizer-ronx.vercel.app

**GitHub Repository:** https://github.com/Debasmita012/llm-cost-optimizer

---

## Screenshots

Add at least three screenshots of the deployed application.

| Screenshot | Description |
|---|---|
| `screenshots/homepage.png` | TokenWise landing page |
| `screenshots/workload-input.png` | Workload configuration and AI intake |
| `screenshots/results.png` | Cost analysis and optimization recommendations |

*Replace these paths with the actual screenshot files before submission.*

## Demo Video

**Demo:** [Add your public demo video link here]

The video should demonstrate workload input, AI-assisted extraction, cost analysis, optimization recommendations, and report sharing.

---

## Features

- **Multi-provider workload input:** Configure workloads across OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq.
- **AI-powered intake:** Convert plain-English workload descriptions into structured workload data using Gemini.
- **Schema validation:** Validate AI-generated output using Zod before displaying it for review.
- **Cost calculation:** Estimate monthly API spending using configured model pricing.
- **Optimization recommendations:** Evaluate model downgrades, prompt caching, batch processing, request routing, and committed-capacity discounts.
- **Cost comparison:** Compare current and optimized spending with estimated annual savings.
- **Persistent workload input:** Preserve workload data across browser reloads.
- **Shareable reports:** Generate unique public report URLs.
- **Lead capture:** Store user details using Supabase and send report emails through Resend.
- **Abuse protection:** Apply request limits, input-size validation, and daily AI usage budget accounting.

> Cost estimates and optimization recommendations depend on the configured pricing data and assumptions. They should be validated against actual provider usage and model quality before production decisions.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16, React, TypeScript |
| Styling | Tailwind CSS |
| AI intake | Google Gemini API |
| Validation | Zod |
| Backend | Next.js Route Handlers |
| Database | Supabase |
| Email | Resend |
| Testing | Vitest |
| Code quality | ESLint, TypeScript |
| Deployment | Vercel |
| CI/CD | GitHub Actions |

---

## Getting Started

### Prerequisites

- Node.js 22 or compatible supported version
- npm
- Git
- Supabase project
- Google Gemini API key
- Resend account for transactional email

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

Use your own credentials. Never commit `.env.local` or expose the Supabase service role key in client-side code.

### 4. Run the development server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

### 5. Run tests

```bash
npm test
```

### 6. Run linting

```bash
npm run lint
```

### 7. Run the production build

```bash
npm run build
```

---

## Deployment

TokenWise is deployed on Vercel.

1. Import the GitHub repository into Vercel.
2. Configure the required environment variables in project settings.
3. Deploy the application.
4. Verify the production URL and API functionality.

**Production URL:** https://llm-cost-optimizer-ronx.vercel.app

---

## Testing

The project uses Vitest for automated testing.

Current test coverage includes:

- Cost calculation and optimization logic.
- Model recommendation and quality-tier selection.
- AI response schema validation.

Run all automated tests:

```bash
npm test
```

Latest local verification: **40 tests passed** across three test files.

---

## Engineering Decisions

### 1. Next.js with TypeScript

Next.js provides frontend rendering and server-side API routes within one application. TypeScript improves maintainability and helps catch type errors during development.

### 2. Deterministic cost calculations

An LLM is used only for extracting workload information. Cost calculations and optimization recommendations use deterministic application code to make results more predictable and testable.

### 3. Schema validation with Zod

AI-generated JSON is not trusted directly. Zod validates the response structure before the extracted workload information is presented to the user.

### 4. Supabase for persistent storage

Supabase provides PostgreSQL-backed storage for leads, public reports, and usage accounting without requiring a separately managed database server.

### 5. Server-side AI requests and budget accounting

Gemini requests are handled through server-side API routes. Input limits, rate limits, and usage accounting help control abuse and unexpected API spending.

---

## Project Structure

```text
llm-cost-optimizer/
├── .github/
│   └── workflows/
│       └── main.yml
├── public/
├── src/
│   ├── app/
│   │   ├── api/
│   │   ├── analyze/
│   │   ├── report/
│   │   └── results/
│   ├── data/
│   ├── lib/
│   └── types/
├── .env.local
├── package.json
├── README.md
└── ...
```

---

## Continuous Integration

GitHub Actions runs the following checks on pushes to the `main` branch:

- ESLint
- TypeScript type checking
- Automated tests
- Production build

Latest successful workflow: **TokenWise CI**

---

## License

This project was developed as part of a web development internship take-home assignment.
## Application Screenshots

These screenshots demonstrate the TokenWise application, including AI-powered workload intake, workload configuration, cost analysis, model recommendations, optimization scenarios, public report generation, and email delivery.

![Screenshot 1](public/screenshots/Screenshot%202026-12-12%20214519.png)

![Screenshot 2](public/screenshots/Screenshot%202026-12-12%20214540.png)

![Screenshot 3](public/screenshots/Screenshot%202026-12-12%20214602.png)

![Screenshot 4](public/screenshots/Screenshot%202026-12-12%20214911.png)

![Screenshot 5](public/screenshots/Screenshot%202026-12-12%20214930.png)

![Screenshot 6](public/screenshots/Screenshot%202026-12-12%20214944.png)

![Screenshot 7](public/screenshots/Screenshot%202026-12-12%20215001.png)

![Screenshot 8](public/screenshots/Screenshot%202026-12-12%20215021.png)

![Screenshot 9](public/screenshots/Screenshot%202026-12-12%20215044.png)

![Screenshot 10](public/screenshots/Screenshot%202026-12-12%20215057.png)

![Screenshot 11](public/screenshots/Screenshot%202026-12-12%20215111.png)

![Screenshot 12](public/screenshots/Screenshot%202026-12-12%20215135.png)

![Screenshot 13](public/screenshots/Screenshot%202026-12-12%20215151.png)

![Screenshot 14](public/screenshots/Screenshot%202026-12-12%20215208.png)

![Screenshot 15](public/screenshots/Screenshot%202026-12-12%20215242.png)

![Screenshot 16](public/screenshots/Screenshot%202026-12-12%20215311.png)

![Screenshot 17](public/screenshots/Screenshot%202026-12-12%20215327.png)

![Screenshot 18](public/screenshots/Screenshot%202026-12-12%20215341.png)

![Screenshot 19](public/screenshots/Screenshot%202026-12-12%20215421.png)