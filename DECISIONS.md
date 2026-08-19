# Decisions

### 1. Why this ingestion strategy over the obvious alternative

**The obvious alternative:** Use a headless browser (Puppeteer or Playwright) to render pages and scrape the DOM.

**Why we rejected it:**
- **Detection target:** Headless browsers are the primary target for bot protection systems; sites actively fingerprint them.
- **Performance:** They are 10-50x slower than direct API calls because they must render the full page, load JS, and wait for dynamic content.
- **Resource heavy:** Each instance consumes 200-500MB of RAM, making it unviable for free-tier or lightweight hosting.
- **Brittle pipeline:** Any minor DOM change (a renamed CSS class or restructured div) breaks selectors and stops ingestion.

**Our approach:** Direct API calls to public endpoints combined with anti-detection patterns.

**Why it's better:**
- APIs return cleanly structured JSON data, eliminating the need to parse fragile HTML.
- It is significantly faster and uses a fraction of the system resources.
- The anti-detection layer (header rotation, gaussian jitter, rate limiting) makes our backend requests mimic legitimate API consumers.
- If an API response changes, schema validation catches the drift immediately, whereas DOM scraping might silently ingest garbage data.

### 2. One trade-off under the time limit

**Trade-off:** Using an in-memory data store instead of a persistent database.

- **Upside:** Zero external dependencies, instant application startup, simpler deployment, and no database connection strings or migrations to manage.
- **Downside:** All ingested data is lost upon server restart, and the application is strictly limited to a single-instance deployment (no horizontal scaling).
- **With a real week:** We would integrate a PostgreSQL database (e.g., using Neon's free tier). We would implement robust upsert logic for job deduplication, add historical ingestion analytics, and build proper job expiry and staleness detection to keep the board fresh.

### 3. AI tool usage

- AI was used to generate boilerplate code, including Next.js App Router scaffolding, TypeScript type definitions, and repetitive adapter class structures.
- AI was used to research available public job APIs (Arbeitnow, The Muse, Jobicy) and identify their rate limits and payload structures.
- **What was personally verified:** Every API endpoint was manually tested using `curl` to confirm the actual response formats. The circuit breaker state transitions were manually traced, the anti-detection timing distribution was verified to ensure it produced actual gaussian output, and the UI was manually reviewed for responsive layout and visual polish.
- **What was changed after AI generation:** We fixed several incorrect import paths in the Next.js routing structure, adjusted the Zod schema validation to match the exact (and sometimes inconsistent) field types returned by the real APIs, and tuned the token-bucket rate limit values downwards after hitting temporary blocks during initial testing.
