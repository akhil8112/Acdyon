'use client';

import { useEffect, useState } from 'react';
import { JobCard } from '@/components/job-card';
import { JobCardSkeleton } from '@/components/loading-skeleton';
import type { Job } from '@/types';

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [lastSynced, setLastSynced] = useState<number | null>(null);
  
  const sources = ['All', 'Arbeitnow', 'The Muse', 'Jobicy'];

  useEffect(() => {
    async function fetchJobs() {
      try {
        const [jobsRes, statusRes] = await Promise.all([
          fetch('/api/jobs?limit=100'),
          fetch('/api/ingestion/status'),
        ]);
        
        if (jobsRes.ok) {
          const data = await jobsRes.json();
          setJobs(data.jobs || []);
        }
        
        if (statusRes.ok) {
          const statusData = await statusRes.json();
          if (statusData.lastIngestion) {
            const minutesAgo = Math.max(1, Math.floor((Date.now() - new Date(statusData.lastIngestion).getTime()) / 60000));
            setLastSynced(minutesAgo);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    
    fetchJobs();
  }, []);

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(search.toLowerCase()) || 
                          job.company.toLowerCase().includes(search.toLowerCase());
    const matchesSource = sourceFilter === 'All' || job.source.toLowerCase() === sourceFilter.toLowerCase();
    
    return matchesSearch && matchesSource;
  });

  return (
    <div className="max-w-5xl mx-auto py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-100">Live Jobs</h1>
          <p className="text-zinc-400 mt-2">
            Ingested listings from multiple sources.
            {lastSynced && <span className="ml-2 text-xs text-emerald-400/80 bg-emerald-500/10 px-2 py-1 rounded">Last synced: {lastSynced} minutes ago</span>}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="relative flex-grow">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-zinc-800 rounded-md leading-5 bg-zinc-900 text-zinc-300 placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
            placeholder="Search by title or company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <div className="flex bg-zinc-900 p-1 rounded-md border border-zinc-800 overflow-x-auto hide-scrollbar">
          {sources.map(source => (
            <button
              key={source}
              onClick={() => setSourceFilter(source)}
              className={`whitespace-nowrap px-4 py-1.5 text-sm font-medium rounded-sm transition-colors ${
                sourceFilter === source 
                  ? 'bg-zinc-800 text-zinc-100 shadow-sm' 
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {source}
            </button>
          ))}
        </div>
      </div>

      {/* Job List */}
      <div className="space-y-4">
        {loading ? (
          <>
            <JobCardSkeleton />
            <JobCardSkeleton />
            <JobCardSkeleton />
            <JobCardSkeleton />
            <JobCardSkeleton />
          </>
        ) : filteredJobs.length > 0 ? (
          filteredJobs.map(job => (
            <JobCard key={job.externalId} job={job} />
          ))
        ) : (
          <div className="text-center py-20 bg-zinc-900/30 border border-zinc-800/50 rounded-lg">
            <svg className="mx-auto h-12 w-12 text-zinc-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <h3 className="text-lg font-medium text-zinc-300">No jobs found</h3>
            <p className="text-zinc-500 mt-1">Try adjusting your filters or search query.</p>
          </div>
        )}
      </div>
      
      {/* Pagination (Visual only for this design) */}
      {!loading && filteredJobs.length > 0 && (
        <div className="mt-8 flex justify-center">
          <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
            <button className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-zinc-800 bg-zinc-900 text-sm font-medium text-zinc-400 hover:bg-zinc-800">
              <span className="sr-only">Previous</span>
              <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </button>
            <button className="relative inline-flex items-center px-4 py-2 border border-zinc-800 bg-zinc-800 text-sm font-medium text-emerald-400">
              1
            </button>
            <button className="relative inline-flex items-center px-4 py-2 border border-zinc-800 bg-zinc-900 text-sm font-medium text-zinc-400 hover:bg-zinc-800">
              2
            </button>
            <button className="relative inline-flex items-center px-4 py-2 border border-zinc-800 bg-zinc-900 text-sm font-medium text-zinc-400 hover:bg-zinc-800">
              3
            </button>
            <button className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-zinc-800 bg-zinc-900 text-sm font-medium text-zinc-400 hover:bg-zinc-800">
              <span className="sr-only">Next</span>
              <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
            </button>
          </nav>
        </div>
      )}
    </div>
  );
}
