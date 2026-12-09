-- ============================================================================
-- COMPLETE SUPABASE SETUP: AI MARKET RADAR & AUTONOMOUS JOB HUNTER MVP
-- Includes: Tables, Indexes, RLS Policies, Realtime, and Seed Data
-- ============================================================================

-- 1. TABLES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ai_signals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_platform TEXT NOT NULL, -- 'reddit', 'upwork', 'indiehackers', 'x'
  source_url TEXT UNIQUE NOT NULL,
  raw_title TEXT,
  raw_content TEXT,
  niche_slug TEXT NOT NULL, -- normalized kebab-case key e.g. 'xero-invoice-ocr'
  target_industry TEXT,
  deliverable_type TEXT,
  monetization_model TEXT,
  estimated_value_aud NUMERIC,
  proof_score INT CHECK (proof_score BETWEEN 1 AND 10),
  ai_buildability INT CHECK (ai_buildability BETWEEN 1 AND 10),
  summary TEXT,
  scraped_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ai_niches (
  niche_slug TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  target_industry TEXT,
  signal_count INT DEFAULT 1,
  avg_value_aud NUMERIC,
  avg_proof_score NUMERIC,
  avg_buildability NUMERIC,
  opportunity_score NUMERIC,
  recommended_keywords TEXT[],
  last_seen_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  niche_slug TEXT REFERENCES ai_niches(niche_slug) ON DELETE SET NULL,
  source_url TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  budget_aud NUMERIC,
  win_score INT CHECK (win_score BETWEEN 1 AND 100),
  ai_solvability INT CHECK (ai_solvability BETWEEN 1 AND 100),
  reasoning TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (
    status IN ('new', 'approved', 'applied', 'won', 'in_progress', 'review_ready', 'dismissed')
  ),
  draft_proposal TEXT,
  deliverable_output JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. INDEXES
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_ai_signals_niche_slug ON ai_signals(niche_slug);
CREATE INDEX IF NOT EXISTS idx_ai_signals_scraped_at ON ai_signals(scraped_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_niches_opportunity_score ON ai_niches(opportunity_score DESC);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs(status);
CREATE INDEX IF NOT EXISTS idx_jobs_created_at ON jobs(created_at DESC);

-- 3. ROW LEVEL SECURITY (MVP Personal Dashboard Access)
-- ----------------------------------------------------------------------------
ALTER TABLE ai_signals ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_niches ENABLE ROW LEVEL SECURITY;
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow full access to ai_signals" ON ai_signals;
CREATE POLICY "Allow full access to ai_signals" ON ai_signals
  FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow full access to ai_niches" ON ai_niches;
CREATE POLICY "Allow full access to ai_niches" ON ai_niches
  FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow full access to jobs" ON jobs;
CREATE POLICY "Allow full access to jobs" ON jobs
  FOR ALL USING (true) WITH CHECK (true);

-- 4. REALTIME PUBLICATION
-- ----------------------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'jobs'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE jobs;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'ai_niches'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE ai_niches;
  END IF;
END $$;

-- 5. SEED DATA: CLUSTERED NICHES
-- ----------------------------------------------------------------------------
INSERT INTO ai_niches (
  niche_slug,
  display_name,
  target_industry,
  signal_count,
  avg_value_aud,
  avg_proof_score,
  avg_buildability,
  opportunity_score,
  recommended_keywords,
  last_seen_at
) VALUES
(
  'missed-call-sms-ai-receptionist',
  'Missed-Call SMS & AI Intake Bot',
  'Trades & Field Services',
  7,
  1250,
  9.1,
  9.5,
  196.0,
  ARRAY['missed call sms automation', 'ai receptionist trades', 'twilio n8n lead capture', 'automated quote intake'],
  NOW() - INTERVAL '2 hours'
),
(
  'xero-invoice-ocr-extraction',
  'Supplier PDF Invoice to Xero OCR',
  'Construction & Civil Contractors',
  5,
  1600,
  8.8,
  9.0,
  171.0,
  ARRAY['xero invoice automation', 'pdf ocr n8n', 'automated bookkeeping workflow', 'supplier bill extraction'],
  NOW() - INTERVAL '5 hours'
),
(
  'compliance-expiry-chaser',
  'Subcontractor Licence & Insurance Chaser',
  'Civil & Commercial Builders',
  4,
  1800,
  8.5,
  9.2,
  157.3,
  ARRAY['compliance tracking automation', 'document expiry reminder workflow', 'subcontractor onboarding automation'],
  NOW() - INTERVAL '1 day'
),
(
  'real-estate-lead-qualifier',
  'After-Hours Property Enquiry Qualifier',
  'Real Estate & Property Management',
  3,
  950,
  7.8,
  8.8,
  128.7,
  ARRAY['real estate ai chatbot', 'property enquiry automation', 'crm lead routing n8n'],
  NOW() - INTERVAL '2 days'
)
ON CONFLICT (niche_slug) DO NOTHING;

-- 6. SEED DATA: RAW MARKET SIGNALS
-- ----------------------------------------------------------------------------
INSERT INTO ai_signals (
  source_platform,
  source_url,
  raw_title,
  raw_content,
  niche_slug,
  target_industry,
  deliverable_type,
  monetization_model,
  estimated_value_aud,
  proof_score,
  ai_buildability,
  summary,
  scraped_at
) VALUES
(
  'reddit',
  'https://reddit.com/r/n8n/comments/sample_001/closed_plumber_sms_bot',
  'Closed my 4th local plumber on a $950 setup + $250/mo missed-call SMS workflow',
  'Built an n8n + Twilio + OpenAI webhook that catches missed calls while tradies are under a house, texts the customer back in 10 seconds, books the job details into ServiceM8, and alerts the owner.',
  'missed-call-sms-ai-receptionist',
  'Trades & Field Services',
  'n8n Workflow + Twilio Webhook',
  'Setup + Retainer ($950 + $250/mo)',
  1200,
  9,
  10,
  'Agency owner closed 4 plumbing businesses selling an automated missed-call SMS qualifier wired into ServiceM8 via n8n.',
  NOW() - INTERVAL '3 hours'
),
(
  'upwork',
  'https://upwork.com/jobs/sample_002/xero_supplier_pdf_parser',
  'Completed: Automate supplier PDF invoices from Gmail into Xero bills',
  'Verified client spend $18k+. Needed an n8n workflow watching a dedicated accounts inbox, extracting line items and ABN from PDF attachments, and creating draft bills in Xero.',
  'xero-invoice-ocr-extraction',
  'Construction & Civil Contractors',
  'n8n + Vision LLM + Xero API',
  'Fixed Price ($1,500 AUD)',
  1500,
  10,
  9,
  'Verified Upwork payout for an automated Gmail-to-Xero PDF invoice parser handling multi-page supplier bills.',
  NOW() - INTERVAL '6 hours'
),
(
  'indiehackers',
  'https://indiehackers.com/post/sample_003/subbie_compliance_micro_saas',
  'Hit $4.2k MRR chasing expiring white cards and public liability certs for builders',
  'Started as a simple n8n + Supabase cron job sending automated SMS/email upload links 30, 14, and 3 days before subcontractor insurance expires.',
  'compliance-expiry-chaser',
  'Civil & Commercial Builders',
  'n8n + Supabase Portal',
  'Monthly Retainer / Micro-SaaS',
  1800,
  9,
  9,
  'Founder scaled a subcontractor compliance and insurance expiry chaser to $4.2k MRR starting from an n8n + Supabase workflow.',
  NOW() - INTERVAL '1 day'
),
(
  'x',
  'https://x.com/builder_sample/status/sample_004',
  'Sparkies lose 3-4 jobs a week just from missed calls on site',
  'Sold a $1,300 turnkey AI intake form + missed-call text-back setup to two electrical contractors in Brisbane this week. Zero cold calling, just showed a 60-second Loom demo.',
  'missed-call-sms-ai-receptionist',
  'Trades & Field Services',
  'n8n Intake & SMS Engine',
  'One-Off Setup ($1,300 AUD)',
  1300,
  8,
  10,
  'Two Brisbane electrical contractors bought a $1,300 missed-call text-back and job intake workflow from a Loom demo.',
  NOW() - INTERVAL '14 hours'
)
ON CONFLICT (source_url) DO NOTHING;

-- 7. SEED DATA: SCOUTED JOBS ACROSS EVERY PIPELINE STAGE
-- ----------------------------------------------------------------------------
INSERT INTO jobs (
  niche_slug,
  source_url,
  title,
  description,
  budget_aud,
  win_score,
  ai_solvability,
  reasoning,
  status,
  draft_proposal,
  deliverable_output,
  created_at
) VALUES
(
  'missed-call-sms-ai-receptionist',
  'https://upwork.com/jobs/~01sample_new_001',
  'Build n8n + Twilio Missed-Call SMS & Job Intake Bot for Plumbing Company',
  'We run a 6-van plumbing crew in QLD and miss calls while on jobs. Looking for someone to build an n8n workflow connected to Twilio that texts callers back immediately, asks for suburb + issue + urgency, and pushes structured lead data to our CRM webhook.',
  1100,
  92,
  96,
  'Exact match for proven trade intake architecture; high budget, clear webhook specs, and 95%+ deliverable via pre-built n8n JSON.',
  'new',
  'Hi there — I build missed-call SMS and automated job-intake systems specifically for Australian trade crews using n8n and Twilio. I already have a battle-tested workflow that replies within 5 seconds of a missed call, captures suburb, fault type, and urgency via conversational SMS, and pushes a clean JSON payload straight to your CRM webhook. I can have this wired up and tested against your Twilio number inside 48 hours. Happy to share a quick demo flow if you want to take a look.',
  NULL,
  NOW() - INTERVAL '25 minutes'
),
(
  'xero-invoice-ocr-extraction',
  'https://upwork.com/jobs/~01sample_new_002',
  'Automate Supplier Invoice Extraction from Gmail into Xero Draft Bills',
  'We receive ~150 PDF supplier invoices per month via email. Need an automation that extracts supplier name, invoice number, date, GST, and line items, checks for duplicate invoice numbers, and creates a Draft Bill in Xero.',
  1450,
  86,
  91,
  'Strong budget and well-defined input/output schema (Gmail PDF to Xero API). Deduplication + OCR extraction is 100% automatable in n8n.',
  'new',
  'I specialize in n8n + Xero document pipelines and can build this end-to-end with built-in duplicate invoice protection. My setup watches your accounts inbox, extracts structured line items and GST totals using vision-capable LLM parsing (no brittle regex templates that break when suppliers change layouts), checks Xero for existing invoice numbers, and creates a verified Draft Bill with the PDF attached. Ready to start immediately.',
  NULL,
  NOW() - INTERVAL '1 hour'
),
(
  'compliance-expiry-chaser',
  'https://upwork.com/jobs/~01sample_applied_003',
  'Automated Subcontractor Insurance & Licence Expiry Reminder System',
  'Need an automated workflow using Supabase and n8n that tracks subcontractor Public Liability and White Card expiry dates, sends automated reminder emails at 30/14/7 days, and lets subbies upload renewed PDFs without logging in.',
  1750,
  88,
  94,
  'Proposal submitted; direct stack match (Supabase + n8n) with high margin and zero external dependencies.',
  'applied',
  'I have built this exact Supabase + n8n compliance engine for civil and trade contractors. Subcontractors get a magic upload link (zero passwords to forget) 30, 14, and 7 days before expiry—when they upload the new certificate, an AI check validates the expiry date and updates Supabase automatically. Can deploy the database schema and n8n workflows this week.',
  NULL,
  NOW() - INTERVAL '6 hours'
),
(
  'real-estate-lead-qualifier',
  'https://upwork.com/jobs/~01sample_progress_004',
  'n8n Webhook Router for Realestate.com.au Enquiry Emails to HubSpot',
  'Parse incoming property enquiry emails, classify buyer vs tenant vs appraisal lead using OpenAI, and upsert contacts + deals in HubSpot with Slack alerts.',
  850,
  84,
  95,
  'Client awarded contract; worker agent currently generating the n8n JSON workflow and HubSpot field mapping.',
  'in_progress',
  'I can wire up an IMAP/Gmail trigger in n8n that parses enquiry emails, classifies intent (buyer, tenant, or appraisal) with structured JSON output, and upserts clean contact and deal records into HubSpot with instant Slack notifications.',
  NULL,
  NOW() - INTERVAL '1 day'
),
(
  'missed-call-sms-ai-receptionist',
  'https://upwork.com/jobs/~01sample_ready_005',
  'Webhook Lead Qualifier & Instant SMS Alert for Roofing Contractor',
  'Connect our website quote form webhook to n8n, score lead urgency with AI, send an instant SMS confirmation to the homeowner, and alert our estimator.',
  900,
  91,
  98,
  'Worker agent completed the n8n workflow JSON and setup guide. Ready for final 10% human review before delivery.',
  'review_ready',
  'I can connect your form webhook to n8n so every roofing enquiry is scored for urgency, receives an immediate branded SMS confirmation, and pings your estimator with a structured summary.',
  '{
    "summary": "Complete 5-node n8n workflow JSON + deployment checklist for Roofing Lead Qualifier.",
    "setup_steps": [
      "Import workflow JSON into n8n and copy the Production Webhook URL into your website form.",
      "Bind OpenAI and Twilio credentials in nodes 2 and 4.",
      "Set ESTIMATOR_PHONE environment variable and run a test payload."
    ],
    "n8n_workflow_json": {
      "name": "Roofing Lead Qualifier & SMS Alert",
      "nodes": [
        { "name": "Form Webhook", "type": "n8n-nodes-base.webhook", "parameters": { "path": "roofing-lead", "httpMethod": "POST" } },
        { "name": "AI Urgency Scorer", "type": "@n8n/n8n-nodes-langchain.openAi", "parameters": { "model": "gpt-4o-mini" } },
        { "name": "Send Homeowner SMS", "type": "n8n-nodes-base.twilio", "parameters": { "operation": "send" } },
        { "name": "Alert Estimator SMS", "type": "n8n-nodes-base.twilio", "parameters": { "operation": "send" } }
      ]
    }
  }'::jsonb,
  NOW() - INTERVAL '2 days'
),
(
  NULL,
  'https://upwork.com/jobs/~01sample_dismissed_006',
  'Cold Call 500 Local Businesses to Sell AI Chatbots (Commission Only)',
  'Looking for someone to manually cold call 500 businesses per week on the phone. Commission only, no base pay.',
  0,
  12,
  10,
  'Filtered out: requires manual cold calling and $0 guaranteed budget.',
  'dismissed',
  '',
  NULL,
  NOW() - INTERVAL '3 days'
)
ON CONFLICT (source_url) DO NOTHING;
