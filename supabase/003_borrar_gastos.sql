-- H10 (#12): cada usuario solo puede borrar sus propios gastos (RLS).
-- Se corre a mano en Supabase > SQL Editor.

create policy "Borro mis gastos" on gastos
  for delete using (auth.uid() = user_id);
