# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Personal expense tracker (amounts in quetzales, GTQ) built as a learning project. The owner, Zetsu, is a junior developer learning the company workflow. They write the React code themselves and Claude reviews it, so explain and review changes to `src/*.jsx` instead of editing them, unless asked. Claude usually writes the SQL migrations, workflows, CSS and docs.

The stack and roadmap are in `docs/decisiones/001-stack.md`. Phase 1 (current) is React + Vite + Supabase on GitHub Pages. Phase 2 will replace Supabase with Laravel + PostgreSQL in Docker and keep the React frontend. User stories are GitHub issues with acceptance criteria. `v1.html` is the old localStorage version, kept only for reference.

## Commands

```bash
npm run dev                # http://localhost:5173/control-gastos/ (note the base path)
npm run lint               # ESLint
npm run build              # production build into dist/
npx prettier --check src   # formatting (Prettier defaults, not a dependency)
npm test                   # Vitest, once, with TZ=America/Guatemala
npm run test:watch         # Vitest in watch mode (run it in its own terminal tab)
```

Vitest tests cover only the pure logic in `src/logica.js` (dates, totals, CSV), in `src/logica.test.js`. Put new pure logic there with a test, not inside components. There are no component or end-to-end tests yet, so UI is still checked by hand in the browser against the issue's acceptance criteria. The test script pins `TZ=America/Guatemala` so date tests give the same result locally and on GitHub (UTC). Claude has no app password: logged-in checks are done by Zetsu, who sends screenshots.

## Things the code does not show

- Supabase migrations (`supabase/NNN_*.sql`) are run by hand in the SQL Editor, because nothing applies them automatically. Add a new numbered file instead of editing an old one, since old ones have already run.
- There is one Supabase environment, and it is production. Ship the migration before the code that needs it, or the deployed app breaks.
- Security relies on RLS (`auth.uid() = user_id`). Each new operation on a table needs its own policy, and update policies need both `using` and `with check`, because without one Supabase silently affects zero rows.
- Only the publishable key may be used in the frontend, because everything in `src` ships to the browser. Values live in `.env.local` (gitignored); restart the dev server after changing it.
- Dates are stored in UTC, and the app filters and shows them in local time (Guatemala, UTC-6). Compare local year and month, not the UTC text.
- The deploy keeps `hornear` and `publicar` as two jobs to avoid an artifact race. Its check on PRs is named `probar`, and both run lint, `npm test` and build.

## Workflow

- Issue → branch → small Conventional Commits in Spanish → PR → Claude's review → squash merge with `--delete-branch`. Zetsu runs every git and GitHub command; Claude gives the command and then checks the result.
- Branches: `feat/…`, `fix/…`, `chore/…`. Sprints are GitHub milestones ("Sprint N").
- PR bodies: `Closes #N` (or `Refs #N` when an issue spans several PRs), Qué cambia, Pruebas, and when relevant Siguiente, Fuera de alcance and Decisiones de UX.
- Start commit and PR commands with `npx prettier --check src &&`, so formatting errors stop them before anything is pushed.
