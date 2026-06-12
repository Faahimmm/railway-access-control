-- ═══════════════════════════════════════════════════════════
-- Railway Access Control — Row Level Security Policies
-- Run after schema.sql
-- ═══════════════════════════════════════════════════════════

-- Enable RLS
alter table users_profile enable row level security;
alter table devices        enable row level security;
alter table access_logs    enable row level security;

-- ── Helper function: get current user's role ───────────────
create or replace function current_user_role()
returns text language sql security definer as $$
  select role from users_profile
  where id = auth.uid()
$$;

-- ── users_profile policies ─────────────────────────────────
-- Anyone can insert (enrollment)
create policy "Allow enrollment insert"
  on users_profile for insert
  with check (true);

-- Users can read their own profile; admins read all
create policy "Read own profile or admin reads all"
  on users_profile for select
  using (id = auth.uid() or current_user_role() = 'admin');

-- Admins can update any profile (approve/reject)
create policy "Admin can update profiles"
  on users_profile for update
  using (current_user_role() = 'admin');

-- ── devices policies ──────────────────────────────────────
-- Approved users can read all devices
create policy "Approved users read devices"
  on devices for select
  using (
    exists (
      select 1 from users_profile
      where id = auth.uid() and status = 'approved'
    )
  );

-- Approved users can update device status
create policy "Approved users update devices"
  on devices for update
  using (
    exists (
      select 1 from users_profile
      where id = auth.uid() and status = 'approved'
    )
  );

-- Admins can insert/delete devices
create policy "Admin full device access"
  on devices for all
  using (current_user_role() = 'admin');

-- ── access_logs policies ──────────────────────────────────
-- Any authenticated user can insert logs
create policy "Allow log insert"
  on access_logs for insert
  with check (auth.role() = 'authenticated');

-- Users can read their own logs; admins read all
create policy "Read own logs or admin reads all"
  on access_logs for select
  using (user_id = auth.uid() or current_user_role() = 'admin');
