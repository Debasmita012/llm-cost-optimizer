# RETRO.md

## 1. The hardest bug I hit, and how I found it

One of the most challenging issues I encountered was getting the production build to pass in GitHub Actions. The application built successfully on my local machine, but the CI workflow failed during the build stage. Initially, I suspected that the problem was related to the Next.js configuration or a dependency mismatch because the same code worked locally.

I checked the GitHub Actions logs and compared the CI environment with my local environment. The important difference was that the deployment environment had access to configuration values that were not automatically available to the GitHub Actions runner. In particular, the application needed Supabase environment variables during the build.

I had already configured repository secrets, but that alone was not sufficient. The workflow also needed to explicitly expose those secrets as environment variables to the relevant build step. I updated the workflow to reference GitHub Secrets rather than placing actual credentials in the YAML file.

After correcting the configuration, I reran the workflow and confirmed that the CI checks passed.

The main lesson was that local success does not guarantee a reproducible deployment. Environment variables, build-time configuration, and CI permissions need to be considered separately. I also learned to inspect the exact error logs before changing application code unnecessarily.

## 2. A decision I reversed during the week, and what changed my mind

One important change in my approach was how I presented model optimization recommendations. Initially, it was tempting to treat a lower-priced model in the same general category as a straightforward replacement for a more expensive model.

However, while working on the model catalog and recommendation documentation, I realized that token price alone does not establish model suitability. Different models perform differently across coding, classification, summarization, RAG, and agentic workloads.

I therefore moved toward presenting recommendations as potential cost-saving opportunities rather than guaranteed improvements. The results now need to be understood as estimates based on configured prices, workload assumptions, and provisional model-tier rules. Users are also informed that they should validate quality, latency, and reliability before replacing a production model.

This changed how I approached the documentation as well. Instead of claiming that one model was better than another without evidence, I documented the limitations of global quality tiers and identified where task-specific benchmark validation was still needed.

The decision was influenced by the need to make the product technically honest. A cost optimizer should help users make better decisions, not create the impression that a cheaper model will always produce equivalent results.

## 3. How my intake prompt evolved

The intake prompt needed to convert informal workload descriptions into structured data that the deterministic cost engine could process.

An important test case was:

"We run a support bot using GPT-4-class models, around 40k chats a month, with a long system prompt. We also run a nightly job that classifies 200k support tickets."

A basic extraction prompt could incorrectly treat this as one workload, assume exact token counts, or invent a specific model identifier from the phrase "GPT-4-class". It could also confuse the two different request volumes.

I refined the prompt to extract multiple workload lines, convert shorthand such as `40k` into `40000`, and use `null` when exact values were missing. I also added instructions to distinguish inferred fields from explicitly provided values and to avoid calculating costs or recommending models inside the LLM.

The output was then constrained using a structured response schema and validated with Zod before being passed to the application. The user can review extracted values before using them. If information is missing or extraction fails, the manual form remains available.

This separation was important: the LLM handles language understanding, while cost calculation and optimization remain deterministic code.

## 4. How I used AI coding tools

I used ChatGPT as a development assistant throughout the project. I used it to understand implementation requirements, review code, troubleshoot errors, prepare documentation, and work through issues involving Next.js, TypeScript, Supabase, GitHub Actions, and the cost engine.

It was particularly useful when I encountered unfamiliar errors or needed to understand why a build or test was failing. Rather than blindly copying suggested changes, I applied them incrementally and checked the results using linting, type checking, automated tests, and production builds.

One important limitation I encountered was that AI-generated technical information could sound convincing without being fully verified. Pricing information, model availability, API identifiers, and benchmark claims required particular caution. I therefore treated provider documentation as the source of truth rather than accepting generated pricing tables or model recommendations without checking them.

I also did not rely on AI to decide the final cost calculations. The cost engine uses explicit formulas and automated tests because financial calculations should be predictable and reproducible.

My main learning was that AI coding tools are most useful as assistants for reasoning and iteration, not as substitutes for testing, source verification, or engineering judgment.

## 5. Self-rating

| Area | Rating | Reason |
|---|---:|---|
| Discipline | 8/10 | I maintained focused development sessions, tracked progress, and worked through implementation and deployment issues systematically. |
| Code quality | 7/10 | I used TypeScript, separated major application responsibilities, and added automated tests, although some areas still need stronger validation and coverage. |
| Design sense | 8/10 | I focused on a consistent dark interface, readable results, responsive layouts, and a clear workload-to-report flow. |
| Problem-solving | 8/10 | I investigated build, environment, testing, and deployment problems instead of relying only on assumptions. |
| Product thinking | 8/10 | I considered the user's cost-optimization workflow, honest recommendations, lead generation, and the business purpose of the product. |

These ratings reflect my assessment of the current project rather than a claim that every requirement is complete.

The biggest area I would improve is validation against real workloads. The application has a functioning cost-analysis flow, but model recommendations need stronger task-specific evidence, and pricing data needs continued verification. I would also spend more time testing the complete user journey with people who regularly pay for LLM APIs.

Overall, the project helped me understand that building a useful product requires more than implementing features. It also requires testing assumptions, communicating limitations, and making technical decisions that users can trust.