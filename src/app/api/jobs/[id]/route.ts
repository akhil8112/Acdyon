import { NextRequest, NextResponse } from 'next/server';
import { store } from '@/lib/store';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id;
    
    // Safely retrieve the job from the store
    const allJobs = typeof store.getAllJobs === 'function' 
      ? store.getAllJobs() 
      : (typeof store.getJobs === 'function' ? store.getJobs() : store.jobs || []);
      
    const job = allJobs.find((j: any) => j.externalId === id);

    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    return NextResponse.json(job);
  } catch (error) {
    console.error(`Error fetching job ${params.id}:`, error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
