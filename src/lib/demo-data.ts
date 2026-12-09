import type { AiNiche, AiSignal, Job } from '@/types/database';

const now = Date.now();
const hoursAgo = (h: number) => new Date(now - h * 3600 * 1000).toISOString();
const minsAgo = (m: number) => new Date(now - m * 60 * 1000).toISOString();

export const DEMO_NICHES: AiNiche[] = [
  {
    niche_slug: 'missed-call-sms-ai-receptionist',
    display_name: 'Missed-Call SMS & AI Intake Bot',
    target_industry: 'Trades & Field Services',
    signal_count: 7,
    avg_value_aud: 1250,
    avg_proof_score: 9.1,
    avg_buildability: 9.5,
    opportunity_score: 196.0,
    recommended_keywords: [
      'missed call sms automation',
      'ai receptionist trades',
      'twilio n8n lead capture',
      'automated quote intake',
    ],
    last_seen_at: hoursAgo(2),
  },
  {
    niche_slug: 'xero-invoice-ocr-extraction',
    display_name: 'Supplier PDF Invoice to Xero OCR',
    target_industry: 'Construction & Civil Contractors',
    signal_count: 5,
    avg_value_aud: 1600,
    avg_proof_score: 8.8,
    avg_buildability: 9.0,
    opportunity_score: 171.0,
    recommended_keywords: [
      'xero invoice automation',
      'pdf ocr n8n',
      'automated bookkeeping workflow',
      'supplier bill extraction',
    ],
    last_seen_at: hoursAgo(5),
  },
  {
    niche_slug: 'compliance-expiry-chaser',
    display_name: 'Subcontractor Licence & Insurance Chaser',
    target_industry: 'Civil & Commercial Builders',
    signal_count: 4,
    avg_value_aud: 1800,
    avg_proof_score: 8.5,
    avg_buildability: 9.2,
    opportunity_score: 157.3,
    recommended_keywords: [
      'compliance tracking automation',
      'document expiry reminder workflow',
      'subcontractor onboarding automation',
    ],
    last_seen_at: hoursAgo(24),
  },
  {
    niche_slug: 'real-estate-lead-qualifier',
    display_name: 'After-Hours Property Enquiry Qualifier',
    target_industry: 'Real Estate & Property Management',
    signal_count: 3,
    avg_value_aud: 950,
    avg_proof_score: 7.8,
    avg_buildability: 8.8,
    opportunity_score: 128.7,
    recommended_keywords: [
      'real estate ai chatbot',
      'property enquiry automation',
      'crm lead routing n8n',
    ],
    last_seen_at: hoursAgo(48),
  },
];

export const DEMO_SIGNALS: AiSignal[] = [
  {
    id: '00000000-0000-4000-8000-000000000101',
    source_platform: 'reddit',
    source_url: 'https://reddit.com/r/n8n/comments/sample_001/closed_plumber_sms_bot',
    raw_title: 'Closed my 4th local plumber on a $950 setup + $250/mo missed-call SMS workflow',
    raw_content:
      'Built an n8n + Twilio + OpenAI webhook that catches missed calls while tradies are under a house, texts the customer back in 10 seconds, books the job details into ServiceM8, and alerts the owner.',
    niche_slug: 'missed-call-sms-ai-receptionist',
    target_industry: 'Trades & Field Services',
    deliverable_type: 'n8n Workflow + Twilio Webhook',
    monetization_model: 'Setup + Retainer ($950 + $250/mo)',
    estimated_value_aud: 1200,
    proof_score: 9,
    ai_buildability: 10,
    summary:
      'Agency owner closed 4 plumbing businesses selling an automated missed-call SMS qualifier wired into ServiceM8 via n8n.',
    scraped_at: hoursAgo(3),
  },
  {
    id: '00000000-0000-4000-8000-000000000102',
    source_platform: 'upwork',
    source_url: 'https://upwork.com/jobs/sample_002/xero_supplier_pdf_parser',
    raw_title: 'Completed: Automate supplier PDF invoices from Gmail into Xero bills',
    raw_content:
      'Verified client spend $18k+. Needed an n8n workflow watching a dedicated accounts inbox, extracting line items and ABN from PDF attachments, and creating draft bills in Xero.',
    niche_slug: 'xero-invoice-ocr-extraction',
    target_industry: 'Construction & Civil Contractors',
    deliverable_type: 'n8n + Vision LLM + Xero API',
    monetization_model: 'Fixed Price ($1,500 AUD)',
    estimated_value_aud: 1500,
    proof_score: 10,
    ai_buildability: 9,
    summary:
      'Verified Upwork payout for an automated Gmail-to-Xero PDF invoice parser handling multi-page supplier bills.',
    scraped_at: hoursAgo(6),
  },
  {
    id: '00000000-0000-4000-8000-000000000103',
    source_platform: 'indiehackers',
    source_url: 'https://indiehackers.com/post/sample_003/subbie_compliance_micro_saas',
    raw_title: 'Hit $4.2k MRR chasing expiring white cards and public liability certs for builders',
    raw_content:
      'Started as a simple n8n + Supabase cron job sending automated SMS/email upload links 30, 14, and 3 days before subcontractor insurance expires.',
    niche_slug: 'compliance-expiry-chaser',
    target_industry: 'Civil & Commercial Builders',
    deliverable_type: 'n8n + Supabase Portal',
    monetization_model: 'Monthly Retainer / Micro-SaaS',
    estimated_value_aud: 1800,
    proof_score: 9,
    ai_buildability: 9,
    summary:
      'Founder scaled a subcontractor compliance and insurance expiry chaser to $4.2k MRR starting from an n8n + Supabase workflow.',
    scraped_at: hoursAgo(24),
  },
  {
    id: '00000000-0000-4000-8000-000000000104',
    source_platform: 'x',
    source_url: 'https://x.com/builder_sample/status/sample_004',
    raw_title: 'Sparkies lose 3-4 jobs a week just from missed calls on site',
    raw_content:
      'Sold a $1,300 turnkey AI intake form + missed-call text-back setup to two electrical contractors in Brisbane this week. Zero cold calling, just showed a 60-second Loom demo.',
    niche_slug: 'missed-call-sms-ai-receptionist',
    target_industry: 'Trades & Field Services',
    deliverable_type: 'n8n Intake & SMS Engine',
    monetization_model: 'One-Off Setup ($1,300 AUD)',
    estimated_value_aud: 1300,
    proof_score: 8,
    ai_buildability: 10,
    summary:
      'Two Brisbane electrical contractors bought a $1,300 missed-call text-back and job intake workflow from a Loom demo.',
    scraped_at: hoursAgo(14),
  },
];

