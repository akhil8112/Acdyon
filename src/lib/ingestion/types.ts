export interface RawJob {
  externalId: string;
  source: string;
  title: string;
  company: string;
  location: string;
  description: string;
  url: string;
  tags: string[];
  salary?: string;
  remote: boolean;
  postedAt: string;
  ingestedAt: string;
}

export interface SourceHealth {
  name: string;
  status: 'healthy' | 'degraded' | 'down';
  circuitState: 'closed' | 'open' | 'half-open';
  successRate: number;
  lastFetch: string | null;
  lastError: string | null;
  totalFetched: number;
  totalErrors: number;
  avgLatencyMs: number;
}

export interface IngestionResult {
  source: string;
  jobs: RawJob[];
  duration: number;
  success: boolean;
  error?: string;
}

export interface IngestionEvent {
  id: string;
  timestamp: string;
  type: 'fetch_start' | 'fetch_success' | 'fetch_error' | 'circuit_open' | 'circuit_close' | 'fallback_activated' | 'schema_drift';
  source: string;
  message: string;
  metadata?: Record<string, any>;
}
