import { BaseAdapter } from './base-adapter';

export class ArbeitnowAdapter extends BaseAdapter {
  name = 'Arbeitnow';
  baseUrl = 'https://www.arbeitnow.com/api/job-board-api';

  constructor() {
    super({ maxRequestsPerMinute: 10, failureThreshold: 3 });
  }

  protected async fetchRaw(): Promise<any> {
    const response = await this.fetchWithHeaders(this.baseUrl);
    if (!response.ok) {
      throw new Error(`Arbeitnow API error: ${response.status} ${response.statusText}`);
    }
    return response.json();
  }

  protected parseResponse(raw: any): any[] {
    if (!raw || !Array.isArray(raw.data)) return [];
    
    return raw.data.map((job: any) => ({
      externalId: job.slug,
      source: this.name,
      title: job.title,
      company: job.company_name,
      location: job.location,
      description: job.description,
      url: job.url,
      tags: job.tags || [],
      remote: job.remote || false,
      postedAt: new Date(job.created_at * 1000).toISOString(),
      ingestedAt: new Date().toISOString()
    }));
  }
}
