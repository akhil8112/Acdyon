import { jitteredDelay } from '../anti-detection/request-jitter';

export interface RetryOptions {
  maxRetries?: number;
  baseDelay?: number;
}

export class RetryEngine {
  constructor(private defaultOptions: RetryOptions = {}) {}

  async execute<T>(fn: () => Promise<T>, options?: RetryOptions): Promise<T> {
    const maxRetries = options?.maxRetries ?? this.defaultOptions.maxRetries ?? 3;
    const baseDelay = options?.baseDelay ?? this.defaultOptions.baseDelay ?? 1000;

    let attempt = 0;
    while (true) {
      try {
        return await fn();
      } catch (err: any) {
        attempt++;
        const status = err?.status || err?.response?.status;
        
        // Don't retry 4xx errors (except 429 Too Many Requests)
        const isClientError = status >= 400 && status < 500 && status !== 429;
        
        if (isClientError || attempt > maxRetries) {
          throw err;
        }

        const delay = baseDelay * Math.pow(2, attempt - 1);
        const stdDev = delay * 0.2; // 20% jitter
        console.log(`[phantom] Retry attempt ${attempt}/${maxRetries} after ~${Math.round(delay)}ms`);
        await jitteredDelay(delay, stdDev);
      }
    }
  }
}
