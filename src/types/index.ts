export interface Job {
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

export interface SourceStatus {
  name: string;
  status: 'healthy' | 'degraded' | 'down';
  circuitState: 'closed' | 'open' | 'half-open' | 'CLOSED' | 'OPEN' | 'HALF_OPEN';
  successRate: number;
  avgLatencyMs: number;
  totalFetched: number;
  totalErrors: number;
  lastFetch: string | null;
  lastError: string | null;
}

export interface IngestionEvent {
  id: string;
  timestamp: string;
  type: 'fetch_start' | 'fetch_success' | 'fetch_error' | 'circuit_open' | 'circuit_close' | 'fallback_activated' | 'schema_drift';
  source: string;
  message: string;
  metadata?: Record<string, any>;
}

export interface IngestionStatus {
  status: string;
  totalJobs: number;
  activeSources: number;
  uptimeSeconds: number;
  lastIngestion: string | null;
  upSince: string;
  sources: SourceStatus[];
  recentEvents: IngestionEvent[];
}
