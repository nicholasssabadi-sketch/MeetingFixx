create extension if not exists btree_gist;
create table bookings (
  id uuid primary key default gen_random_uuid(),
  room text not null check (room in ('Lantai 1','Lantai 2')),
  starts_at timestamp not null,
  ends_at timestamp not null check (ends_at > starts_at),
  name text not null,
  division text not null,
  purpose text not null,
  pin_hash text not null,
  created_at timestamptz default now(),
  exclude using gist (room with =, tsrange(starts_at, ends_at) with &&)
);
alter table bookings enable row level security;
