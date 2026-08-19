import Link from 'next/link';
import { HomeLiveStats } from '@/components/home-live-stats';

export default function HomePage() {
  return (
    <div className="flex flex-col gap-24 py-12">
      {/* Hero Section */}
      <section className="text-center max-w-4xl mx-auto space-y-8 animate-fade-in">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-zinc-100 leading-[1.1]">
          Job data from sources that <span className="text-emerald-400">don't want you to have it.</span>
        </h1>
        <p className="text-lg text-zinc-400 max-w-2xl mx-auto leading-relaxed">
          A resilient ingestion pipeline that pulls listings from public APIs, survives source failures, and keeps running when markup changes overnight.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link 
            href="/jobs"
            className="px-8 py-3 rounded-md bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-medium transition-colors w-full sm:w-auto"
          >
            View Live Jobs
          </Link>
          <Link 
            href="/dashboard"
            className="px-8 py-3 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-medium transition-colors border border-zinc-700 w-full sm:w-auto"
          >
            Ingestion Dashboard
          </Link>
        </div>
      </section>

      {/* Live Stats Client Component */}
      <section>
        <HomeLiveStats />
      </section>

      {/* How It Works */}
      <section>
        <h2 className="text-2xl font-semibold tracking-tight mb-8 text-center">Pipeline Architecture</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-8 rounded-xl bg-zinc-900 border border-zinc-800/80 text-center flex flex-col items-center">
            <div className="w-12 h-12 bg-zinc-950 border border-zinc-800 rounded-lg flex items-center justify-center mb-6 text-zinc-400">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-zinc-100 mb-3">1. Ingestion</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Multi-source pulling with anti-detection headers, intelligent rate limiting, and dynamic proxy rotation.
            </p>
          </div>

          <div className="p-8 rounded-xl bg-zinc-900 border border-zinc-800/80 text-center flex flex-col items-center relative">
            {/* Connecting lines for desktop */}
            <div className="hidden md:block absolute -left-3 top-1/2 w-6 border-t-2 border-dashed border-zinc-800 -z-10" />
            <div className="hidden md:block absolute -right-3 top-1/2 w-6 border-t-2 border-dashed border-zinc-800 -z-10" />
            
            <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/20 rounded-lg flex items-center justify-center mb-6 text-emerald-400">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-zinc-100 mb-3">2. Resilience</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Circuit breakers isolate failing sources. Fallback parsing and strict Zod schema validation prevent data corruption.
            </p>
          </div>

          <div className="p-8 rounded-xl bg-zinc-900 border border-zinc-800/80 text-center flex flex-col items-center">
            <div className="w-12 h-12 bg-zinc-950 border border-zinc-800 rounded-lg flex items-center justify-center mb-6 text-zinc-400">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-zinc-100 mb-3">3. Delivery</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Normalized, deduplicated job data pushed to the in-memory store. Clean JSON ready for the frontend.
            </p>
          </div>
        </div>
      </section>

      {/* System Architecture Diagram */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold tracking-tight mb-8 text-center">System Design</h2>
        <div className="max-w-3xl mx-auto">
          <div className="p-6 rounded-lg bg-zinc-950 border border-zinc-800 flex flex-col md:flex-row items-center justify-between gap-4 font-mono text-sm">
            <div className="flex flex-col gap-2 w-full md:w-auto">
              <div className="px-4 py-2 bg-zinc-900 border border-zinc-700 rounded text-center text-zinc-300">Source Adapters</div>
              <div className="px-4 py-2 bg-zinc-900 border border-zinc-700 rounded text-center text-zinc-300">Anti-Detection Layer</div>
            </div>
            
            <div className="hidden md:flex text-zinc-600">&rarr;</div>
            <div className="md:hidden text-zinc-600">&darr;</div>
            
            <div className="px-6 py-4 bg-zinc-900 border border-emerald-500/30 rounded shadow-[0_0_15px_rgba(16,185,129,0.1)] text-center w-full md:w-auto">
              <span className="text-emerald-400 font-medium">Resilience Layer</span>
              <div className="text-xs text-zinc-500 mt-1">Circuit Breakers & Validation</div>
            </div>
            
            <div className="hidden md:flex text-zinc-600">&rarr;</div>
            <div className="md:hidden text-zinc-600">&darr;</div>
            
            <div className="px-4 py-3 bg-zinc-900 border border-zinc-700 rounded text-center w-full md:w-auto text-zinc-300">
              Normalized Store
              <div className="text-xs text-zinc-500 mt-1">In-memory Cache</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
