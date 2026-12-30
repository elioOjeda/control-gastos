-- H28 (#66): borrar todos mis datos (gastos, categorías propias y presupuesto) de una vez.
-- Borra los DATOS, no la cuenta: el correo y la contraseña siguen existiendo.
-- No rompe la app publicada (nadie llama la función todavía).
-- Se corrió a mano en Supabase > SQL Editor el 2026-12-29. Revisión: 1 fila ("Borro mi perfil").

begin;

-- 1. Sin esta política, Supabase ignora el borrado del perfil sin avisar (0 filas).
create policy "Borro mi perfil" on perfiles
  for delete using (auth.uid() = user_id);

-- 2. Una sola llamada desde la app = una sola transacción: se borra todo o nada.
--    security invoker: corre con los permisos de quien la llama, así que RLS sigue
--    aplicando y solo puede borrar lo de ese usuario.
--    Orden: gastos antes que categorías, porque gastos.categoria_id es "on delete restrict".
create function borrar_mis_datos() returns void
  language sql
  security invoker
  set search_path = public
as $$
  delete from gastos where user_id = auth.uid();
  delete from categorias where user_id = auth.uid();
  delete from perfiles where user_id = auth.uid();
$$;

-- 3. Solo usuarios con sesión pueden llamarla.
revoke execute on function borrar_mis_datos() from public, anon;
grant execute on function borrar_mis_datos() to authenticated;

commit;

-- Revisión (debe devolver 1 fila: la política existe):
-- select policyname from pg_policies where tablename = 'perfiles' and cmd = 'DELETE';
