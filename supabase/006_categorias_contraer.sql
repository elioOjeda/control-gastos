-- H27 (#64), ADR 002, paso 2 de 2 (contraer), parte 1: categoria_id pasa a ser obligatoria
-- y gastos.categoria opcional. La app publicada (PR #72) envía los dos campos, así que sigue
-- funcionando. La columna gastos.categoria se borra después, en la migración 007.
-- Se corrió a mano en Supabase > SQL Editor el 2026-12-28. Revisión: 0 gastos sin categoria_id.

begin;

-- 1. Rellenar los gastos que la app vieja guardó sin categoria_id (antes del PR #72).
update gastos g
set categoria_id = c.id
from categorias c
where g.categoria_id is null
  and c.user_id is null
  and c.nombre = g.categoria;

-- 2. Todo gasto debe tener categoría. Si algún gasto quedó sin categoria_id, esta línea
--    falla y, gracias al begin/commit, no se cambia nada.
alter table gastos alter column categoria_id set not null;

-- 3. El nombre deja de ser obligatorio, para que la app pueda dejar de enviarlo.
alter table gastos alter column categoria drop not null;

commit;

-- Revisión (córrela aparte, después): debe dar 0.
-- select count(*) from gastos where categoria_id is null;
