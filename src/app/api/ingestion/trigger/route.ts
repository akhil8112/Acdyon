import { NextRequest, NextResponse } from 'next/server';
import { orchestrator } from '@/lib/ingestion/orchestrator';
import { store } from '@/lib/store';

let isRunning = false;

export async function POST(request: NextRequest) {
  if (isRunning) {
    return NextResponse.json(
      { error: 'Ingestion is already running', success: false },
      { status: 409 }
    );
  }

  isRunning = true;

  try {
    await orchestrator.runIngestion();
    const stats = store.getStats();

    return NextResponse.json({
      success: true,
      totalJobs: stats.totalJobs,
      sources: stats.sources,
    });
  } catch (error) {
    console.error('[phantom] Error triggering ingestion:', error);
    return NextResponse.json(
      { error: 'Ingestion failed', success: false },
      { status: 500 }
    );
  } finally {
    isRunning = false;
  }
}
