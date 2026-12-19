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
- Docs: `docs/spec.md` describes the product as it stands, and the MVP's intent and plan are in `docs/changes/mvp/`.

## Known limits

- SQLite takes one writer at a time. Many parallel writes fail with "database is locked". A single user never hits this, and the scale test creates its records one at a time.
- The funnel leaves out lost deals, because the app keeps no record of how far they got.

## Still to do by hand

Open the app in each real browser and click through every section: Safari, Firefox and Edge, plus Chrome. The automated tests only run Chrome. Look for layout slips, the drag on the board, and Ctrl K (Cmd K on a Mac).

## Review findings, 2026-12-19

From the review of `d698493..main` against `docs/REVIEW.md`.

### Important

- [x] 1. Deleting an organization fails with a 500 when activities still point to it after its contacts or deals moved away.
- [x] 2. A failed delete shows no message in the dialog.
- [x] 3. Edit forms show a blank organization and main contact on a freshly loaded page.
- [x] 4. A deal created directly in Won skips the Won rules.
- [x] 5. A response can be sent before the change is committed.
- [x] 6. Scrolling during a drag can drop the card in the wrong place.
- [x] 7. Changing the stage to Won and the close date in one edit records the new date as the expected close.

1 to 6 are fixed on the `fix-review-findings` branch and 7 on `fix-expected-close`, each with a test. Two choices made while fixing:

- 1: the delete is blocked. An organization holding only automatic entries from moved deals can't be deleted while those deals exist.
- 4: a past close date is kept and a later one becomes today. Editing a deal that is already Won can still set a future date, which leaves it out of the dashboard's monthly figures.

### Spec and plan

- [ ] The by-hand browser check (Safari, Firefox, Edge, Chrome) is still to do.
- [x] The spec names shadcn/ui, but the base components are hand-written on Radix. The spec now says so.
- [ ] The plan lists tests for `KpiTile`, and there are none.

### Nits

- [ ] A search with no matches on Organizations says "No organizations yet".
- [ ] From reading the code only: a failed "Mark done" on the dashboard leaves the follow-up hidden with no message.
