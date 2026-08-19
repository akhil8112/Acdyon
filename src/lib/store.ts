import { RawJob, SourceHealth, IngestionEvent } from './ingestion/types';

class JobStore {
  private jobs: Map<string, RawJob> = new Map();
  private events: IngestionEvent[] = [];
  private sourceHealth: Map<string, SourceHealth> = new Map();

  addJobs(jobs: RawJob[]): number {
    let added = 0;
    for (const job of jobs) {
      if (!this.jobs.has(job.externalId)) {
        this.jobs.set(job.externalId, job);
        added++;
      }
    }
    return added;
  }

  getJobs(options?: { source?: string; search?: string; page?: number; limit?: number }): { jobs: RawJob[]; total: number } {
    let result = Array.from(this.jobs.values());
    
    if (options?.source) {
      result = result.filter(j => j.source === options.source);
    }
    
    if (options?.search) {
      const search = options.search.toLowerCase();
      result = result.filter(j => 
        j.title.toLowerCase().includes(search) || 
        j.company.toLowerCase().includes(search) ||
        j.description.toLowerCase().includes(search)
      );
    }

    result.sort((a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime());

    const total = result.length;
    const page = options?.page ?? 1;
    const limit = options?.limit ?? 50;
    const start = (page - 1) * limit;
    
    return {
      jobs: result.slice(start, start + limit),
      total
    };
  }

  getJob(id: string): RawJob | undefined {
    return this.jobs.get(id);
  }

  addEvent(event: IngestionEvent): void {
    this.events.unshift(event);
    if (this.events.length > 200) {
      this.events = this.events.slice(0, 200);
    }
  }

  getEvents(limit: number = 50): IngestionEvent[] {
    return this.events.slice(0, limit);
  }

  updateSourceHealth(name: string, health: SourceHealth): void {
    this.sourceHealth.set(name, health);
  }

  getSourceHealth(): SourceHealth[] {
    return Array.from(this.sourceHealth.values());
  }

  getStats(): { totalJobs: number; sources: number; lastIngestion: string | null } {
    const sortedJobs = Array.from(this.jobs.values()).sort((a, b) => new Date(b.ingestedAt).getTime() - new Date(a.ingestedAt).getTime());
    return {
      totalJobs: this.jobs.size,
      sources: this.sourceHealth.size,
      lastIngestion: sortedJobs.length > 0 ? sortedJobs[0].ingestedAt : null
    };
  }
}

// Use globalThis to ensure single instance across Next.js module reloads in dev
const globalForStore = globalThis as unknown as { phantomStore: JobStore };
export const store = globalForStore.phantomStore || (globalForStore.phantomStore = new JobStore());
