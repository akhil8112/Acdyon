function boxMullerTransform(): number {
  const u1 = Math.random();
  const u2 = Math.random();
  
  const z0 = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
  return z0;
}

export async function jitteredDelay(baseMs: number, stdDevMs: number): Promise<void> {
  const z0 = boxMullerTransform();
  let delay = baseMs + z0 * stdDevMs;
  
  // Prevent negative or absurd delays
  const minDelay = Math.max(0, baseMs - stdDevMs * 3);
  const maxDelay = baseMs + stdDevMs * 3;
  delay = Math.min(Math.max(delay, minDelay), maxDelay);
  
  return new Promise((resolve) => setTimeout(resolve, delay));
}
