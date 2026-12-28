-- H27 (#64), ADR 002, paso 2 de 2 (contraer), parte 2: borra la columna vieja gastos.categoria.
-- La app publicada (PR #74) ya no la lee ni la escribe; el nombre se obtiene de categorias
-- por categoria_id. DESTRUCTIVA: hacer respaldo CSV de gastos antes de correrla.
-- Se corrió a mano en Supabase > SQL Editor el 2026-12-28, con respaldo CSV previo.
-- Revisión: 0 filas (la columna ya no existe); la app publicada funciona.

alter table gastos drop column categoria;

-- Revisión (córrela aparte, después): debe dar 0 filas (la columna ya no existe).
-- select column_name from information_schema.columns
--   where table_name = 'gastos' and column_name = 'categoria';
