-- ═══════════════════════════════════════════════════════════
-- Railway Access Control — Supabase Schema
-- Run this in Supabase SQL Editor (Database → SQL Editor)
-- ═══════════════════════════════════════════════════════════

-- ── Users Profile ─────────────────────────────────────────
create table if not exists users_profile (
  id                    uuid primary key default gen_random_uuid(),
  full_name             text not null,
  employee_id           text unique not null,
  department            text not null
    check (department in ('Mechanical','Electrical','Signal','Track Maintenance','Civil')),
  role                  text not null default 'worker'
    check (role in ('worker', 'admin')),
  status                text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  pin_hash              text,
  webauthn_credential_id text,
  created_at            timestamptz not null default now()
);

-- ── Devices ───────────────────────────────────────────────
create table if not exists devices (
  id              uuid primary key default gen_random_uuid(),
  name            text not null
    check (name in ('Room Light', 'Room Motor', 'Room Door')),
  room            text not null,
  department      text not null,
  status          text not null default 'off',
  usage_hours     numeric not null default 0,
  last_changed_by text,
  last_changed_at timestamptz not null default now()
);

-- ── Access Logs ───────────────────────────────────────────
create table if not exists access_logs (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references users_profile(id) on delete set null,
  user_name   text,
  employee_id text,
  action      text not null,
  device_id   uuid references devices(id) on delete set null,
  device_name text,
  result      text not null check (result in ('success', 'failed')),
  details     text,
  timestamp   timestamptz not null default now()
);

-- ── Enable Realtime on devices ────────────────────────────
alter publication supabase_realtime add table devices;
alter publication supabase_realtime add table access_logs;

-- ── Indexes ───────────────────────────────────────────────
create index if not exists idx_access_logs_timestamp  on access_logs(timestamp desc);
create index if not exists idx_access_logs_user_id    on access_logs(user_id);
create index if not exists idx_devices_department     on devices(department, room);
create index if not exists idx_users_employee_id      on users_profile(employee_id);
