export type SourcePlatform = 'reddit' | 'upwork' | 'indiehackers' | 'x' | string;

export type JobStatus =
  | 'new'
  | 'approved'
  | 'applied'
  | 'won'
  | 'in_progress'
  | 'review_ready'
  | 'dismissed';

export interface DeliverableFile {
  path: string;
  content: string;
  language?: string;
}

export interface DeliverableOutput {
  summary?: string;
  deliverable_type?: string;
  setup_steps?: string[];
  n8n_workflow_json?: Record<string, unknown>;
  files?: DeliverableFile[];
  document_markdown?: string;
  client_handoff_message?: string;
  generated_at?: string;
  [key: string]: unknown;
}

export interface AiSignal {
  id: string;
  source_platform: SourcePlatform;
  source_url: string;
  raw_title: string | null;
  raw_content: string | null;
  niche_slug: string;
  target_industry: string | null;
  deliverable_type: string | null;
  monetization_model: string | null;
  estimated_value_aud: number | null;
  proof_score: number | null;
  ai_buildability: number | null;
  summary: string | null;
  scraped_at: string;
}

export interface AiNiche {
  niche_slug: string;
  display_name: string;
  target_industry: string | null;
  signal_count: number;
  avg_value_aud: number | null;
  avg_proof_score: number | null;
  avg_buildability: number | null;
  opportunity_score: number | null;
  recommended_keywords: string[] | null;
  last_seen_at: string;
}

export interface Job {
  id: string;
  niche_slug: string | null;
  source_url: string;
  title: string;
  description: string | null;
  budget_aud: number | null;
  win_score: number | null;
  ai_solvability: number | null;
  reasoning: string | null;
  status: JobStatus;
  draft_proposal: string | null;
  deliverable_output: DeliverableOutput | null;
  created_at: string;
}
