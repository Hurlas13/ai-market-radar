export interface SyncPipelineResponse {
  ok: boolean;
  message?: string;
  error?: string;
  steps?: Array<{
    id: string;
    label: string;
    ok: boolean;
    status: number;
    error?: string;
  }>;
}

export async function triggerPipelineSync(): Promise<SyncPipelineResponse> {
  try {
    const res = await fetch('/api/sync-pipeline', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    const data = (await res.json()) as SyncPipelineResponse;
    if (!res.ok || !data.ok) {
      return {
        ok: false,
        error: data.error ?? `Sync failed with HTTP ${res.status}.`,
        steps: data.steps,
      };
    }
    return {
      ok: true,
      message:
        data.message ??
        'Triggered 01 Market Radar → 02 Niche Clusterer → 03 Job Scout in n8n.',
      steps: data.steps,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to reach /api/sync-pipeline.',
    };
  }
}
