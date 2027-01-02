-- H23 (#59): límite de gasto mensual por categoría.
--
-- El límite no puede ser una columna de categorias: las categorías generales
-- (user_id vacío) son una sola fila compartida por todos los usuarios.
-- Por eso va en una tabla aparte, con una fila por usuario y categoría.

begin;

-- 1. La tabla. Un usuario tiene como máximo un límite por categoría.
create table limites_categoria (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  categoria_id bigint not null references categorias on delete cascade,
  monto numeric(10,2) not null check (monto > 0),
  primary key (user_id, categoria_id)
);

alter table limites_categoria enable row level security;

-- 2. RLS: solo veo y toco mis límites, y solo sobre categorías que puedo ver
--    (las generales y las mías), no sobre las personales de otro usuario.
create policy "Veo mis límites" on limites_categoria
  for select using (auth.uid() = user_id);

create policy "Creo mis límites" on limites_categoria
  for insert with check (
    auth.uid() = user_id
    and exists (
      select 1 from categorias c
      where c.id = limites_categoria.categoria_id
        and (c.user_id is null or c.user_id = auth.uid())
    )
  );

create policy "Cambio mis límites" on limites_categoria
  for update using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from categorias c
      where c.id = limites_categoria.categoria_id
        and (c.user_id is null or c.user_id = auth.uid())
    )
  );

create policy "Borro mis límites" on limites_categoria
  for delete using (auth.uid() = user_id);

-- 3. "Borrar todos mis datos" también borra los límites. Sin esto, mis límites
--    sobre categorías generales sobrevivirían (el cascade solo los borra
--    cuando se borra la categoría, y las generales no se borran).
create or replace function borrar_mis_datos() returns void
language sql security invoker set search_path = public as $$
  delete from limites_categoria where user_id = auth.uid();
  delete from gastos where user_id = auth.uid();
  delete from categorias where user_id = auth.uid();
  delete from perfiles where user_id = auth.uid();
$$;

commit;

-- Comprobación (correr aparte): deben salir 4 políticas.
-- select policyname from pg_policies where tablename = 'limites_categoria';
