create table public.reservas_sofi_nico (
  regalo_id text primary key,
  reservado_en timestamptz not null default now()
);
alter table public.reservas_sofi_nico enable row level security;
revoke all on public.reservas_sofi_nico from anon, authenticated, public;
grant select, insert on public.reservas_sofi_nico to service_role;
