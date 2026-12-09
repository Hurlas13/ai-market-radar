import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

interface SyncStepResult {
  id: string;
  label: string;
  webhook: string;
  ok: boolean;
  status: number;
  error?: string;
}

function getConfiguredSecret(value: string | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.toLowerCase().startsWith('your-')) {
    return null;
  }
  return trimmed;
}

function resolveN8nBaseUrl(): string {
  const host = process.env.N8N_HOST?.trim();
  if (host && !host.includes('your-n8n-instance') && !host.includes('example.com')) {
    return host.replace(/\/+$/, '');
  }

  const workerUrl = process.env.N8N_WORKER_WEBHOOK_URL?.trim();
  if (
    workerUrl &&
    !workerUrl.includes('your-n8n-instance') &&
    !workerUrl.includes('example.com')
  ) {
    try {
      return new URL(workerUrl).origin;
    } catch {
      // Fallback below
    }
  }

  return 'http://localhost:5678';
}

const PIPELINE_STEPS = [
  { id: '01', label: 'Market Radar Scraper', path: '/webhook/run-market-radar' },
  { id: '02', label: 'Niche Clusterer', path: '/webhook/run-niche-clusterer' },
  { id: '03', label: 'Job Scout & Scorer', path: '/webhook/run-job-scout' },
] as const;

export async function POST() {
  const baseUrl = resolveN8nBaseUrl();
  const webhookSecret = getConfiguredSecret(process.env.N8N_WEBHOOK_SECRET);
  const results: SyncStepResult[] = [];

  for (const step of PIPELINE_STEPS) {
    const url = `${baseUrl}${step.path}`;
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (webhookSecret) {
        headers['x-webhook-secret'] = webhookSecret;
      }

      const upstream = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          source: 'dashboard-sync',
          triggered_at: new Date().toISOString(),
        }),
        signal: AbortSignal.timeout(15000),
      });

      if (!upstream.ok) {
        const text = await upstream.text().catch(() => '');
        results.push({
          id: step.id,
          label: step.label,
          webhook: step.path,
          ok: false,
          status: upstream.status,
          error: `HTTP ${upstream.status}${text ? `: ${text.slice(0, 160)}` : ''}`,
        });
      } else {
        results.push({
          id: step.id,
          label: step.label,
          webhook: step.path,
          ok: true,
          status: upstream.status,
        });
      }
    } catch (err) {
      results.push({
        id: step.id,
        label: step.label,
        webhook: step.path,
        ok: false,
        status: 502,
        error: err instanceof Error ? err.message : 'Failed to reach n8n webhook.',
      });
    }
  }

  const failed = results.filter((r) => !r.ok);
  if (failed.length > 0) {
    return NextResponse.json(
      {
        ok: false,
        error: `Pipeline sync failed on ${failed.map((f) => `${f.id} (${f.error})`).join('; ')}`,
        steps: results,
      },
      { status: 502 }
    );
  }

  return NextResponse.json({
    ok: true,
    message: 'Triggered 01 Market Radar → 02 Niche Clusterer → 03 Job Scout in n8n.',
    steps: results,
  });
}
