import { NextRequest, NextResponse } from 'next/server';
import { store } from '@/lib/store';
import { orchestrator } from '@/lib/ingestion/orchestrator';

const serverStartTime = Date.now();

export async function GET(request: NextRequest) {
  try {
    const status = orchestrator.getStatus();
    const stats = store.getStats();
    const sources = store.getSourceHealth();
    const events = store.getEvents(30);

    const uptimeSeconds = Math.floor((Date.now() - serverStartTime) / 1000);

    // Count active (non-down) sources
    const activeSources = sources.filter(s => s.status !== 'down').length;

    return NextResponse.json({
      status: 'idle',
      totalJobs: stats.totalJobs,
      activeSources,
      uptimeSeconds,
      lastIngestion: stats.lastIngestion,
      upSince: new Date(serverStartTime).toISOString(),
      sources: sources.map(s => ({
        name: s.name,
        status: s.status,
        circuitState: s.circuitState,
        successRate: Math.round(s.successRate),
        avgLatencyMs: Math.round(s.avgLatencyMs),
        totalFetched: s.totalFetched,
        totalErrors: s.totalErrors,
        lastFetch: s.lastFetch,
        lastError: s.lastError,
      })),
      recentEvents: events,
    }, {
      headers: { 'Cache-Control': 'no-cache' }
    });
  } catch (error) {
    console.error('[phantom] Error fetching ingestion status:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
