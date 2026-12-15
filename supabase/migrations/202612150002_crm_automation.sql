-- CRM automation foundation: discovery jobs, AI message drafts and outreach audit trail.
create table if not exists public.crm_automation_jobs (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  country text not null,
  city text,
  target_count integer not null default 25 check (target_count between 1 and 500),
  source text not null default 'openstreetmap',
  status text not null default 'queued' check (status in ('queued','running','paused','completed','failed','needs_configuration')),
  processed_count integer not null default 0,
  discovered_count integer not null default 0,
  error_summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists crm_automation_jobs_status_created_idx on public.crm_automation_jobs(status, created_at);

create table if not exists public.crm_message_drafts (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.crm_leads(id) on delete cascade,
  channel text not null check (channel in ('email','whatsapp','linkedin','other')),
  language text not null default 'en',
  subject text,
  message text not null,
  service_url text,
  status text not null default 'draft' check (status in ('draft','approved','sent','cancelled')),
  created_at timestamptz not null default now()
);
create index if not exists crm_message_drafts_lead_created_idx on public.crm_message_drafts(lead_id, created_at desc);

create table if not exists public.crm_outreach_events (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references public.crm_leads(id) on delete set null,
  channel text not null,
  event_type text not null,
  provider_message_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists crm_outreach_events_lead_created_idx on public.crm_outreach_events(lead_id, created_at desc);

alter table public.crm_automation_jobs enable row level security;
alter table public.crm_message_drafts enable row level security;
alter table public.crm_outreach_events enable row level security;
