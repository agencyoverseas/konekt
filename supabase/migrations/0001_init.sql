-- Konekt : schéma V1 (Supabase / Postgres)
-- Le prototype tourne sur des données locales ; ce schéma est la cible pour brancher Supabase.

create extension if not exists "pgcrypto";

-- Clients (marque blanche) : CCI, organisateurs…
create table public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  short_name text not null,
  color text not null default '#0b5cad' check (color ~ '^#[0-9a-fA-F]{6}$'),
  logo_path text, -- fichier dans le bucket storage « logos »
  created_at timestamptz not null default now()
);

-- Admins : super-admin NexusAI (client_id null) ou admin d'un client.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  client_id uuid references public.clients (id) on delete cascade,
  role text not null check (role in ('superadmin', 'client-admin'))
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title_fr text not null,
  title_en text not null default '',
  theme text not null default 'general',
  event_date date not null,
  venue text not null default '',
  start_time time not null default '14:00',
  meetings_per_person int not null default 6 check (meetings_per_person between 1 and 15),
  meeting_minutes int not null default 10 check (meeting_minutes between 5 and 60),
  break_minutes int not null default 3 check (break_minutes between 0 and 30),
  tables int not null default 20 check (tables between 1 and 200),
  status text not null default 'draft' check (status in ('draft', 'open', 'live', 'closed')),
  created_at timestamptz not null default now()
);

-- Questions : choix unique ou multiple. Libellés et options en FR/EN (jsonb).
create table public.questions (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  position int not null,
  type text not null check (type in ('single', 'multiple')),
  label jsonb not null,   -- {"fr": "...", "en": "..."}
  options jsonb not null  -- [{"id": "...", "label": {"fr": "...", "en": "..."}}]
);

-- Participants : un compte (lien magique) peut participer à plusieurs événements.
create table public.participants (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  first_name text not null default '',
  last_name text not null default '',
  email text not null,
  phone text not null default '',
  linkedin text not null default '',
  job_title text not null default '',
  company text not null default '',
  sector text not null default '',
  size text not null default '',
  seeking text[] not null default '{}',
  offering text[] not null default '{}',
  answers jsonb not null default '{}', -- {"question_id": ["option_id", ...]}
  share_email boolean not null default true,
  share_phone boolean not null default false,
  share_linkedin boolean not null default true,
  consent_at timestamptz not null default now(), -- RGPD : date du consentement
  checked_in_at timestamptz,
  created_at timestamptz not null default now(),
  unique (event_id, user_id)
);

create table public.likes (
  event_id uuid not null references public.events (id) on delete cascade,
  from_id uuid not null references public.participants (id) on delete cascade,
  to_id uuid not null references public.participants (id) on delete cascade,
  liked boolean not null, -- false = passé
  created_at timestamptz not null default now(),
  primary key (from_id, to_id),
  check (from_id <> to_id)
);

-- Planning figé (recalculé par l'admin ou à chaque check-in pendant l'événement).
create table public.meetings (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  a_id uuid not null references public.participants (id) on delete cascade,
  b_id uuid not null references public.participants (id) on delete cascade,
  slot int not null,
  table_no int not null,
  score int not null,
  unique (event_id, slot, table_no)
);

create table public.surveys (
  participant_id uuid primary key references public.participants (id) on delete cascade,
  event_id uuid not null references public.events (id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  useful text not null check (useful in ('oui', 'en-partie', 'non')),
  again boolean not null,
  comment text not null default '',
  created_at timestamptz not null default now()
);

-- ===== Sécurité (RLS) =====
alter table public.clients enable row level security;
alter table public.admins enable row level security;
alter table public.events enable row level security;
alter table public.questions enable row level security;
alter table public.participants enable row level security;
alter table public.likes enable row level security;
alter table public.meetings enable row level security;
alter table public.surveys enable row level security;

create or replace function public.is_admin_of(cid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.admins a
    where a.user_id = auth.uid() and (a.role = 'superadmin' or a.client_id = cid)
  );
$$;

create or replace function public.my_participant_ids() returns setof uuid
language sql stable security definer set search_path = public as $$
  select id from public.participants where user_id = auth.uid();
$$;

-- Admins : tout sur leurs clients / événements.
create policy admin_clients on public.clients for all using (public.is_admin_of(id)) with check (public.is_admin_of(id));
create policy admin_self on public.admins for select using (user_id = auth.uid());
create policy admin_events on public.events for all using (public.is_admin_of(client_id)) with check (public.is_admin_of(client_id));
create policy admin_questions on public.questions for all
  using (exists (select 1 from public.events e where e.id = event_id and public.is_admin_of(e.client_id)))
  with check (exists (select 1 from public.events e where e.id = event_id and public.is_admin_of(e.client_id)));
create policy admin_participants on public.participants for all
  using (exists (select 1 from public.events e where e.id = event_id and public.is_admin_of(e.client_id)));
create policy admin_likes on public.likes for select
  using (exists (select 1 from public.events e where e.id = event_id and public.is_admin_of(e.client_id)));
create policy admin_meetings on public.meetings for all
  using (exists (select 1 from public.events e where e.id = event_id and public.is_admin_of(e.client_id)));
create policy admin_surveys on public.surveys for select
  using (exists (select 1 from public.events e where e.id = event_id and public.is_admin_of(e.client_id)));

-- Public : les événements ouverts et leurs questions sont lisibles (page du QR code).
create policy public_events on public.events for select using (status in ('open', 'live', 'closed'));
create policy public_questions on public.questions for select
  using (exists (select 1 from public.events e where e.id = event_id and e.status in ('open', 'live', 'closed')));
create policy public_clients on public.clients for select using (true);

-- Participant : son propre profil, ses likes, ses RDV, son avis.
create policy me_participant on public.participants for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy me_likes on public.likes for all
  using (from_id in (select public.my_participant_ids()))
  with check (from_id in (select public.my_participant_ids()));
create policy me_meetings on public.meetings for select
  using (a_id in (select public.my_participant_ids()) or b_id in (select public.my_participant_ids()));
create policy me_surveys on public.surveys for all
  using (participant_id in (select public.my_participant_ids()))
  with check (participant_id in (select public.my_participant_ids()));

-- Les profils des autres participants (sans coordonnées) passent par cette vue :
-- les coordonnées ne sortent que pour un match mutuel et selon les cases de partage (fonction ci-dessous).
create or replace view public.participant_cards with (security_invoker = false) as
  select id, event_id, first_name, last_name, job_title, company, sector, size, seeking, offering, answers, checked_in_at is not null as present
  from public.participants
  -- uniquement les participants des événements où l'utilisateur est lui-même inscrit
  where event_id in (select p.event_id from public.participants p where p.user_id = auth.uid());
revoke all on public.participant_cards from anon;
grant select on public.participant_cards to authenticated;

create or replace function public.match_contacts(p_event uuid)
returns table (id uuid, email text, phone text, linkedin text)
language sql stable security definer set search_path = public as $$
  select o.id,
         case when o.share_email then o.email end,
         case when o.share_phone then o.phone end,
         case when o.share_linkedin then o.linkedin end
  from public.participants me
  join public.likes l1 on l1.from_id = me.id and l1.liked
  join public.likes l2 on l2.from_id = l1.to_id and l2.to_id = me.id and l2.liked
  join public.participants o on o.id = l1.to_id
  where me.user_id = auth.uid() and me.event_id = p_event;
$$;

-- Compteur live des présents : activer Realtime sur participants (checked_in_at).
alter publication supabase_realtime add table public.participants;
