-- H10 (#12): cada usuario solo puede editar sus propios gastos (RLS).
-- using: solo puedo tocar filas mías. with check: la fila sigue siendo mía al guardar.
-- Se corre a mano en Supabase > SQL Editor.

create policy "Edito mis gastos" on gastos
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
