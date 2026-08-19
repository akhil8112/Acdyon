import { ArbeitnowAdapter } from './adapters/arbeitnow-adapter';
import { TheMuseAdapter } from './adapters/themuse-adapter';
import { JobicyAdapter } from './adapters/jobicy-adapter';
import { BaseAdapter } from './adapters/base-adapter';
import { store } from '../store';
import crypto from 'crypto';

const generateId = () => crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2);

export class Orchestrator {
  private primaryAdapter: BaseAdapter;
  private secondaryAdapters: BaseAdapter[];
  private allAdapters: BaseAdapter[];

  constructor() {
    this.primaryAdapter = new ArbeitnowAdapter();
    this.secondaryAdapters = [new TheMuseAdapter(), new JobicyAdapter()];
    this.allAdapters = [this.primaryAdapter, ...this.secondaryAdapters];
  }

  async runIngestion() {
    const runId = generateId();
    console.log(`[phantom] Starting ingestion run ${runId}`);
    
    const result = await this.executeAdapter(this.primaryAdapter);
    
    if (!result.success || this.primaryAdapter.getHealth().circuitState === 'open') {
      console.log(`[phantom] Primary adapter failed or circuit open. Falling back to secondary sources.`);
      store.addEvent({
        id: generateId(),
        timestamp: new Date().toISOString(),
        type: 'fallback_activated',
        source: 'Orchestrator',
        message: 'Primary source failed, activating fallback sources',
      });

      for (const adapter of this.secondaryAdapters) {
        await this.executeAdapter(adapter);
      }
    }

    this.updateHealthStore();
  }

  private async executeAdapter(adapter: BaseAdapter) {
    store.addEvent({
      id: generateId(),
      timestamp: new Date().toISOString(),
      type: 'fetch_start',
      source: adapter.name,
      message: `Starting fetch from ${adapter.name}`,
    });

    const result = await adapter.ingest();

    if (result.success) {
      const newJobs = store.addJobs(result.jobs);
      store.addEvent({
        id: generateId(),
        timestamp: new Date().toISOString(),
        type: 'fetch_success',
        source: adapter.name,
        message: `Fetched ${result.jobs.length} valid jobs from ${adapter.name}. Added ${newJobs} new.`,
      });
    } else {
      store.addEvent({
        id: generateId(),
        timestamp: new Date().toISOString(),
        type: 'fetch_error',
        source: adapter.name,
        message: `Failed to fetch from ${adapter.name}: ${result.error}`,
      });
    }

    return result;
  }

  private updateHealthStore() {
    for (const adapter of this.allAdapters) {
      store.updateSourceHealth(adapter.name, adapter.getHealth());
    }
  }

  getStatus() {
    return {
      health: this.allAdapters.map(a => a.getHealth()),
      recentEvents: store.getEvents(100),
      stats: store.getStats()
    };
  }
}

const globalForOrch = globalThis as unknown as { phantomOrchestrator: Orchestrator };
export const orchestrator = globalForOrch.phantomOrchestrator || (globalForOrch.phantomOrchestrator = new Orchestrator());
