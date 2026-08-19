import { BaseAdapter } from './base-adapter';
import { jitteredDelay } from '../anti-detection/request-jitter';

export class TheMuseAdapter extends BaseAdapter {
  name = 'The Muse';
  baseUrl = 'https://www.themuse.com/api/public/jobs?descending=true';

  constructor() {
    super({ maxRequestsPerMinute: 30, failureThreshold: 3 });
  }

  protected async fetchRaw(): Promise<any> {
    const pages = [0, 1];
    let allJobs: any[] = [];
    
    for (const page of pages) {
      const url = `${this.baseUrl}&page=${page}`;
      const response = await this.fetchWithHeaders(url);
      
      if (!response.ok) {
        if (page === 0) throw new Error(`The Muse API error: ${response.status} ${response.statusText}`);
        break; // Ignore errors on subsequent pages and return what we have
      }
      
      const data = await response.json();
      if (data.results) {
        allJobs = allJobs.concat(data.results);
      }
      
      if (page === 0) {
        await jitteredDelay(1000, 300);
      }
    }
    
    return allJobs;
  }

  protected parseResponse(raw: any): any[] {
    if (!Array.isArray(raw)) return [];
    
    return raw.map((job: any) => ({
      externalId: String(job.id),
      source: this.name,
      title: job.name,
      company: job.company?.name || 'Unknown',
      location: job.locations?.[0]?.name || 'Unknown',
      description: job.contents,
      url: job.refs?.landing_page || '',
      tags: [
        ...(job.categories || []).map((c: any) => c.name),
        ...(job.levels || []).map((l: any) => l.name)
      ],
      remote: (job.locations?.[0]?.name || '').toLowerCase().includes('flexible') || false,
      postedAt: job.publication_date || new Date().toISOString(),
      ingestedAt: new Date().toISOString()
    }));
  }
}
