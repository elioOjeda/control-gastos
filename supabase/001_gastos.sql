-- H4: tabla de gastos. Cada usuario solo ve y anota sus propios gastos (RLS).
-- Se corrió a mano en Supabase > SQL Editor el 2026-12-15.

create table gastos (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  categoria text not null,
  monto numeric(10, 2) not null check (monto > 0),
  fecha timestamptz not null default now()
);

alter table gastos enable row level security;

create policy "Veo mis gastos" on gastos
  for select using (auth.uid() = user_id);

create policy "Anoto mis gastos" on gastos
  for insert with check (auth.uid() = user_id);
