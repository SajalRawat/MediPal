-- ============================================================
-- MediPal — Complete Database Schema
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New Query)
-- ============================================================

-- 1. Enable pgvector extension (for RAG chatbot embeddings)
-- NOTE: Also enable this manually in Dashboard → Database → Extensions → search "vector" → Enable
create extension if not exists vector with schema extensions;

-- ============================================================
-- TABLE: profiles
-- Stores user health profile data. FK to auth.users.
-- Phone number stored HERE only — not in auth metadata.
-- ============================================================
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  name text not null default '',
  age integer,
  weight_kg numeric(5,1),
  height_cm numeric(5,1),
  sex text check (sex in ('male', 'female', 'other')),
  blood_group text check (blood_group in ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
  allergies text default '',
  medications text default '',
  surgeries text default '',
  phone_number text default '',
  preferred_language text default 'hi' check (preferred_language in ('hi', 'en', 'mr')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- RLS: users can only read/write their own profile
alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Auto-create a profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id)
  values (new.id);
  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- ============================================================
-- TABLE: reports
-- Stores uploaded medical reports + AI parsed results.
-- ============================================================
create table if not exists public.reports (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  uploaded_at timestamptz default now(),
  file_path text not null,           -- Supabase Storage path: {user_id}/{timestamp}.pdf
  raw_text text default '',          -- Extracted text from pdf-parse
  parsed_json jsonb,                 -- AI output: { parameters, overall_summary_hindi, overall_summary_english }
  status text default 'processing' check (status in ('processing', 'done', 'error')),
  error_message text,                -- Stores error details if status = 'error'
  created_at timestamptz default now()
);

-- RLS: users can only access their own reports
alter table public.reports enable row level security;

create policy "Users can view own reports"
  on public.reports for select
  using (auth.uid() = user_id);

create policy "Users can insert own reports"
  on public.reports for insert
  with check (auth.uid() = user_id);

create policy "Users can update own reports"
  on public.reports for update
  using (auth.uid() = user_id);

-- Index for faster user report lookups
create index if not exists idx_reports_user_id on public.reports(user_id);
create index if not exists idx_reports_status on public.reports(status);


-- ============================================================
-- TABLE: roadmaps
-- Recovery action plans generated from reports + profile.
-- ============================================================
create table if not exists public.roadmaps (
  id uuid default gen_random_uuid() primary key,
  report_id uuid references public.reports(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  generated_at timestamptz default now(),
  actions jsonb not null default '[]'::jsonb,   -- [{ action, category, priority, hindi }]
  is_family_view boolean default false,
  target_name text                               -- For family view: e.g. 'Papa'
);

-- RLS: users can only access their own roadmaps
alter table public.roadmaps enable row level security;

create policy "Users can view own roadmaps"
  on public.roadmaps for select
  using (auth.uid() = user_id);

create policy "Users can insert own roadmaps"
  on public.roadmaps for insert
  with check (auth.uid() = user_id);

create index if not exists idx_roadmaps_report_id on public.roadmaps(report_id);
create index if not exists idx_roadmaps_user_id on public.roadmaps(user_id);


-- ============================================================
-- TABLE: family_links
-- Links between family members. Both must confirm (pending → confirmed).
-- ============================================================
create table if not exists public.family_links (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  linked_user_id uuid references public.profiles(id) on delete cascade not null,
  relationship text not null,        -- e.g. 'father', 'mother', 'sister', 'brother', 'spouse', 'child'
  status text default 'pending' check (status in ('pending', 'confirmed', 'rejected')),
  created_at timestamptz default now(),
  -- Prevent duplicate links
  unique(user_id, linked_user_id)
);

-- RLS: users can see links where they are either side
alter table public.family_links enable row level security;

create policy "Users can view own family links"
  on public.family_links for select
  using (auth.uid() = user_id or auth.uid() = linked_user_id);

create policy "Users can create family links"
  on public.family_links for insert
  with check (auth.uid() = user_id);

create policy "Users can update links they are part of"
  on public.family_links for update
  using (auth.uid() = user_id or auth.uid() = linked_user_id);

create index if not exists idx_family_links_user_id on public.family_links(user_id);
create index if not exists idx_family_links_linked_user_id on public.family_links(linked_user_id);


-- ============================================================
-- TABLE: report_embeddings
-- Vector store for RAG chatbot. Each report is chunked and embedded.
-- ============================================================
create table if not exists public.report_embeddings (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  report_id uuid references public.reports(id) on delete cascade not null,
  chunk_text text not null,
  embedding vector(1536),            -- OpenAI text-embedding-3-small output dimension
  created_at timestamptz default now()
);

-- RLS: users can only access their own embeddings
alter table public.report_embeddings enable row level security;

create policy "Users can view own embeddings"
  on public.report_embeddings for select
  using (auth.uid() = user_id);

create policy "Users can insert own embeddings"
  on public.report_embeddings for insert
  with check (auth.uid() = user_id);

-- IVFFlat index for fast vector similarity search
-- NOTE: This index requires at least some rows to exist. 
-- If it fails on empty table, run it again after inserting some data.
-- create index on public.report_embeddings using ivfflat (embedding vector_cosine_ops);


-- ============================================================
-- FUNCTION: match_report_embeddings
-- Used by the chatbot to find relevant report chunks via vector similarity.
-- ============================================================
create or replace function public.match_report_embeddings(
  query_embedding vector(1536),
  match_user_id uuid,
  match_threshold float default 0.7,
  match_count int default 5
)
returns table (
  id uuid,
  report_id uuid,
  chunk_text text,
  similarity float
)
language sql stable
as $$
  select
    re.id,
    re.report_id,
    re.chunk_text,
    1 - (re.embedding <=> query_embedding) as similarity
  from public.report_embeddings re
  where re.user_id = match_user_id
    and 1 - (re.embedding <=> query_embedding) > match_threshold
  order by re.embedding <=> query_embedding
  limit match_count;
$$;


-- ============================================================
-- FUNCTION: get_family_summary
-- Returns limited data for family members (NOT raw PDF or full params).
-- Constraint: family sees only overall_summary + top 3 params + roadmap.
-- ============================================================
create or replace function public.get_family_summary(target_user_id uuid)
returns jsonb
language sql stable
security definer
as $$
  select jsonb_build_object(
    'profile', (
      select jsonb_build_object(
        'name', p.name,
        'age', p.age,
        'sex', p.sex
      )
      from public.profiles p
      where p.id = target_user_id
    ),
    'latest_report_summary', (
      select jsonb_build_object(
        'overall_summary_hindi', r.parsed_json->'overall_summary_hindi',
        'overall_summary_english', r.parsed_json->'overall_summary_english',
        'top_parameters', (
          select jsonb_agg(param)
          from (
            select param
            from jsonb_array_elements(r.parsed_json->'parameters') as param
            limit 3
          ) sub
        ),
        'uploaded_at', r.uploaded_at
      )
      from public.reports r
      where r.user_id = target_user_id and r.status = 'done'
      order by r.uploaded_at desc
      limit 1
    ),
    'latest_roadmap', (
      select rm.actions
      from public.roadmaps rm
      where rm.user_id = target_user_id
      order by rm.generated_at desc
      limit 1
    )
  );
$$;


-- ============================================================
-- STORAGE: Create private bucket for report PDFs
-- NOTE: If this fails, create the bucket manually in Supabase Dashboard:
--   Storage → New Bucket → Name: "reports" → Private (not public)
-- ============================================================
insert into storage.buckets (id, name, public)
values ('reports', 'reports', false)
on conflict (id) do nothing;

-- Storage RLS: users can only access files in their own folder ({user_id}/*)
create policy "Users can upload own reports"
  on storage.objects for insert
  with check (
    bucket_id = 'reports'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can view own reports"
  on storage.objects for select
  using (
    bucket_id = 'reports'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can delete own reports"
  on storage.objects for delete
  using (
    bucket_id = 'reports'
    and (storage.foldername(name))[1] = auth.uid()::text
  );


-- ============================================================
-- DONE! Verify by running:
--   SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';
-- Expected: profiles, reports, roadmaps, family_links, report_embeddings
-- ============================================================
