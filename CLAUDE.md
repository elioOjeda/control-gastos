# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Personal expense tracker (amounts in quetzales, GTQ) built as a learning project. The owner, Zetsu, is a junior developer learning the company workflow: they write the React code themselves, and Claude reviews it. Unless asked, explain and review changes to `src/*.jsx` instead of editing them. Claude usually writes the SQL migrations, workflows and CSS.

Stack and roadmap are recorded in `docs/decisiones/001-stack.md`. Phase 1 (current) is React + Vite + Supabase, deployed to GitHub Pages. Phase 2 will replace Supabase with Laravel + PostgreSQL + Nginx in Docker Compose and keep the React frontend. User stories (H1–H14) and their acceptance criteria are in `docs/requerimientos.md` and in the GitHub issues. `v1.html` is the old single-file localStorage version, kept for reference.

## Commands

```bash
npm run dev      # dev server at http://localhost:5173/control-gastos/ (note the base path)
npm run lint     # ESLint, the only automated check
npm run build    # production build into dist/
npx prettier --check src   # formatting check (Prettier is not a dependency; defaults are used)
```

There is no test framework. Verify features by hand in the browser against the issue's acceptance criteria.

## Architecture

- `src/App.jsx` holds all app state and Supabase calls in one component. It subscribes to `supabase.auth.onAuthStateChange`. When there is no session it returns early with `<Login />` and `<Registro />`, so every hook and handler must be declared above that `if (!sesion)` return. A second effect keyed on `[sesion]` loads the user's `gastos` and `perfiles` row. On logout, state is reset by hand (`setGastos([])`, default budget 6500) so data doesn't leak to the next user.
- After each insert, update or delete, local state is updated from the row Supabase returns (`.select().single()`), not by refetching.
- "Del mes" filtering uses `fecha.startsWith(YYYY-MM)` in UTC.
- `src/CampoClave.jsx` is the shared password input with a show/hide toggle, used by Login and Registro.
- `src/supabase.js` creates the client from `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Locally these come from `.env.local` (gitignored). Restart the dev server after changing it. Only the publishable key belongs in the frontend.

## Database (Supabase)

- `supabase/NNN_*.sql` are numbered migrations. They are **run by hand in the Supabase SQL Editor**; nothing applies them automatically. Add a new numbered file instead of editing an old one.
- Security relies entirely on RLS. `user_id` defaults to `auth.uid()`, and every table has per-operation policies of the form `auth.uid() = user_id` (update policies use both `using` and `with check`). A new operation (for example delete on a new table) needs its own policy, or Supabase will silently affect zero rows.
- Supabase has a single environment, which is production. Ship the migration before the code that depends on it.

## CI/CD

- `.github/workflows/ci.yml` runs on PRs to `main`: `npm ci`, lint, build (no secrets). Its check is named `probar`.
- `.github/workflows/deploy.yml` runs on push to `main`. The `hornear` job builds with the Supabase values from repo secrets and uploads the Pages artifact. The `publicar` job (`needs: hornear`) deploys. They stay as two jobs to avoid an artifact race.
- `vite.config.js` sets `base: "/control-gastos/"` for GitHub Pages.
- Dependabot (`.github/dependabot.yml`) runs weekly for npm (minor and patch grouped) and GitHub Actions.

## Workflow conventions

- Every change goes Issue → branch → small Conventional Commits → PR → review → squash merge with `--delete-branch`.
- Branch names: `feat/<issue>-<slug>`, `chore/<issue>-<slug>`.
- Commit messages are in Spanish (`feat: …`, `fix: …`, `refactor: …`, `feat(db): …` for migrations).
- PR bodies use `Closes #N` (or `Refs #N` when an issue spans several PRs), a "Qué cambia" list, a "Pruebas" checklist and, when relevant, "Fuera de alcance".
- Sprints are GitHub milestones ("Sprint N").
- Code is Prettier-formatted with defaults: double quotes, semicolons, 2-space indent.
