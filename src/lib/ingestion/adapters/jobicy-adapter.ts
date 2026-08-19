import { BaseAdapter } from './base-adapter';

export class JobicyAdapter extends BaseAdapter {
  name = 'Jobicy';
  baseUrl = 'https://jobicy.com/api/v2/remote-jobs';

  constructor() {
    super({ maxRequestsPerMinute: 10, failureThreshold: 3 });
  }

  protected async fetchRaw(): Promise<any> {
    const response = await this.fetchWithHeaders(this.baseUrl);
    if (!response.ok) {
      throw new Error(`Jobicy API error: ${response.status} ${response.statusText}`);
    }
    return response.json();
  }

  protected parseResponse(raw: any): any[] {
    if (!raw || !Array.isArray(raw.jobs)) return [];
    
    return raw.jobs.map((job: any) => {
      let salary = undefined;
      if (job.annualSalaryMin && job.annualSalaryMax) {
        salary = `${job.salaryCurrency} ${job.annualSalaryMin} - ${job.annualSalaryMax}`;
      }
      
      return {
        externalId: String(job.id),
        source: this.name,
        title: job.jobTitle,
        company: job.companyName,
        location: job.jobGeo || 'Anywhere',
        description: job.jobDescription,
        url: job.url,
        tags: [job.jobType, job.jobIndustry].filter(Boolean),
        salary,
        remote: true, // Jobicy is exclusively remote jobs
        postedAt: job.pubDate || new Date().toISOString(),
        ingestedAt: new Date().toISOString()
      };
    });
  }
}
