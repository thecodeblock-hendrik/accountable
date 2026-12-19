# Plan: building the Accountable MVP

This plan follows `docs/intent.md` and `docs/spec.md`. The repository has no code yet, so nearly every file below is new. Requirement numbers (G, T, R, P, L, D) are from the spec.

## Files that change

### Existing files

| File | Change |
| --- | --- |
| `docs/STATUS.md` | Says "The project has not yet started." Replace it with how to run the app, then update it at the end of every phase. |
| `.gitignore` | Add the SQLite files (`data/`, `*.db`) and the Playwright output folders if they aren't there yet. |
| `docs/intent.md` | Already updated with the search bar, Needs attention, the pipeline filters, the funnel percentages, the Won close date and the contact move block. Keep it in step with the spec. |
| `docs/spec.md` | Already updated with the `ACCOUNTABLE_TODAY` setting, the clock module and the meaning of `index` in a move. Update it if a risk below changes a decision. |

`README.md` stays as it is, because it is the course's own guide.

### Root

- `package.json`, `package-lock.json`: workspace for `frontend/`, and the scripts `dev`, `test` and `seed`. `dev` starts the backend and the frontend together, and the scripts must work on Mac, Linux and Windows.
- `pyproject.toml`, `uv.lock`: FastAPI, SQLAlchemy, Pydantic, pytest and the server, all added with `uv add`.
- `playwright.config.ts`: uses the installed Google Chrome, starts the app itself on a test database, and fails a test on any console error.

### Backend (`backend/`)

