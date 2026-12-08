-- Charchaa with Campus — Initial Schema, RLS Policies, and HOD Quorum Function
-- Run this migration in Supabase SQL Editor or via Supabase CLI.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- 1. TABLES
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('student', 'faculty', 'hod')),
  name text not null default '',
  email text not null unique,
  branch text,
  degree text,
  year int check (year is null or (year between 1 and 4)),
  semester int check (semester is null or (semester between 1 and 8)),
  division text,
  roll_no text,
  prn text,
  faculty_id text,
  designation text,
  is_verified boolean not null default false,
  is_event_lead boolean not null default false,
  goals text[] not null default '{}',
  skills text[] not null default '{}',
  profile_complete boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text,
  branch text not null,
  year int not null check (year between 1 and 4),
  semester int not null check (semester between 1 and 8),
  is_lab boolean not null default false,
  hours_per_week int not null check (hours_per_week > 0 and hours_per_week <= 10),
  created_at timestamptz not null default now()
);

create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  type text not null check (type in ('class', 'lab')),
  capacity int not null check (capacity > 0)
);

create table if not exists public.faculty_workload (
  id uuid primary key default gen_random_uuid(),
  faculty_id uuid not null references public.profiles(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  branch text not null,
  year int not null check (year between 1 and 4),
  semester int not null check (semester between 1 and 8),
  division text not null,
  term text not null default 'Odd 2026-27',
  created_at timestamptz not null default now(),
  unique (faculty_id, subject_id, branch, year, semester, division, term)
);

create table if not exists public.timetables (
  id uuid primary key default gen_random_uuid(),
  branch text not null,
  year int not null check (year between 1 and 4),
  semester int not null check (semester between 1 and 8),
  division text not null,
  status text not null default 'draft' check (status in ('draft', 'published', 'rejected')),
  reject_reason text,
  approved_by uuid references public.profiles(id) on delete set null,
  generated_at timestamptz not null default now()
);

create table if not exists public.timetable_slots (
  id uuid primary key default gen_random_uuid(),
  timetable_id uuid not null references public.timetables(id) on delete cascade,
  day int not null check (day between 1 and 5),
  period int not null check (period between 1 and 6),
  subject_id uuid not null references public.subjects(id) on delete cascade,
  faculty_id uuid not null references public.profiles(id) on delete cascade,
  room_id uuid not null references public.rooms(id) on delete cascade,
  unique (timetable_id, day, period)
);

create table if not exists public.class_teachers (
  id uuid primary key default gen_random_uuid(),
  faculty_id uuid not null references public.profiles(id) on delete cascade,
  branch text not null,
  year int not null check (year between 1 and 4),
  division text not null,
  unique (branch, year, division)
);

create table if not exists public.permissions (
  id uuid primary key default gen_random_uuid(),
  faculty_id uuid not null references public.profiles(id) on delete cascade,
  scope text not null,
  granted_by uuid not null references public.profiles(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists public.event_lead_requests (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  club_name text not null,
  role text not null,
  coordinator text not null,
  proof_url text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.hod_votes (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.event_lead_requests(id) on delete cascade,
  hod_id uuid not null references public.profiles(id) on delete cascade,
  vote text not null check (vote in ('approve', 'reject')),
  created_at timestamptz not null default now(),
  unique (request_id, hod_id)
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  type text not null check (type in ('on_campus', 'off_campus')),
  date timestamptz not null,
  venue text not null,
  link text,
  posted_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  company text not null,
  type text not null check (type in ('internship', 'job', 'startup')),
  skills text[] not null default '{}',
  branches text[] not null default '{}',
  min_year int not null default 1 check (min_year between 1 and 4),
  link text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.saved_opportunities (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  status text not null default 'saved' check (status in ('saved', 'applied')),
  created_at timestamptz not null default now(),
  unique (student_id, opportunity_id)
);

create table if not exists public.roadmaps (
  id uuid primary key default gen_random_uuid(),
  branch text not null,
  semester int not null check (semester between 1 and 8),
  milestone text not null,
  skills text[] not null default '{}'
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  message text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target text not null,
  created_at timestamptz not null default now()
);

-- Helpful indexes
create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_profiles_scope on public.profiles(branch, year, semester, division);
create index if not exists idx_timetables_scope_status on public.timetables(branch, year, semester, division, status);
create index if not exists idx_timetable_slots_tt on public.timetable_slots(timetable_id);
create index if not exists idx_events_type_date on public.events(type, date);
create index if not exists idx_notifications_user_read on public.notifications(user_id, read, created_at desc);

-- ---------------------------------------------------------------------------
-- 2. SECURITY HELPER FUNCTIONS (SECURITY DEFINER to avoid RLS recursion)
-- ---------------------------------------------------------------------------

create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_hod()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'hod'
  );
$$;

create or replace function public.is_verified_event_lead()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and (role = 'hod' or is_event_lead = true)
  );
$$;

-- Prevent non-HOD users from self-escalating role, verification, or event-lead status
create or replace function public.guard_profile_privileged_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_hod() then
    if new.role is distinct from old.role then
      raise exception 'Only HODs can change user roles';
    end if;
    if new.is_verified is distinct from old.is_verified then
      raise exception 'Only HODs can verify accounts';
    end if;
    if new.is_event_lead is distinct from old.is_event_lead then
      raise exception 'Only HODs or quorum votes can change event lead status';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_profile_privileged_columns on public.profiles;
create trigger trg_guard_profile_privileged_columns
before update on public.profiles
for each row execute function public.guard_profile_privileged_columns();

-- ---------------------------------------------------------------------------
-- 3. HOD QUORUM RPC: cast_hod_vote
-- ---------------------------------------------------------------------------

create or replace function public.cast_hod_vote(
  request_id uuid,
  vote text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_hod_id uuid := auth.uid();
  v_req public.event_lead_requests%rowtype;
  v_approvals int;
  v_rejections int;
  v_new_status text;
begin
  if v_hod_id is null or not public.is_hod() then
    raise exception 'Only HODs can cast votes';
  end if;

  if vote not in ('approve', 'reject') then
    raise exception 'Invalid vote value: %', vote;
  end if;

  select * into v_req
  from public.event_lead_requests
  where id = request_id
  for update;

  if not found then
    raise exception 'Event lead request not found';
  end if;

  if v_req.status <> 'pending' then
    raise exception 'Request is already resolved with status: %', v_req.status;
  end if;

  insert into public.hod_votes (request_id, hod_id, vote)
  values (request_id, v_hod_id, vote);

  select
    count(*) filter (where hv.vote = 'approve'),
    count(*) filter (where hv.vote = 'reject')
  into v_approvals, v_rejections
  from public.hod_votes hv
  where hv.request_id = cast_hod_vote.request_id;

  v_new_status := 'pending';

  if v_approvals >= 2 then
    v_new_status := 'approved';
    update public.event_lead_requests
    set status = 'approved'
    where id = request_id;

    update public.profiles
    set is_event_lead = true
    where id = v_req.student_id;

    insert into public.audit_log (actor_id, action, target)
    values (v_hod_id, 'event_lead_approved', v_req.student_id::text);

    insert into public.notifications (user_id, message)
    values (
      v_req.student_id,
      format('Charchaa with Campus: Your Event Lead request for %s (%s) was approved by HOD quorum.', v_req.club_name, v_req.role)
    );
  elsif v_rejections >= 2 then
    v_new_status := 'rejected';
    update public.event_lead_requests
    set status = 'rejected'
    where id = request_id;

    insert into public.audit_log (actor_id, action, target)
    values (v_hod_id, 'event_lead_rejected', v_req.student_id::text);

    insert into public.notifications (user_id, message)
    values (
      v_req.student_id,
      format('Charchaa with Campus: Your Event Lead request for %s was not approved by HOD quorum.', v_req.club_name)
    );
  else
    insert into public.audit_log (actor_id, action, target)
    values (v_hod_id, format('hod_vote_%s', vote), request_id::text);
  end if;

  return jsonb_build_object(
    'request_id', request_id,
    'status', v_new_status,
    'approvals', v_approvals,
    'rejections', v_rejections
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- 4. ENABLE ROW LEVEL SECURITY & POLICIES ON ALL TABLES
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.subjects enable row level security;
alter table public.rooms enable row level security;
alter table public.faculty_workload enable row level security;
alter table public.timetables enable row level security;
alter table public.timetable_slots enable row level security;
alter table public.class_teachers enable row level security;
alter table public.permissions enable row level security;
alter table public.event_lead_requests enable row level security;
alter table public.hod_votes enable row level security;
alter table public.events enable row level security;
alter table public.opportunities enable row level security;
alter table public.saved_opportunities enable row level security;
alter table public.roadmaps enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_log enable row level security;

-- PROFILES
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles_select_hod_all"
  on public.profiles for select
  using (public.is_hod());

create policy "profiles_select_verified_staff_directory"
  on public.profiles for select
  using (
    auth.uid() is not null
    and role in ('faculty', 'hod')
    and is_verified = true
  );

create policy "profiles_insert_own_non_hod"
  on public.profiles for insert
  with check (
    auth.uid() = id
    and role in ('student', 'faculty')
    and is_verified = case when role = 'student' then true else false end
    and is_event_lead = false
  );

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "profiles_update_hod_all"
  on public.profiles for update
  using (public.is_hod())
  with check (public.is_hod());

-- SUBJECTS
create policy "subjects_select_authenticated"
  on public.subjects for select
  using (auth.uid() is not null);

create policy "subjects_hod_manage"
  on public.subjects for all
  using (public.is_hod())
  with check (public.is_hod());

-- ROOMS
create policy "rooms_select_authenticated"
  on public.rooms for select
  using (auth.uid() is not null);

create policy "rooms_hod_manage"
  on public.rooms for all
  using (public.is_hod())
  with check (public.is_hod());

-- FACULTY WORKLOAD
create policy "workload_select_authenticated"
  on public.faculty_workload for select
  using (auth.uid() is not null);

create policy "workload_faculty_manage_own"
  on public.faculty_workload for insert
  with check (
    faculty_id = auth.uid()
    and public.current_user_role() in ('faculty', 'hod')
  );

create policy "workload_faculty_update_own"
  on public.faculty_workload for update
  using (faculty_id = auth.uid() or public.is_hod())
  with check (faculty_id = auth.uid() or public.is_hod());

create policy "workload_faculty_delete_own"
  on public.faculty_workload for delete
  using (faculty_id = auth.uid() or public.is_hod());

-- TIMETABLES
create policy "timetables_select_student_published_own_scope"
  on public.timetables for select
  using (
    status = 'published'
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and p.role = 'student'
        and p.branch = timetables.branch
        and p.year = timetables.year
        and p.semester = timetables.semester
        and p.division = timetables.division
    )
  );

create policy "timetables_select_faculty_published_workload"
  on public.timetables for select
  using (
    status = 'published'
    and public.current_user_role() = 'faculty'
    and exists (
      select 1 from public.faculty_workload fw
      where fw.faculty_id = auth.uid()
        and fw.branch = timetables.branch
        and fw.year = timetables.year
        and fw.semester = timetables.semester
        and fw.division = timetables.division
    )
  );

create policy "timetables_select_hod_all"
  on public.timetables for select
  using (public.is_hod());

create policy "timetables_hod_insert"
  on public.timetables for insert
  with check (public.is_hod());

create policy "timetables_hod_update"
  on public.timetables for update
  using (public.is_hod())
  with check (public.is_hod());

create policy "timetables_hod_delete"
  on public.timetables for delete
  using (public.is_hod());

-- TIMETABLE SLOTS
create policy "slots_select_student_published_own_scope"
  on public.timetable_slots for select
  using (
    exists (
      select 1
      from public.timetables t
      join public.profiles p on p.id = auth.uid()
      where t.id = timetable_slots.timetable_id
        and t.status = 'published'
        and p.role = 'student'
        and p.branch = t.branch
        and p.year = t.year
        and p.semester = t.semester
        and p.division = t.division
    )
  );

create policy "slots_select_faculty_published_workload"
  on public.timetable_slots for select
  using (
    public.current_user_role() = 'faculty'
    and exists (
      select 1
      from public.timetables t
      join public.faculty_workload fw
        on fw.faculty_id = auth.uid()
       and fw.branch = t.branch
       and fw.year = t.year
       and fw.semester = t.semester
       and fw.division = t.division
      where t.id = timetable_slots.timetable_id
        and t.status = 'published'
    )
  );

create policy "slots_select_hod_all"
  on public.timetable_slots for select
  using (public.is_hod());

create policy "slots_hod_manage"
  on public.timetable_slots for all
  using (public.is_hod())
  with check (public.is_hod());

-- CLASS TEACHERS
create policy "class_teachers_select_authenticated"
  on public.class_teachers for select
  using (auth.uid() is not null);

create policy "class_teachers_hod_manage"
  on public.class_teachers for all
  using (public.is_hod())
  with check (public.is_hod());

-- PERMISSIONS
create policy "permissions_select_own_or_hod"
  on public.permissions for select
  using (faculty_id = auth.uid() or public.is_hod());

create policy "permissions_hod_manage"
  on public.permissions for all
  using (public.is_hod())
  with check (public.is_hod());

-- EVENT LEAD REQUESTS
create policy "event_lead_requests_select_own_or_hod"
  on public.event_lead_requests for select
  using (student_id = auth.uid() or public.is_hod());

create policy "event_lead_requests_student_insert"
  on public.event_lead_requests for insert
  with check (
    student_id = auth.uid()
    and public.current_user_role() = 'student'
    and status = 'pending'
  );

-- HOD VOTES
create policy "hod_votes_hod_only"
  on public.hod_votes for all
  using (public.is_hod())
  with check (public.is_hod() and hod_id = auth.uid());

-- EVENTS (Faculty must NEVER see off_campus events)
create policy "events_select_no_off_campus_for_faculty"
  on public.events for select
  using (
    auth.uid() is not null
    and (
      type = 'on_campus'
      or public.current_user_role() in ('student', 'hod')
    )
  );

create policy "events_insert_lead_or_hod"
  on public.events for insert
  with check (public.is_verified_event_lead() and posted_by = auth.uid());

create policy "events_update_owner_or_hod"
  on public.events for update
  using (public.is_hod() or (public.is_verified_event_lead() and posted_by = auth.uid()))
  with check (public.is_hod() or (public.is_verified_event_lead() and posted_by = auth.uid()));

create policy "events_delete_owner_or_hod"
  on public.events for delete
  using (public.is_hod() or (public.is_verified_event_lead() and posted_by = auth.uid()));

-- OPPORTUNITIES & SAVED OPPORTUNITIES (Students only; faculty denied)
create policy "opportunities_select_students_only"
  on public.opportunities for select
  using (public.current_user_role() = 'student');

create policy "opportunities_insert_students_or_service"
  on public.opportunities for insert
  with check (public.current_user_role() = 'hod');

create policy "saved_opportunities_student_only"
  on public.saved_opportunities for all
  using (
    student_id = auth.uid()
    and public.current_user_role() = 'student'
  )
  with check (
    student_id = auth.uid()
    and public.current_user_role() = 'student'
  );

-- ROADMAPS
create policy "roadmaps_select_authenticated"
  on public.roadmaps for select
  using (auth.uid() is not null);

create policy "roadmaps_hod_manage"
  on public.roadmaps for all
  using (public.is_hod())
  with check (public.is_hod());

-- NOTIFICATIONS
create policy "notifications_select_own"
  on public.notifications for select
  using (user_id = auth.uid());

create policy "notifications_update_own"
  on public.notifications for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "notifications_insert_authenticated"
  on public.notifications for insert
  with check (auth.uid() is not null);

-- AUDIT LOG
create policy "audit_log_select_hod"
  on public.audit_log for select
  using (public.is_hod());

create policy "audit_log_insert_authenticated"
  on public.audit_log for insert
  with check (auth.uid() is not null);
