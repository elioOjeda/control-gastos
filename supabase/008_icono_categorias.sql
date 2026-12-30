-- H30 (#78): cada categoría puede tener un ícono.
-- Se guarda una clave corta (por ejemplo 'barbell'); el código decide cómo se dibuja.
-- Opcional: sin ícono, la app muestra la inicial. No rompe la app publicada (no usa la columna).
-- Se corrió a mano en Supabase > SQL Editor el 2026-12-29. Revisión: 0 generales sin ícono.

begin;

-- 1. La columna. Sin lista fija de claves en la base: agregar un ícono nuevo solo cambia el código.
alter table categorias
  add column icono text check (length(icono) between 1 and 30);

-- 2. Las 7 generales conservan el ícono que ya tenían.
update categorias set icono = 'tools-kitchen-2' where user_id is null and nombre = 'Comida';
update categorias set icono = 'car'             where user_id is null and nombre = 'Transporte';
update categorias set icono = 'bolt'            where user_id is null and nombre = 'Servicios';
update categorias set icono = 'movie'           where user_id is null and nombre = 'Entretenimiento';
update categorias set icono = 'beer'            where user_id is null and nombre = 'Cerveza';
update categorias set icono = 'scale'           where user_id is null and nombre = 'Arbitraje';
update categorias set icono = 'package'         where user_id is null and nombre = 'Otros';

commit;

-- Revisión (córrela aparte, después): debe dar 0.
-- select count(*) from categorias where user_id is null and icono is null;
