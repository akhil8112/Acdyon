export class RateLimiter {
  private tokens: number;
  private lastRefill: number;
  private maxTokens: number;
  private refillRate: number; // tokens per ms
  private queue: (() => void)[] = [];
  private isProcessing = false;

  constructor(tokensPerMinute: number, burst: number = 2) {
    this.maxTokens = burst;
    this.tokens = burst;
    this.refillRate = tokensPerMinute / 60000;
    this.lastRefill = Date.now();
  }

  async acquire(): Promise<void> {
    return new Promise((resolve) => {
      this.queue.push(resolve);
      this.processQueue();
    });
  }

  private processQueue() {
    if (this.isProcessing || this.queue.length === 0) return;
    this.isProcessing = true;

    const now = Date.now();
    const elapsed = now - this.lastRefill;
    this.tokens = Math.min(this.maxTokens, this.tokens + elapsed * this.refillRate);
    this.lastRefill = now;

    if (this.tokens >= 1) {
      this.tokens -= 1;
      const resolve = this.queue.shift();
      if (resolve) resolve();
      this.isProcessing = false;
      this.processQueue();
    } else {
      const waitMs = (1 - this.tokens) / this.refillRate;
      setTimeout(() => {
        this.isProcessing = false;
        this.processQueue();
      }, waitMs);
    }
  }
}
