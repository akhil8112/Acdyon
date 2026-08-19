'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { SourceStatus as SourceStatusComponent } from './source-status';
import { SourceStatusSkeleton } from './loading-skeleton';
import type { IngestionStatus } from '@/types';

export function HomeLiveStats() {
  const [data, setData] = useState<IngestionStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch('/api/ingestion/status');
        if (!res.ok) throw new Error('Failed to fetch stats');
        const json = await res.json();
        setData(json);
      } catch (err) {
        // Fallback for demo when API is not implemented yet
        setError(err instanceof Error ? err.message : 'Failed to connect to API');
      } finally {
        setLoading(false);
      }
    }
    
    fetchStats();
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, []);

  if (error) {
    return (
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6 text-center text-zinc-500">
        <p>Waiting for ingestion pipeline to boot... ({error})</p>
      </div>
    );
  }

  return (
    <div className="space-y-16 mt-16 animate-fade-in" style={{ animationDelay: '0.2s' }}>
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-lg bg-zinc-900/40 border border-zinc-800">
          <h3 className="text-zinc-400 text-sm font-medium mb-2">Total Jobs Ingested</h3>
          <p className="text-3xl font-mono text-zinc-100">
            {loading ? <span className="animate-pulse">---</span> : data?.totalJobs.toLocaleString()}
          </p>
        </div>
        <div className="p-6 rounded-lg bg-zinc-900/40 border border-zinc-800">
          <h3 className="text-zinc-400 text-sm font-medium mb-2">Active Sources</h3>
          <p className="text-3xl font-mono text-zinc-100">
            {loading ? <span className="animate-pulse">-</span> : `${data?.activeSources} / ${data?.sources.length}`}
          </p>
        </div>
        <div className="p-6 rounded-lg bg-zinc-900/40 border border-zinc-800">
          <h3 className="text-zinc-400 text-sm font-medium mb-2">Pipeline Uptime</h3>
          <p className="text-3xl font-mono text-emerald-400">
            {loading ? <span className="animate-pulse">--:--:--</span> : formatUptime(data?.uptimeSeconds || 0)}
          </p>
        </div>
      </div>

      {/* Source Health */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold tracking-tight">Live Source Health</h2>
          <Link href="/dashboard" className="text-sm text-emerald-400 hover:text-emerald-300 flex items-center gap-1">
            Detailed Dashboard <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            <>
              <SourceStatusSkeleton />
              <SourceStatusSkeleton />
              <SourceStatusSkeleton />
            </>
          ) : (
            data?.sources.map((source) => (
              <SourceStatusComponent key={source.name} source={source} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function formatUptime(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h.toString().padStart(2, '0')}h ${m.toString().padStart(2, '0')}m ${s.toString().padStart(2, '0')}s`;
}
