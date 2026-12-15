-- Averroes Solutions Global CRM — initial schema
-- Apply this file in the Supabase SQL Editor for the project configured in Vercel.
create extension if not exists pgcrypto;

create table if not exists public.crm_leads (
  id uuid primary key default gen_random_uuid(),
  business_name text not null,
  website_url text,
  normalized_domain text,
  category text,
  country text,
  city text,
  public_email text,
  public_phone text,
  whatsapp_url text,
  linkedin_url text,
  facebook_url text,
  instagram_url text,
  tiktok_url text,
  youtube_url text,
  x_url text,
  source_urls text[] not null default '{}',
  research_notes text,
  opportunity_notes text,
  verification_status text not null default 'unverified'
    check (verification_status in ('verified','unverified','needs_review')),
  pipeline_stage text not null default 'new'
    check (pipeline_stage in ('new','researching','qualified','outreach_eligible','contacted','replied','interested','meeting','proposal','won','lost','not_interested')),
  lead_score integer not null default 0 check (lead_score between 0 and 100),
  consent_status text not null default 'unknown'
    check (consent_status in ('unknown','opted_in','legitimate_interest_reviewed','not_permitted','opted_out')),
  outreach_suppressed boolean not null default false,
  last_contacted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists crm_leads_domain_unique
  on public.crm_leads (normalized_domain) where normalized_domain is not null and normalized_domain <> '';
create index if not exists crm_leads_created_idx on public.crm_leads (created_at desc);
create index if not exists crm_leads_stage_idx on public.crm_leads (pipeline_stage);
create index if not exists crm_leads_country_category_idx on public.crm_leads (country, category);
create index if not exists crm_leads_score_idx on public.crm_leads (lead_score desc);

create table if not exists public.crm_activity (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.crm_leads(id) on delete cascade,
  event_type text not null,
  description text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists crm_activity_lead_created_idx on public.crm_activity (lead_id, created_at desc);

create table if not exists public.crm_suppression_list (
  id uuid primary key default gen_random_uuid(),
  channel text not null check (channel in ('email','whatsapp','phone','social','all')),
  identifier text not null,
  reason text,
  created_at timestamptz not null default now(),
  unique (channel, identifier)
);

-- All browser access is denied. Owner-authenticated Vercel API routes use the
-- server-only SUPABASE_SECRET_KEY and enforce the existing admin session guard.
alter table public.crm_leads enable row level security;
alter table public.crm_activity enable row level security;
alter table public.crm_suppression_list enable row level security;
