import { RateLimiter } from '../anti-detection/rate-limiter';
import { CircuitBreaker } from '../resilience/circuit-breaker';
import { RetryEngine } from '../resilience/retry-engine';
import { validateJob } from '../resilience/schema-validator';
import { getHeaders } from '../anti-detection/header-rotation';
import { jitteredDelay } from '../anti-detection/request-jitter';
import { RawJob, IngestionResult, SourceHealth } from '../types';

export abstract class BaseAdapter {
  abstract name: string;
  abstract baseUrl: string;
  
  protected rateLimiter: RateLimiter;
  protected circuitBreaker: CircuitBreaker;
  protected retryEngine: RetryEngine;

  private totalFetched = 0;
  private totalErrors = 0;
  private latencies: number[] = [];
  private lastFetch: string | null = null;
  private lastError: string | null = null;
  
  constructor(options?: { maxRequestsPerMinute?: number; failureThreshold?: number }) {
    this.rateLimiter = new RateLimiter(options?.maxRequestsPerMinute ?? 10);
    this.circuitBreaker = new CircuitBreaker(options?.failureThreshold ?? 3, 60000, this.constructor.name);
    this.retryEngine = new RetryEngine({ maxRetries: 3, baseDelay: 1000 });
  }

  async ingest(): Promise<IngestionResult> {
    const start = Date.now();
    try {
      await this.rateLimiter.acquire();
      await jitteredDelay(500, 200);

      const rawData = await this.circuitBreaker.execute(() => 
        this.retryEngine.execute(() => this.fetchRaw())
      );

      this.latencies.push(Date.now() - start);
      if (this.latencies.length > 100) this.latencies.shift();
      this.lastFetch = new Date().toISOString();

      const parsedJobs = this.parseResponse(rawData);
      
      const validJobs: RawJob[] = [];
      for (const raw of parsedJobs) {
        const { valid, job, errors } = validateJob(raw);
        if (valid && job) {
          validJobs.push(job);
        } else {
          console.warn(`[phantom] ${this.name} Schema drift detected:`, errors);
        }
      }

      this.totalFetched += validJobs.length;

      return {
        source: this.name,
        jobs: validJobs,
        duration: Date.now() - start,
        success: true
      };
    } catch (error: any) {
      this.totalErrors++;
      this.lastError = error.message;
      return {
        source: this.name,
        jobs: [],
        duration: Date.now() - start,
        success: false,
        error: error.message
      };
    }
  }

  protected abstract fetchRaw(): Promise<any>;
  protected abstract parseResponse(raw: any): any[];

  protected async fetchWithHeaders(url: string, options?: RequestInit): Promise<Response> {
    const headers = getHeaders();
    return fetch(url, { ...options, headers: { ...headers, ...options?.headers } });
  }

  getHealth(): SourceHealth {
    const avgLatencyMs = this.latencies.length > 0 
      ? this.latencies.reduce((a, b) => a + b, 0) / this.latencies.length 
      : 0;
      
    const totalRequests = this.totalFetched + this.totalErrors;
    const successRate = totalRequests > 0 ? (this.totalFetched / totalRequests) * 100 : 100;

    let status: 'healthy' | 'degraded' | 'down' = 'healthy';
    if (this.circuitBreaker.getState() === 'OPEN') status = 'down';
    else if (successRate < 90 || this.circuitBreaker.getState() === 'HALF_OPEN') status = 'degraded';

    return {
      name: this.name,
      status,
      circuitState: this.circuitBreaker.getState() as 'closed' | 'open' | 'half-open',
      successRate,
      lastFetch: this.lastFetch,
      lastError: this.lastError,
      totalFetched: this.totalFetched,
      totalErrors: this.totalErrors,
      avgLatencyMs
    };
  }
}
