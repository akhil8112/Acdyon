'use client';

import { useState } from 'react';
import type { Job } from '@/types';

interface JobCardProps {
  job: Job;
}

function cleanHtml(raw: string): string {
  if (!raw) return '';
  let decoded = raw
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');

  // Handle double encoded entities if present
  if (decoded.includes('&lt;') || decoded.includes('&gt;')) {
    decoded = decoded
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#039;/g, "'")
      .replace(/&#39;/g, "'")
      .replace(/&nbsp;/g, ' ');
  }

  return decoded;
}

export function JobCard({ job }: JobCardProps) {
  const [expanded, setExpanded] = useState(false);

  const getSourceColor = (source: string) => {
    switch (source.toLowerCase()) {
      case 'arbeitnow': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'the muse': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'jobicy': return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
      default: return 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20';
    }
  };

  const formattedDate = new Date(job.postedAt).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric'
  });

  return (
    <div className="group rounded-lg border border-zinc-800/60 bg-zinc-900/40 hover:bg-zinc-900 hover:border-zinc-700 transition-all overflow-hidden flex flex-col">
      <div className="p-5 flex-grow cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <div className="flex justify-between items-start gap-4 mb-3">
          <div>
            <h3 className="text-lg font-semibold text-zinc-100 group-hover:text-emerald-400 transition-colors">
              {job.title}
            </h3>
            <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-zinc-400">
              <span className="font-medium text-zinc-300">{job.company}</span>
              <span className="flex items-center gap-1">
                <svg className="w-4 h-4 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {job.location}
              </span>
              <span>{formattedDate}</span>
            </div>
          </div>
          <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${getSourceColor(job.source)} flex-shrink-0`}>
            {job.source}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-4">
          {job.remote && (
            <span className="px-2 py-0.5 rounded text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Remote
            </span>
          )}
          {job.tags.slice(0, 4).map(tag => (
            <span key={tag} className="px-2 py-0.5 rounded text-xs bg-zinc-800 text-zinc-300">
              {tag}
            </span>
          ))}
          {job.tags.length > 4 && (
            <span className="px-2 py-0.5 rounded text-xs bg-zinc-800/50 text-zinc-500">
              +{job.tags.length - 4}
            </span>
          )}
        </div>
      </div>

      {expanded && (
        <div className="px-5 pb-5 pt-3 border-t border-zinc-800/50 animate-fade-in bg-zinc-900/30">
          <div 
            className="text-sm leading-relaxed text-zinc-300 space-y-3 [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-3 [&_li]:mb-1 [&_a]:text-emerald-400 [&_a]:underline [&_h1]:text-base [&_h1]:font-semibold [&_h1]:text-zinc-100 [&_h1]:mt-4 [&_h1]:mb-2 [&_h2]:text-sm [&_h2]:font-semibold [&_h2]:text-zinc-100 [&_h2]:mt-3 [&_h2]:mb-1.5 [&_h3]:text-sm [&_h3]:font-medium [&_h3]:text-zinc-200 [&_strong]:text-zinc-100"
            dangerouslySetInnerHTML={{ __html: cleanHtml(job.description) }}
          />
          <div className="mt-5 pt-3 border-t border-zinc-800/40 flex justify-end">
            <a 
              href={job.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-100 transition-colors"
              onClick={(e) => e.stopPropagation()}
            >
              Original Listing
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
