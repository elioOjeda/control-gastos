-- H27 (#64), ADR 002, paso 1 de 2 (ampliar): tabla de categorías y gastos.categoria_id.
-- No borra nada: la app publicada sigue usando gastos.categoria hasta la migración 006.
-- Se corrió a mano en Supabase > SQL Editor el 2026-12-27. Revisión: 0 gastos sin categoria_id.

begin;

-- 1. La tabla. user_id vacío = categoría general; con valor = categoría personal.
create table categorias (
  id bigint generated always as identity primary key,
  nombre text not null check (length(trim(nombre)) between 1 and 30),
  user_id uuid default auth.uid() references auth.users on delete cascade,
  creada timestamptz not null default now()
);

-- Un usuario no puede tener dos categorías con el mismo nombre (sin importar mayúsculas).
-- "nulls not distinct" hace que tampoco se repitan entre las generales.
create unique index categorias_nombre_unico
  on categorias (user_id, lower(nombre)) nulls not distinct;

-- 2. Seguridad: veo las generales y las mías; solo creo, cambio y borro las mías.
alter table categorias enable row level security;

create policy "Veo las generales y las mías" on categorias
  for select using (user_id is null or auth.uid() = user_id);

create policy "Creo mis categorías" on categorias
  for insert with check (auth.uid() = user_id);

create policy "Cambio mis categorías" on categorias
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Borro mis categorías" on categorias
  for delete using (auth.uid() = user_id);

-- 3. Las 7 categorías de hoy, como generales.
insert into categorias (nombre, user_id) values
  ('Comida', null),
  ('Transporte', null),
  ('Servicios', null),
  ('Entretenimiento', null),
  ('Cerveza', null),
  ('Arbitraje', null),
  ('Otros', null);

-- 4. La llave foránea. Por ahora puede ir vacía, porque la app publicada no la llena.
-- "on delete restrict": no se puede borrar una categoría que tenga gastos.
alter table gastos
  add column categoria_id bigint references categorias on delete restrict;

create index gastos_categoria_id on gastos (categoria_id);

-- 5. Conectar los gastos viejos con su categoría general, por nombre.
update gastos g
  set categoria_id = c.id
  from categorias c
  where c.user_id is null and c.nombre = g.categoria;

-- 6. Un gasto solo puede usar una categoría que su dueño puede ver
-- (las generales o las suyas). El "exists" respeta la política de ver categorías.
drop policy "Anoto mis gastos" on gastos;
create policy "Anoto mis gastos" on gastos
  for insert with check (
    auth.uid() = user_id
    and (categoria_id is null or exists (select 1 from categorias c where c.id = gastos.categoria_id))
  );

drop policy "Edito mis gastos" on gastos;
create policy "Edito mis gastos" on gastos
  for update using (auth.uid() = user_id) with check (
    auth.uid() = user_id
    and (categoria_id is null or exists (select 1 from categorias c where c.id = gastos.categoria_id))
  );

commit;

-- Revisión (córrela aparte, después): debe dar 0. Si da más, hay gastos con un
-- nombre de categoría que no está en la lista y hay que revisarlos antes de la 006.
-- select count(*) from gastos where categoria_id is null;