- `app/main.py`, `app/db.py`, `app/schemas.py`, `app/rules.py`, `app/seed.py`, `app/clock.py` (today's date, which tests can fix).
- `app/routes/`: `organizations.py`, `contacts.py`, `deals.py`, `activities.py`, `pipeline.py`, `dashboard.py`, plus `search.py` and `counts.py` for G8 and G10.
- `tests/`: `conftest.py` (a temporary database and a fixed today), then one test file per area, listed under Proof.

### Frontend (`frontend/`)

- Setup: `package.json`, `vite.config.ts` (with the `/api` proxy), TypeScript and Tailwind configuration, `index.html`, `components.json` for shadcn.
- `src/theme/`: brand colors, fonts and the stage colors.
- `src/api/`: typed fetch functions and query hooks for every endpoint.
- `src/components/`: `AppShell`, `Sidebar`, `TopBar`, `GlobalSearch`, `NewMenu`, `DataTable`, `RecordForm`, `ConfirmDelete`, `Timeline`, `ActivityForm`, `Money`, `StageTag`, `StatusTag`, `Avatar`, `KpiTile`, `Sparkline`, `Funnel`.
- `src/pages/`: `Dashboard`, `Organizations`, `OrganizationDetail`, `Contacts`, `ContactDetail`, `Deals`, `DealDetail`, `Pipeline`, and the cards, columns and filters under `pipeline/`.
- `src/lib/`: money formatting, relative dates, funnel percentages.
- Unit tests sit beside the code they test, as `*.test.ts` and `*.test.tsx`.

### End to end (`e2e/`)

- `fixtures.ts`: the console-error check, a reset to the sample data before each file, and helper steps such as dragging a card.
- One spec file per success criterion of the intent (see Proof).

## Order of work

Seven phases. Each is built in small steps, backend first, and each step ends with its tests passing and a look in the browser. Each phase ends with a commit and an update to `docs/STATUS.md`.

### Phase 1: Foundation (spec build steps 1 to 3)

1. Repo skeleton: root workspace, `backend/`, `frontend/`, `npm run dev` showing a page that reads a health endpoint. One placeholder test of each kind, so `npm test` runs all three layers (pytest, Vitest, Playwright).
2. Database tables, constraints and indexes (G2, the database rules), the seed with 24 months of sample data (G5), `npm run seed`, the test database and fixed-today setup.
3. Brand theme, local fonts and the app shell: sidebar, top bar with the search box and New button drawn but not working, and five empty pages (G4, G10 layout only).

Done when: `npm run dev` opens the shell on a seeded database with no internet, every section is reachable, and `npm test` passes.

### Phase 2: The three tables (spec build steps 4 to 6)

1. Organizations end to end: the API, `DataTable`, the form panel, the delete confirmation with `GET /deletion-impact`, and the page (T1 to T6, R1, P1 without the timeline). The shared pieces are built here and reused.
2. Contacts: status filter, R2, R5 and R6 (T3, P2 without the timeline).
3. Deals: value to the cent, probability and the late rule, and the `Money` component (R5, R7, R8, P3 without the timeline).

Done when: all three tables can add, search, sort, edit and delete, blocked deletes explain themselves, and the data survives a refresh and a restart.

### Phase 3: Activities and deal moves (spec build steps 7 and 8)

1. Activities: create, edit, delete, mark done, and the organization stamp (R3, R4, R11, R12).
2. Timelines on the organization, contact and deal pages (P1 to P4).
3. The move endpoint: stage, probability, reordering, the close date and customer promotion on Won, and the automatic timeline entries (R7, R9, R10). Tested through the API only.

Done when: every rule R1 to R12 has a passing backend test, and the timelines show the right entries for the sample data, including activities left behind at an old organization.

### Phase 4: The pipeline (spec build step 9)

1. Read-only board: the `GET /pipeline` endpoint, columns, cards, totals, the summary strip and the 50-card limit (L1, L2, L4, L7).
2. Drag and drop with dnd-kit, the optimistic update and its rollback (L3, L4).
3. Adding a deal from a column, the filter chips and the deal search (L5, L6, L8).

Done when: a card dropped anywhere stays there after a refresh, the totals change on drop, and a failed move puts the card back.

### Phase 5: The dashboard (spec build step 10)

1. The `GET /dashboard` endpoint and its backend tests, with a small known data set for the figures (D1 to D8).
2. The tiles and the two charts, then the funnel, then follow-ups with mark done, recent activity and Needs attention. The `dataviz` skill is read before the charts.
3. The greeting line and the label (D9).

Done when: the dashboard's figures match a hand count on the test data, and marking a deal won or a follow-up done changes them.

### Phase 6: Search, New menu and counts (spec build step 11)

1. `GET /search` and `GET /counts`.
2. `GlobalSearch` with Ctrl K, the New menu, and the sidebar counts and overdue badge (G8, G9, G10).

Done when: the top bar and sidebar work on every page.

### Phase 7: Polish and acceptance (spec build steps 12 and 13)

1. Empty and loading states, error messages in plain English, and a pass over every screen against Mockup A.
2. A 1,000-row check: seed 1,000 records per table and check the tables, the search and the board stay smooth (G3).
3. The full end-to-end run, then the by-hand check in a real browser: every section and action, each screen by eye, no console errors (intent success criterion 8). Repeat the main flows in Safari, Firefox and Edge.
4. Update `docs/STATUS.md` with how to run, reset and test the app.

Done when: all eight success criteria of the intent are met and checked.

## Risks

| # | Risk | What to do |
| --- | --- | --- |
| 1 | The intent and the spec could drift apart again as the build changes things. | The intent now covers the search bar, Needs attention, the pipeline filters, funnel percentages, the Won close date and the contact move block. Change both documents together. |
| 2 | Drag and drop with several columns is the hardest interaction. The optimistic update, the dashed slot and the server's ordering have to agree. Playwright drags can be unreliable. | Build the read-only board first. Use dnd-kit's keyboard and pointer sensors, and write the e2e drag helper with explicit mouse steps. Test the ordering on the backend alone first. |
| 3 | The `index` in a move is easy to get wrong: index in the target column before or after the card is removed, when moving within a column. | The spec defines it: the position in the column after the card is removed, counting from 0. Cover moves up, down, to the top, to the bottom and between columns with backend tests. |
| 4 | "Today" changes every day, so the late rule, overdue counts, relative dates and the charts can't be tested against a fixed result. | One clock module in the backend, with `ACCOUNTABLE_TODAY` to fix it, as the spec now says. The tests and the sample data both use it. |
| 5 | Money: cents and rounding errors, and `Intl` formatting for South Africa gives "R 48 000,00", not the spec's "R48,000.00". | Money is always integer cents. Write our own formatter and test it, including 0, values below R1 and large values. Round expected revenue once, in the backend. |
| 6 | R6 blocks a contact with deals from changing organization, but intent criterion 5 describes a contact moving organization. | The intent now says a contact without deals moves. The e2e test for criterion 5 uses a contact without deals, and a second test checks the block. |
| 7 | R9 sets a deal's close date to today when it moves to Won, so the monthly charts change when a card moves. | Test it in both the backend and the dashboard e2e. The stage-change entry keeps the old date. |
| 8 | `npm run dev` must start two programs on Mac, Linux and Windows, with environment variables and `uv`. Node 26 is very new, and some libraries may lag. | Prove the skeleton in phase 1 before anything else. Use a cross-platform runner and `cross-env`. Pin versions in the lockfiles. If a library fails on Node 26, fall back to 24, which the stack allows. |
| 9 | Fonts and icons must work with no internet. A stray CDN link would only show up offline. | Use Fontsource packages. One e2e check blocks all external requests and fails if any are made. |
| 10 | Performance with 1,000 rows: sorting and search in the browser, and 1,000 cards on the board. | The 50-card limit per column (L7), a short delay on search typing, and a phase 7 test with 1,000 records per table. |
| 11 | The e2e suite covers Chrome only, but the intent wants Chrome, Safari, Firefox and Edge. | Check the main flows by hand in the other three in phase 7. Drag and drop and date handling are the likeliest differences. |
| 12 | The brand has no logo, six stages for five colors, and bright colors that are weak for small text and thin lines. | Use the spec's text wordmark and stage colors. Check contrast on every chart and tag, and darken text colors where needed. |
| 13 | The spec is large, and a seed with 24 months of realistic data is a lot of work to get right. | Keep steps small, commit after each one, and write the seed in layers: organizations and contacts, then deals, then activities. Check it by looking at the dashboard. |

## Proof

`npm test` runs every test below and fails if any fails. The tests use their own database, a fixed today, and never touch real data.

### Backend unit tests (pytest, `backend/tests/`)

| File | What it proves |
| --- | --- |
| `test_database.py` | Foreign keys are on and don't cascade. An activity with both or neither of contact and deal is refused. Money round-trips as cents. |
| `test_organizations.py` | Create, list, update, delete. R1: a delete is blocked with contacts or deals, and the message gives both counts. |
| `test_contacts.py` | Status filter. R2 and R3: blocked with deals, otherwise deletes its activities and reports the count first. R5: an organization is required. R6: a change of organization is blocked with deals and names them. Allowed without deals. |
| `test_deals.py` | R5: the main contact must belong to the deal's organization. R7: a new deal gets its stage's probability, and a hand-set value is kept until the stage changes. R8: expected revenue rounds to the cent, and the late flag is true only for open deals before today. R4: delete removes activities. Changing a deal's organization needs a new contact. |
| `test_activities.py` | R11: the organization is stamped when logged and stays after the contact or deal moves. R12: user activities can be edited and deleted, automatic entries can't. Marking a follow-up done. |
| `test_timelines.py` | Organization, contact and deal timelines: newest first, the right entries, and the contact's own activities only (P2). |
| `test_moves.py` | R7 and R10: stage, probability and a timeline entry on every move. R9: a move to Won sets the close date to today, records the old date, makes the contact a customer once, and adds a contact timeline entry. Moving out of Won changes neither. Ordering: to the top, middle and bottom of a column, within a column up and down, between columns, and positions staying consecutive. |
| `test_pipeline.py` | Cards grouped by stage in position order. Column and board totals count open deals correctly and every deal in a column (L7). Follow-up date and late flag on cards. |
| `test_dashboard.py` | On a small known data set: the tile figures, the change against the previous 12 months, 12 months with zeros for empty months (D7), the funnel values (Lost excluded), follow-ups in three groups, 10 recent entries, Needs attention. A deal moved to Won and a new follow-up change the figures. |
| `test_search_counts.py` | Search finds each kind by name, caps at 5 per kind, and is case-insensitive. Counts match the data, including overdue follow-ups. |
| `test_seed.py` | The seed fills every table with the numbers in the spec, covers every stage, status and follow-up case, and runs twice without error. The reset brings back the sample data. |

### Frontend unit tests (Vitest, beside the code)

| Area | What it proves |
| --- | --- |
| `lib/money` | R12.50, R48,000.00, zero, values below R1, and the short forms 48K, 62.5K and 1.2M. |
| `lib/dates` | "in 5 days", "16 days late", and the plain date beyond 30 days and for Won and Lost. |
| `lib/funnel` | The percentages between stages and the share reaching Won. |
| `DataTable` | Search is case-insensitive over the right columns, sorting toggles the direction, and the status filter combines with search. |
| `RecordForm` and the deal form | Required fields, a contact limited to the chosen organization, and a value to the cent only. |
| `ConfirmDelete` | Shows the blocking message or the activity count. |
| `Pipeline` | A drop updates the cards and totals at once, a failed move restores them, and the 50-card limit with "Show more". |
| `Funnel`, `KpiTile`, `Avatar` | Segment widths follow values, chips are green or Raspberry by sign, and initials are stable. |
| `GlobalSearch` | Ctrl K and Cmd K focus it, results are grouped, and Enter opens the first result. |

### End to end tests (Playwright, installed Chrome, `e2e/`)

Every test fails on any browser console error. The database is reset to the sample data before each file.

| Spec file | Intent criterion | What it does |
| --- | --- | --- |
| `start.spec.ts` | 1 | Starts the app from the one command, lands on the dashboard, and sees sample data on every screen. Blocks all external requests to prove it works offline. |
| `tables.spec.ts` | 2 | For each of organizations, contacts and deals: add, search, sort, edit, delete with confirmation, then reload. A restart check restarts the server and confirms the data is still there. The reset command brings back the sample data. |
| `links-and-blocks.spec.ts` | 3 | Filters contacts by status. Each record page shows its linked records. Blocked deletes for an organization with contacts or deals and for a contact with deals show a clear message. |
| `pipeline.spec.ts` | 4 | Drags a card to another column, then up and down within a column. Checks the stage and probability in the deals table, totals before and after, the position after a reload, adding a deal from a column, and late cards standing out. |
| `activities.spec.ts` | 5 | Logs a note, call and email with a follow-up on a contact and a deal. Checks the timelines, a stage-change entry, the organization timeline, and a contact without deals moving organization (earlier activities stay behind, new ones follow). A deal moved to Won makes its contact a customer. Marking a follow-up done removes it from the dashboard and keeps it in the timeline. |
| `dashboard.spec.ts` | 6 | Checks each tile, the funnel, the follow-up groups and Needs attention against known figures. Marks a deal won and logs a follow-up, then checks that the figures change. |
| `chrome-bar.spec.ts` | G8 to G10 | Search with Ctrl K, the New menu on every page, and the sidebar counts after adding and deleting. |
| `look.spec.ts` | 7 | Takes a screenshot of every screen at 1440 wide to compare by eye with Mockup A. This is a prompt for a person to look, not a pass or fail check. |
| `scale.spec.ts` | G3 | Seeds 1,000 records per table, then checks that tables, search and the board respond within a set time. |

### By hand (intent criterion 8)

- Someone uses the app as a salesperson would: every section and action in the intent, each screen checked by eye against Mockup A, with the browser console open and clear.
- The main flows are repeated in Safari, Firefox and Edge.
- The result is recorded in `docs/STATUS.md`. The work isn't called done until this is finished.
