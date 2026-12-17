# Status

## Run it

Needs Node 24 or later, `uv` and Google Chrome (for the end-to-end tests).

- `npm install` and `uv sync`, once
- `npm run dev` starts the backend (port 8000) and the frontend (http://localhost:5173)
- `npm run seed` resets the database (`data/accountable.db`) to the sample data
- `npm test` runs pytest, Vitest and Playwright. The tests use their own database and a fixed date, `2026-12-17`

A new database is filled with the sample data when the backend starts.

## Done

- Phase 1, foundation: skeleton, tables, seed, brand theme and app shell with empty pages.
- Phase 2, the three tables: organizations, contacts and deals end to end (API, tables, forms, delete checks R1 to R6, R7, R8, record pages without timelines).
- Phase 3, activities and moves: activities (R11, R12), timelines on all three record pages, the move endpoint with R7, R9, R10 and ordering.
- Phase 4, the pipeline: board, drag and drop with optimistic update and rollback, add from a column, search and filter chips.

- Phase 5, the dashboard: tiles with change chips and sparklines, revenue line and won-deals bars (24 months, last 12 shown), cumulative funnel, follow-ups in three groups with mark done, recent activity, needs attention.
- Phase 6, the chrome: global search (Ctrl K or Cmd K, grouped, Enter opens the first), the New menu on every page, sidebar counts with the overdue badge.
- Phase 7, polish: loading skeletons, plain-English errors (including an unreachable server), empty tables with an add button, a look pass against Mockup A, and a scale test with 1,000 records per table.

## Known limits

- SQLite takes one writer at a time. Many parallel writes fail with "database is locked". A single user never hits this, and the scale test creates its records one at a time.
- The funnel leaves out lost deals, because the app keeps no record of how far they got.

## Still to do by hand

Open the app in each real browser and click through every section: Safari, Firefox and Edge, plus Chrome. The automated tests only run Chrome. Look for layout slips, the drag on the board, and Ctrl K (Cmd K on a Mac).
