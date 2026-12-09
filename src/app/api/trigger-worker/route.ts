import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

interface TriggerWorkerBody {
  job_id?: unknown;
}

function getConfiguredSecret(value: string | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.toLowerCase().startsWith('your-')) {
    return null;
  }
  return trimmed;
}

function isPlaceholderUrl(value: string | undefined): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  return (
    trimmed.includes('your-n8n-instance') ||
    trimmed.includes('example.com')
  );
}

export async function POST(request: Request) {
  try {
    let body: TriggerWorkerBody;
    try {
      body = (await request.json()) as TriggerWorkerBody;
    } catch {
      return NextResponse.json(
        { ok: false, code: 'INVALID_JSON', error: 'Request body must be valid JSON.' },
        { status: 400 }
      );
    }

    const jobId = typeof body.job_id === 'string' ? body.job_id.trim() : '';
    if (!jobId) {
      return NextResponse.json(
        { ok: false, code: 'MISSING_JOB_ID', error: 'job_id is required.' },
        { status: 400 }
      );
    }

    // Strictly server-side env var (never NEXT_PUBLIC_)
    const webhookUrl = process.env.N8N_WORKER_WEBHOOK_URL;
    const webhookSecret = getConfiguredSecret(process.env.N8N_WEBHOOK_SECRET);

    // Verify or enrich job context from Supabase if server credentials are present
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
    const supabaseKey =
      getConfiguredSecret(process.env.SUPABASE_SERVICE_ROLE_KEY) ??
      getConfiguredSecret(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

    let jobRecord: Record<string, unknown> | null = null;
    if (
      supabaseUrl &&
      supabaseKey &&
      !supabaseUrl.includes('your-project')
    ) {
      const supabase = createClient(supabaseUrl, supabaseKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });

      const { data, error } = await supabase
        .from('jobs')
        .select('*')
        .eq('id', jobId)
        .maybeSingle();

      if (error) {
        return NextResponse.json(
          {
            ok: false,
            code: 'SUPABASE_LOOKUP_FAILED',
            error: `Supabase lookup error: ${error.message}`,
          },
          { status: 500 }
        );
      }

      if (!data) {
        return NextResponse.json(
          { ok: false, code: 'JOB_NOT_FOUND', error: `Job ${jobId} was not found.` },
          { status: 404 }
        );
      }

      if (data.status !== 'won') {
        const { error: updateError } = await supabase
          .from('jobs')
          .update({ status: 'won' })
          .eq('id', jobId);

        if (updateError) {
          return NextResponse.json(
            {
              ok: false,
              code: 'SUPABASE_UPDATE_FAILED',
              error: `Supabase status update error: ${updateError.message}`,
            },
            { status: 500 }
          );
        }
      }

      jobRecord = data as Record<string, unknown>;
    }

    if (isPlaceholderUrl(webhookUrl)) {
      return NextResponse.json(
        {
          ok: false,
          code: 'WEBHOOK_NOT_CONFIGURED',
          error:
            'N8N_WORKER_WEBHOOK_URL is not configured on the server. Add it to .env.local and restart Next.js.',
        },
        { status: 503 }
      );
    }

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (webhookSecret) {
        headers['x-webhook-secret'] = webhookSecret;
      }

      const upstream = await fetch(webhookUrl as string, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          job_id: jobId,
          job: jobRecord,
          triggered_at: new Date().toISOString(),
        }),
        signal: AbortSignal.timeout(15000),
      });

      if (!upstream.ok) {
        const responseText = await upstream.text().catch(() => '');
        return NextResponse.json(
          {
            ok: false,
            code: 'N8N_UPSTREAM_ERROR',
            error: `n8n worker returned HTTP ${upstream.status}${responseText ? `: ${responseText.slice(0, 200)}` : ''}`,
          },
          { status: 502 }
        );
      }

      let upstreamData: unknown = null;
      const contentType = upstream.headers.get('content-type') ?? '';
      if (contentType.includes('application/json')) {
        upstreamData = await upstream.json().catch(() => null);
      }

      return NextResponse.json({
        ok: true,
        message: 'n8n Worker Agent triggered. Watch status transition to In Progress and Review Ready.',
        upstream: upstreamData,
      });
    } catch (err) {
      return NextResponse.json(
        {
          ok: false,
          code: 'N8N_UNREACHABLE',
          error:
            err instanceof Error
              ? `Failed to reach n8n webhook: ${err.message}`
              : 'Failed to reach n8n webhook.',
        },
        { status: 502 }
      );
    }
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        code: 'INTERNAL_SERVER_ERROR',
        error: err instanceof Error ? err.message : 'Unexpected server error in /api/trigger-worker.',
      },
      { status: 500 }
    );
  }
}
