'use client';

import { useEffect, useState } from 'react';
import { SourceStatus } from '@/components/source-status';
import { SourceStatusSkeleton } from '@/components/loading-skeleton';
import type { IngestionStatus, IngestionEvent } from '@/types';

export default function DashboardPage() {
  const [data, setData] = useState<IngestionStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [triggering, setTriggering] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/ingestion/status');
      if (!res.ok) throw new Error('Failed to fetch status');
      const json = await res.json();
      setData(json);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleTrigger = async () => {
    setTriggering(true);
    try {
      await fetch('/api/ingestion/trigger', { method: 'POST' });
      // Wait a moment then refresh
      setTimeout(fetchStatus, 1500);
    } catch (err) {
      console.error('Failed to trigger ingestion', err);
    } finally {
      setTimeout(() => setTriggering(false), 1500);
    }
  };

  const overallHealth = data?.sources.every(s => s.status === 'healthy') ? 'Healthy' 
    : data?.sources.some(s => s.status === 'down') ? 'Degraded' : 'Unknown';

  return (
    <div className="py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-100">Ingestion Pipeline</h1>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-zinc-400">System Status:</span>
            {loading ? (
              <span className="animate-pulse bg-zinc-800 h-5 w-20 rounded" />
            ) : (
              <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                overallHealth === 'Healthy' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
              }`}>
                {overallHealth}
              </span>
            )}
          </div>
        </div>
        
        <button
          onClick={handleTrigger}
          disabled={triggering || loading}
          className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed border border-zinc-700 rounded-md text-sm font-medium transition-colors"
        >
          {triggering ? (
            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-emerald-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          )}
          {triggering ? 'Ingesting...' : 'Trigger Ingestion'}
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-md mb-8">
          Failed to connect to ingestion pipeline: {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-semibold border-b border-zinc-800 pb-2">Source Health Grid</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {loading ? (
              <>
                <SourceStatusSkeleton />
                <SourceStatusSkeleton />
                <SourceStatusSkeleton />
                <SourceStatusSkeleton />
              </>
            ) : (
              data?.sources.map(source => (
                <SourceStatus key={source.name} source={source} />
              ))
            )}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between border-b border-zinc-800 pb-2 mb-6">
            <h2 className="text-xl font-semibold">Event Timeline</h2>
            {!loading && <span className="text-xs text-zinc-500">Live Updates</span>}
          </div>
          
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-4 h-[500px] overflow-y-auto custom-scrollbar">
            {loading ? (
              <div className="space-y-4">
                {[1,2,3,4].map(i => (
                  <div key={i} className="flex gap-3">
                    <div className="w-2 h-2 mt-1.5 rounded-full bg-zinc-800 animate-pulse" />
                    <div className="space-y-2 flex-grow">
                      <div className="h-4 bg-zinc-800 rounded w-full animate-pulse" />
                      <div className="h-3 bg-zinc-800 rounded w-1/3 animate-pulse" />
                    </div>
                  </div>
                ))}
              </div>
            ) : data?.recentEvents && data.recentEvents.length > 0 ? (
              <div className="space-y-6 relative before:absolute before:inset-0 before:ml-1 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-zinc-800 before:to-transparent">
                {data.recentEvents.slice(0, 20).map((event, i) => (
                  <div key={event.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <EventIcon type={event.type} />
                    <div className="w-[calc(100%-2.5rem)] md:w-[calc(50%-2.5rem)] p-3 rounded bg-zinc-900 border border-zinc-800 shadow">
                      <div className="flex items-center justify-between mb-1">
                        <span className={`text-xs font-medium uppercase tracking-wider ${getEventColor(event.type)}`}>
                          {event.type}
                        </span>
                        <time className="text-[10px] text-zinc-500 font-mono">
                          {new Date(event.timestamp).toLocaleTimeString()}
                        </time>
                      </div>
                      <p className="text-sm text-zinc-300">{event.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-zinc-500 text-sm">
                No events recorded yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function getEventColor(type: string) {
  if (type.includes('success')) return 'text-emerald-400';
  if (type.includes('error')) return 'text-red-400';
  if (type.includes('circuit') || type.includes('fallback')) return 'text-yellow-400';
  if (type.includes('start') || type.includes('drift')) return 'text-blue-400';
  return 'text-zinc-400';
}

function EventIcon({ type }: { type: string }) {
  let bg = 'bg-zinc-800';
  let border = 'border-zinc-700';
  let dot = 'bg-zinc-500';
  
  if (type.includes('success')) { bg = 'bg-emerald-500/20'; border = 'border-emerald-500/50'; dot = 'bg-emerald-500'; }
  else if (type.includes('error')) { bg = 'bg-red-500/20'; border = 'border-red-500/50'; dot = 'bg-red-500'; }
  else if (type.includes('circuit') || type.includes('fallback')) { bg = 'bg-yellow-500/20'; border = 'border-yellow-500/50'; dot = 'bg-yellow-500'; }
  else if (type.includes('start') || type.includes('drift')) { bg = 'bg-blue-500/20'; border = 'border-blue-500/50'; dot = 'bg-blue-500'; }

  return (
    <div className={`flex items-center justify-center w-5 h-5 rounded-full border ${bg} ${border} shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2`}>
      <div className={`w-1.5 h-1.5 rounded-full ${dot}`} />
    </div>
  );
}

