-- Add degree/program column (e.g. B.E., B.Tech, M.Tech) to profiles
alter table public.profiles
  add column if not exists degree text;
