# ADR 002: Categorías en la base de datos

- **Fecha:** 2026-12-22
- **Estado:** Aceptada

## Contexto

Hoy las 7 categorías (Comida, Transporte, Servicios, Entretenimiento, Cerveza, Arbitraje y Otros) están escritas en el código, en la constante `CATEGORIAS` de `src/App.jsx`. Para agregar una hay que cambiar el código y publicar otra vez.

Dos historias necesitan que las categorías vivan en la base de datos:

- **H27 (#64):** cada usuario crea sus propias categorías (boceto: "+ Nueva" en Añadir y "Gimnasio · Personalizada" en Categorías).
- **H8 (#10):** el superadmin administra las categorías que usan todos.

La app todavía no tiene rol de superadmin. Ese rol también lo necesitan H6, H7 y H9.

## Decisión

**Una sola tabla `categorias`** para las generales y las personales:

| Columna | Qué guarda |
|---|---|
| `id` | Número único de la categoría |
| `nombre` | El nombre, por ejemplo "Gimnasio" |
| `user_id` | **Vacío** (`null`) = general, de todos. **Con valor** = personal, de ese usuario |
| `creada` | Cuándo se creó |

- El nombre no se repite dentro de lo que ve un usuario: dos personas pueden tener "Gimnasio", pero una misma persona no puede tener dos.
- La migración carga las 7 categorías de hoy como generales.

**Seguridad (RLS):**

- **Ver:** las generales y las mías.
- **Crear, cambiar y borrar:** solo las mías.
- **Generales:** nadie las cambia desde la app por ahora. Se cambian con SQL hasta que exista el rol de superadmin.

**Íconos:** las generales siguen usando el mapa de `IconoCategoria.jsx`. Una categoría sin ícono muestra su inicial.

**Cómo un gasto guarda su categoría: por su id.** Una columna nueva `gastos.categoria_id` apunta a `categorias.id` (llave foránea). La app muestra el nombre buscándolo en `categorias`.

El cambio se hace en dos migraciones, para no romper la app publicada (solo hay una base de datos y es la de producción):

1. **Ampliar:** crear `categorias`, agregar `categoria_id` (por ahora puede ir vacía) y llenarla en los gastos viejos buscando su nombre. La app publicada sigue funcionando con `categoria`.
2. Publicar la app que guarda y lee `categoria_id`.
3. **Contraer:** llenar los gastos que se hayan anotado en medio, hacer `categoria_id` obligatoria y borrar la columna `categoria`.

**Alternativa descartada:** seguir guardando el nombre en `gastos.categoria`. Era más simple, pero al renombrar una categoría sus gastos viejos se quedaban con el nombre anterior, y la base de datos no podía impedir un gasto con una categoría que no existe.

## Por qué

- **Una tabla y no dos:** las generales y las personales tienen las mismas columnas. Con una tabla, el desplegable sale de una sola consulta.
- **`user_id` vacío para las generales:** es la forma más simple de decir "no es de nadie, es de todos", y RLS lo puede revisar.
- **Id y no nombre:** es el diseño relacional normal. Renombrar una categoría actualiza todos sus gastos, y la llave foránea protege los datos. En la fase 2, Laravel trabaja las relaciones así.
- **Dos migraciones (ampliar y contraer):** cada paso deja la app publicada funcionando, porque nunca se quita algo que la versión en uso todavía necesita.
- **Superadmin después:** el rol sirve para 4 historias (H6, H7, H8 y H9), así que conviene construirlo una vez, en su propio sprint.

## Consecuencias

- El Sprint 7 es solo "categorías del usuario". La H8 se hace en el sprint de superadmin.
- La constante `CATEGORIAS` se borra cuando la app lea las categorías de la base de datos.
- Las categorías borradas con "Restaurar" (boceto) no entran en este sprint.
- Más trabajo en el código: la app guarda `categoria_id` y busca el nombre para mostrarlo, en Añadir, Inicio, Reportes y la edición de gastos.
- Una categoría con gastos no se puede borrar mientras la llave foránea la use. Qué hacer en ese caso se decide en la historia de categorías borradas.
- Las migraciones de categorías serán la `005` (ampliar) y la `006` (contraer), así que la de "Borrar todos mis datos" (#66) usará el siguiente número libre.
