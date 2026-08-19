import { NextRequest, NextResponse } from 'next/server';

const startTime = Date.now();

export async function GET(request: NextRequest) {
  return NextResponse.json({
    status: 'ok',
    uptime: Math.floor((Date.now() - startTime) / 1000),
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
}
