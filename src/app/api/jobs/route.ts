import { NextRequest, NextResponse } from 'next/server';
import { store } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const source = searchParams.get('source') || undefined;
    const search = searchParams.get('search') || undefined;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);

    const { jobs, total } = store.getJobs({ source, search, page, limit });
    const totalPages = Math.ceil(total / limit);

    return NextResponse.json(
      { jobs, total, page, totalPages },
      { headers: { 'Cache-Control': 'no-cache' } }
    );
  } catch (error) {
    console.error('[phantom] Error fetching jobs:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
