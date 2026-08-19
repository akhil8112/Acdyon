export class CircuitBreaker {
  private state: 'CLOSED' | 'OPEN' | 'HALF_OPEN' = 'CLOSED';
  private failures = 0;
  private nextAttemptAt = 0;
  
  constructor(
    private threshold: number = 3,
    private recoveryTimeout: number = 60000,
    private name: string = 'circuit'
  ) {}

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === 'OPEN') {
      if (Date.now() > this.nextAttemptAt) {
        this.transition('HALF_OPEN');
      } else {
        throw new Error(`Circuit ${this.name} is OPEN. Rejecting request.`);
      }
    }

    try {
      const result = await fn();
      if (this.state === 'HALF_OPEN') {
        this.transition('CLOSED');
      }
      this.failures = 0;
      return result;
    } catch (err) {
      this.failures++;
      if (this.failures >= this.threshold) {
        this.transition('OPEN');
      }
      throw err;
    }
  }

  private transition(newState: 'CLOSED' | 'OPEN' | 'HALF_OPEN') {
    console.log(`[phantom] Circuit ${this.name} transitioning from ${this.state} to ${newState}`);
    this.state = newState;
    if (newState === 'OPEN') {
      this.nextAttemptAt = Date.now() + this.recoveryTimeout;
    }
  }

  getState() {
    return this.state;
  }
}
