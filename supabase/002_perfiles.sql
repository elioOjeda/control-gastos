-- H3: cada usuario tiene su propio presupuesto mensual (una fila por usuario, RLS).
-- Se corrió a mano en Supabase > SQL Editor el 2026-12-16.

create table perfiles (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  presupuesto numeric(10, 2) not null default 6500 check (presupuesto > 0)
);

alter table perfiles enable row level security;

create policy "Veo mi perfil" on perfiles
  for select using (auth.uid() = user_id);

create policy "Creo mi perfil" on perfiles
  for insert with check (auth.uid() = user_id);

create policy "Cambio mi perfil" on perfiles
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
