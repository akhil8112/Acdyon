# Design Document: Phantom Jobs

This document outlines the design architecture of the Phantom Jobs ingestion pipeline, focusing on stealth, resilience, and ethical boundaries.

## Section 1: Detection Surface

When building automated clients to interact with external services (especially job boards like LinkedIn, Indeed, and Naukri), various detection mechanisms are employed to identify non-human traffic. 

### Detection Vectors
- **Headless Browser Fingerprints**: Automation tools (Puppeteer, Playwright) often leave artifacts such as the `navigator.webdriver` flag set to true, an empty plugins array, Chrome DevTools protocol signatures, uniform viewport sizes, or missing WebGL/Canvas fingerprints.
- **TLS Fingerprinting**: Real browsers and HTTP libraries (like Node.js `fetch` or Python `requests`) have distinct TLS handshake patterns (e.g., JA3/JA4 fingerprints).
- **Request Timing**: Bots typically request pages at metronomic intervals (exactly every N seconds). Human users exhibit gaussian-distributed timing with natural pauses.
- **Missing/Wrong Headers**: Automated scripts frequently omit headers like `Accept-Language`, `sec-ch-ua`, `sec-fetch-dest`, or send them in the wrong order compared to genuine browsers.
- **Behavioral Patterns**: Bots rarely perform human-like actions: they don't scroll, move the mouse, click unrelated elements, or load subresources (images/CSS/JS). They often fail to maintain session cookies.
- **Rate Patterns**: Bots traverse pages at 10-100x the speed of a human without slowing down or taking session gaps.
- **IP Signals**: Traffic originating from datacenter IP ranges (AWS, GCP, Azure) is easily distinguished from residential IP traffic.

### Our Evasion Strategy
For each signal, our design accounts for detection as follows:
- **Headers**: We use header rotation with realistic browser header sets to circumvent basic header fingerprinting.
- **Timing**: We implement gaussian jitter for request timing to eliminate metronomic detection and simulate human-like delays.
- **Rate Limiting**: We use strict token-bucket rate limiting to respect source thresholds and avoid rate-based bans.
- **Browser Fingerprinting**: We **do not** use headless browsers. Our pipeline makes direct API calls to public endpoints, bypassing the DOM-level fingerprinting surface entirely.
- **IP Signals**: In this demo, we **do not** rotate IPs. For a production environment, a residential IP proxy pool would be required.

## Section 2: Ingestion Strategy

Our ingestion architecture is built around a multi-source fallback mechanism to ensure continuous data availability.

### Architecture Components
- **Multi-Source Strategy**: We utilize primary (Arbeitnow), secondary (The Muse), and tertiary (Jobicy) sources with automatic fallback mechanisms.
- **Rate Limiting**: A token bucket algorithm regulates request flow. Tokens are added at a fixed rate, and each request consumes a token, ensuring bursts are handled gracefully without exceeding the API's limits.
- **Request Pacing**: We use the Box-Muller transform to generate gaussian-distributed random variables, applying this jitter to our delay functions to avoid predictable request patterns.
- **Header Rotation**: Each request selects from a curated list of realistic User-Agent and Accept header combinations.
- **Session Management**: Cookie persistence is maintained across requests to the same source to simulate an ongoing session.
- **Fallback Chain (Plan B)**: If Arbeitnow begins blocking requests, The Muse automatically activates as the primary source. If that fails, Jobicy takes over.
- **Diagnosis (Plan B for Plan B)**: The system logs failure reasons (e.g., 403 Forbidden, schema drift). Thanks to an abstract base class adapter pattern, a new adapter can be written and plugged into the system in under an hour.
- **Future Improvements**: Given more time, we would implement proxy rotation, a residential IP pool, and potentially a heavily patched headless browser for sources that strictly require JS rendering.

## Section 3: Resilience

To ensure the aggregator functions even when upstream APIs are unstable, we implement several resilience patterns.

### Key Resilience Mechanisms
- **Circuit Breaker Pattern**: 
  - **Closed**: Requests flow normally.
  - **Open**: After a threshold of failures, requests are short-circuited to prevent cascade failures and give the source time to recover.
  - **Half-Open**: After a recovery timeout, a test request is allowed through. If it succeeds, the circuit closes; if it fails, it reopens.
- **Schema Validation**: Every ingested job passes through a validator (e.g., Zod). If an API changes its response format, the validator catches it immediately, dropping the invalid data and logging a `schema_drift` event rather than poisoning the system.
- **Exponential Backoff Retry**: Transient failures (like 5xx network errors) trigger retries with exponentially increasing delays. Permanent failures (4xx errors, rate limits) fail fast and are not retried.
- **Silent Failure Detection**: We monitor for anomalies such as a 200 OK response with an empty payload or a drastically reduced response size, which often indicates a shadow ban or a block.
- **Event Logging**: Every ingestion action is logged as an `IngestionEvent` containing a timestamp, event type, source identifier, and message, making the pipeline's health visible in the dashboard.
- **Graceful Degradation**: If one of the three sources goes down, the remaining sources continue to populate the board. The UI reflects a degraded status but continues serving cached data seamlessly.

### Circuit Breaker & Fallback Diagram

```mermaid
stateDiagram-v2
    direction TB

    state CircuitBreaker {
        [*] --> Closed
        Closed --> Open : Failure Threshold Reached
        Open --> HalfOpen : Recovery Timeout
        HalfOpen --> Closed : Success
        HalfOpen --> Open : Failure
    }
    
    state FallbackChain {
        Arbeitnow --> TheMuse : Arbeitnow Failed/Open
        TheMuse --> Jobicy : TheMuse Failed/Open
        Jobicy --> SystemDegraded : All Sources Failed
    }
```

## Section 4: Where We'd Stop

While the technical capability exists to aggressively scrape job data, ethical and legal boundaries dictate our operational limits.

- **The Landscape**: Platforms like LinkedIn, Indeed, and Naukri explicitly prohibit automated scraping in their Terms of Service (ToS). However, our demo targets public APIs explicitly provided for developer use, remaining entirely legitimate.
- **The Ethical Line (Production)**: 
  - Prefer official, authenticated APIs (even paid ones) over scraping.
  - Only collect public listings; never extract private, authenticated, or PII data.
  - Respect `robots.txt` and rate limits to avoid degrading the host's service (Denial of Service).
  - Never impersonate real users or bypass CAPTCHAs, as this demonstrates clear intent to circumvent security measures.
- **The Gray Area**: Public job listings are arguably public domain data, and rulings like *hiQ vs LinkedIn* suggest scraping public data may not violate the CFAA, though it remains a ToS violation. 
- **Our Approach**: We respect this boundary by:
  1. Preferring public developer APIs.
  2. Aggressively rate-limiting our clients to ensure zero impact on the source.
  3. Never selling or redistributing the raw data.
  4. Implementing easy opt-outs for any source that requests removal.
