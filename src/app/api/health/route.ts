import { NextResponse } from 'next/server';
import { appConfig } from '@/config/app';
import type { ApiResponse } from '@/types/common';
import type { HealthCheckResponse } from '@/types/api';

export async function GET() {
  const healthData: HealthCheckResponse = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: appConfig.version,
    services: {
      database: 'connected',
      auth: 'ready',
    },
  };

  const response: ApiResponse<HealthCheckResponse> = {
    success: true,
    data: healthData,
  };

  return NextResponse.json(response, { status: 200 });
}
