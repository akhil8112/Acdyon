import type { SourceStatus as SourceStatusType } from '@/types';

interface SourceStatusProps {
  source: SourceStatusType;
}

export function SourceStatus({ source }: SourceStatusProps) {
  // Determine indicators based on health/circuit state
  let indicatorColor = 'bg-zinc-500';
  let indicatorPulse = false;
  
  if (source.circuitState === 'open' || source.circuitState === 'OPEN' || source.status === 'down') {
    indicatorColor = 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]';
  } else if (source.circuitState === 'half-open' || source.circuitState === 'HALF_OPEN' || source.status === 'degraded') {
    indicatorColor = 'bg-yellow-500';
    indicatorPulse = true;
  } else {
    indicatorColor = 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]';
  }

  const successRateColor = 
    source.successRate > 95 ? 'bg-emerald-500' :
    source.successRate > 80 ? 'bg-yellow-500' : 'bg-red-500';

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-semibold text-zinc-100">{source.name}</h4>
        <div className="flex items-center gap-2">
          <span className="text-xs text-zinc-400 capitalize">{String(source.circuitState).toLowerCase()}</span>
          <div className={`w-2.5 h-2.5 rounded-full ${indicatorColor} ${indicatorPulse ? 'animate-pulse' : ''}`} />
        </div>
      </div>
      
      <div className="space-y-4 flex-grow">
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-zinc-400">Success Rate</span>
            <span className="font-mono text-zinc-300">{source.successRate.toFixed(1)}%</span>
          </div>
          <div className="w-full bg-zinc-950 rounded-full h-1.5">
            <div 
              className={`h-1.5 rounded-full ${successRateColor}`} 
              style={{ width: `${source.successRate}%` }}
            />
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <span className="block text-xs text-zinc-500 mb-0.5">Avg Latency</span>
            <span className="font-mono text-sm text-zinc-200">{source.avgLatencyMs}ms</span>
          </div>
          <div>
            <span className="block text-xs text-zinc-500 mb-0.5">Jobs Fetched</span>
            <span className="font-mono text-sm text-zinc-200">{source.totalFetched.toLocaleString()}</span>
          </div>
        </div>
      </div>
      
      {source.lastError && (
        <div className="mt-4 pt-3 border-t border-zinc-800/50">
          <span className="block text-xs text-red-400/80 mb-0.5 font-medium">Last Error</span>
          <p className="text-xs text-zinc-500 truncate" title={source.lastError}>{source.lastError}</p>
        </div>
      )}
    </div>
  );
}
