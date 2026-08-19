import { RawJob } from '../types';

export function validateJob(data: any): { valid: boolean; errors: string[]; job?: RawJob } {
  const errors: string[] = [];
  
  if (!data || typeof data !== 'object') {
    return { valid: false, errors: ['Job data is invalid or null'] };
  }

  const requiredFields = ['externalId', 'source', 'title', 'company', 'description', 'url', 'postedAt'];
  
  for (const field of requiredFields) {
    if (data[field] === undefined || data[field] === null || data[field] === '') {
      errors.push(`Missing required field: ${field}`);
    }
  }

  if (data.remote !== undefined && typeof data.remote !== 'boolean') {
    errors.push(`Field 'remote' must be a boolean`);
  }

  if (data.tags !== undefined && !Array.isArray(data.tags)) {
    errors.push(`Field 'tags' must be an array`);
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  const job: RawJob = {
    externalId: String(data.externalId),
    source: String(data.source),
    title: String(data.title),
    company: String(data.company),
    location: data.location ? String(data.location) : 'Remote',
    description: String(data.description),
    url: String(data.url),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    salary: data.salary ? String(data.salary) : undefined,
    remote: Boolean(data.remote),
    postedAt: String(data.postedAt),
    ingestedAt: data.ingestedAt ? String(data.ingestedAt) : new Date().toISOString()
  };

  return { valid: true, errors: [], job };
}