export const DEMO_JOBS: Job[] = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    niche_slug: 'missed-call-sms-ai-receptionist',
    source_url: 'https://upwork.com/jobs/~01sample_new_001',
    title: 'Build n8n + Twilio Missed-Call SMS & Job Intake Bot for Plumbing Company',
    description:
      'We run a 6-van plumbing crew in QLD and miss calls while on jobs. Looking for someone to build an n8n workflow connected to Twilio that texts callers back immediately, asks for suburb + issue + urgency, and pushes structured lead data to our CRM webhook.',
    budget_aud: 1100,
    win_score: 92,
    ai_solvability: 96,
    reasoning:
      'Exact match for proven trade intake architecture; high budget, clear webhook specs, and 95%+ deliverable via pre-built n8n JSON.',
    status: 'new',
    draft_proposal:
      'Hi there — I build missed-call SMS and automated job-intake systems specifically for Australian trade crews using n8n and Twilio. I already have a battle-tested workflow that replies within 5 seconds of a missed call, captures suburb, fault type, and urgency via conversational SMS, and pushes a clean JSON payload straight to your CRM webhook. I can have this wired up and tested against your Twilio number inside 48 hours. Happy to share a quick demo flow if you want to take a look.',
    deliverable_output: null,
    created_at: minsAgo(25),
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    niche_slug: 'xero-invoice-ocr-extraction',
    source_url: 'https://upwork.com/jobs/~01sample_new_002',
    title: 'Automate Supplier Invoice Extraction from Gmail into Xero Draft Bills',
    description:
      'We receive ~150 PDF supplier invoices per month via email. Need an automation that extracts supplier name, invoice number, date, GST, and line items, checks for duplicate invoice numbers, and creates a Draft Bill in Xero.',
    budget_aud: 1450,
    win_score: 86,
    ai_solvability: 91,
    reasoning:
      'Strong budget and well-defined input/output schema (Gmail PDF to Xero API). Deduplication + OCR extraction is 100% automatable in n8n.',
    status: 'new',
    draft_proposal:
      'I specialize in n8n + Xero document pipelines and can build this end-to-end with built-in duplicate invoice protection. My setup watches your accounts inbox, extracts structured line items and GST totals using vision-capable LLM parsing (no brittle regex templates that break when suppliers change layouts), checks Xero for existing invoice numbers, and creates a verified Draft Bill with the PDF attached. Ready to start immediately.',
    deliverable_output: null,
    created_at: hoursAgo(1),
  },
  {
    id: '00000000-0000-4000-8000-000000000003',
    niche_slug: 'compliance-expiry-chaser',
    source_url: 'https://upwork.com/jobs/~01sample_applied_003',
    title: 'Automated Subcontractor Insurance & Licence Expiry Reminder System',
    description:
      'Need an automated workflow using Supabase and n8n that tracks subcontractor Public Liability and White Card expiry dates, sends automated reminder emails at 30/14/7 days, and lets subbies upload renewed PDFs without logging in.',
    budget_aud: 1750,
    win_score: 88,
    ai_solvability: 94,
    reasoning:
      'Proposal submitted; direct stack match (Supabase + n8n) with high margin and zero external dependencies.',
    status: 'applied',
    draft_proposal:
      'I have built this exact Supabase + n8n compliance engine for civil and trade contractors. Subcontractors get a magic upload link (zero passwords to forget) 30, 14, and 7 days before expiry—when they upload the new certificate, an AI check validates the expiry date and updates Supabase automatically. Can deploy the database schema and n8n workflows this week.',
    deliverable_output: null,
    created_at: hoursAgo(6),
  },
  {
    id: '00000000-0000-4000-8000-000000000004',
    niche_slug: 'real-estate-lead-qualifier',
    source_url: 'https://upwork.com/jobs/~01sample_progress_004',
    title: 'n8n Webhook Router for Realestate.com.au Enquiry Emails to HubSpot',
    description:
      'Parse incoming property enquiry emails, classify buyer vs tenant vs appraisal lead using OpenAI, and upsert contacts + deals in HubSpot with Slack alerts.',
    budget_aud: 850,
    win_score: 84,
    ai_solvability: 95,
    reasoning:
      'Client awarded contract; worker agent currently generating the n8n JSON workflow and HubSpot field mapping.',
    status: 'in_progress',
    draft_proposal:
      'I can wire up an IMAP/Gmail trigger in n8n that parses enquiry emails, classifies intent (buyer, tenant, or appraisal) with structured JSON output, and upserts clean contact and deal records into HubSpot with instant Slack notifications.',
    deliverable_output: null,
    created_at: hoursAgo(24),
  },
  {
    id: '00000000-0000-4000-8000-000000000005',
    niche_slug: 'missed-call-sms-ai-receptionist',
    source_url: 'https://upwork.com/jobs/~01sample_ready_005',
    title: 'Webhook Lead Qualifier & Instant SMS Alert for Roofing Contractor',
    description:
      'Connect our website quote form webhook to n8n, score lead urgency with AI, send an instant SMS confirmation to the homeowner, and alert our estimator.',
    budget_aud: 900,
    win_score: 91,
    ai_solvability: 98,
    reasoning:
      'Worker agent completed the n8n workflow JSON and setup guide. Ready for final 10% human review before delivery.',
    status: 'review_ready',
    draft_proposal:
      'I can connect your form webhook to n8n so every roofing enquiry is scored for urgency, receives an immediate branded SMS confirmation, and pings your estimator with a structured summary.',
    deliverable_output: {
      summary: 'Complete 5-node n8n workflow JSON + deployment checklist for Roofing Lead Qualifier.',
      setup_steps: [
        'Import workflow JSON into n8n and copy the Production Webhook URL into your website form.',
        'Bind OpenAI and Twilio credentials in nodes 2 and 4.',
        'Set ESTIMATOR_PHONE environment variable and run a test payload.',
      ],
      n8n_workflow_json: {
        name: 'Roofing Lead Qualifier & SMS Alert',
        nodes: [
          {
            name: 'Form Webhook',
            type: 'n8n-nodes-base.webhook',
            parameters: { path: 'roofing-lead', httpMethod: 'POST' },
          },
          {
            name: 'AI Urgency Scorer',
            type: '@n8n/n8n-nodes-langchain.openAi',
            parameters: { model: 'gpt-4o-mini' },
          },
          {
            name: 'Send Homeowner SMS',
            type: 'n8n-nodes-base.twilio',
            parameters: { operation: 'send' },
          },
          {
            name: 'Alert Estimator SMS',
            type: 'n8n-nodes-base.twilio',
            parameters: { operation: 'send' },
          },
        ],
      },
    },
    created_at: hoursAgo(48),
  },
  {
    id: '00000000-0000-4000-8000-000000000006',
    niche_slug: null,
    source_url: 'https://upwork.com/jobs/~01sample_dismissed_006',
    title: 'Cold Call 500 Local Businesses to Sell AI Chatbots (Commission Only)',
    description:
      'Looking for someone to manually cold call 500 businesses per week on the phone. Commission only, no base pay.',
    budget_aud: 0,
    win_score: 12,
    ai_solvability: 10,
    reasoning: 'Filtered out: requires manual cold calling and $0 guaranteed budget.',
    status: 'dismissed',
    draft_proposal: '',
    deliverable_output: null,
    created_at: hoursAgo(72),
  },
];
