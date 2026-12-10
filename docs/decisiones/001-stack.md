# ADR 001: Stack tecnológico

- **Fecha:** 2026-12-10
- **Estado:** Aceptada

## Contexto

La app de gastos v1 es un solo `index.html` con datos en `localStorage`. La v2 necesita login, roles (superadmin y usuario) y datos compartidos entre el celular y la compu (ver `docs/requerimientos.md`).

Zetsu quiere aprender full stack. A futuro quiere aprender PHP, Laravel, PostgreSQL, Nginx, Docker y Docker Compose. Docker lo usará en su trabajo.

## Decisión

Avanzar en dos fases.

**Fase 1 (ahora):**

| Capa | Tecnología |
|---|---|
| Frontend | React + Vite, luego TypeScript y Tailwind CSS |
| Base de datos, login y roles | Supabase (PostgreSQL + SQL + RLS) |
| Producción | GitHub Pages |

**Fase 2 (después):** cambiar el backend de Supabase a **Laravel (PHP) + PostgreSQL + Nginx**, todo en **Docker Compose**. El frontend en React se mantiene.

## Por qué

- Supabase permite tener login y datos compartidos pronto, con menos piezas.
- Supabase usa PostgreSQL, así que el SQL que se aprenda sirve en la fase 2.
- Cambiar de backend con el mismo frontend es una "migración", algo que pasa en empresas reales.

## Consecuencias

- Docker y Laravel se aprenden más tarde.
- Supabase y Laravel hacen lo mismo, así que en la fase 2 Supabase se retira.
- GitHub Pages no corre PHP: para la fase 2 hará falta un servidor.
