# Spec: the Accountable MVP

This spec turns `docs/intent.md` into requirements and a design. The stack is in `docs/TECH_STACK.md`, and the look follows the brand skill. Decisions made while writing it are folded into the requirements below.

## Requirements

Numbers are for reference in tests and in the build plan. "Must" means required for the MVP.

### General

- G1. The app runs locally with `npm run dev`, with no internet. `npm test` runs all tests. `npm run seed` resets the data to the sample data.
- G2. Every change is saved to the SQLite database when it's made, and is there after a refresh and a restart.
- G3. Works in current Chrome, Safari, Firefox and Edge on a laptop or desktop. Stays smooth with about 1,000 rows per table.
- G4. Light mode only. No sign-in. South African Rand (ZAR) only.
- G6. Dates have no time zone. "Today" is the local date of the computer running the backend. This will need revisiting when several users arrive.
- G7. Money is shown as Rand with two decimals, such as R12.50 and R48,000.00, in tables, forms, detail pages and dashboard tiles. Pipeline cards and chart labels use a short form without the symbol, such as 48K, because the Rand is the only currency. Axis titles say Rands.
- G5. A new database is filled with the sample data (see Sample data). The tests use their own database file.

### Tables (Organizations, Contacts, Deals)

- T1. Each table has a search box, sortable columns (click a heading, click again to reverse), an Add button, and Edit and Delete on each row.
- T2. Search matches text columns, case-insensitive, as you type. Organizations search name, industry and website. Contacts search name, email, phone, job title and organization. Deals search name, organization and contact.
- T3. Contacts have a status filter: All, Lead, Qualified, Customer. Search and filter combine.
- T4. Add and Edit open a form in a side panel. Required fields are marked, and errors show next to the field.
- T5. Delete asks first. The dialog says what will be deleted with the record, or why it can't be deleted (rules R1 to R4).
- T6. A row opens the record's page.

### Records and rules

- R1. An organization with any contacts or deals can't be deleted. The message lists how many of each.
- R2. A contact with any deals can't be deleted.
- R3. Deleting a contact deletes its activities. The dialog gives the count.
- R4. Deleting a deal deletes its activities. The dialog gives the count.
- R5. A contact must have an organization. A deal must have an organization, a main contact from that organization, a stage, a value of 0.00 or more (to the cent), a probability of 0 to 100 and a close date.
- R6. A contact with deals can't change organization, and the message names the deals. Changing a deal's organization requires picking a main contact from the new organization at the same time.
- R7. A new deal gets the probability of its stage. When a deal's stage changes, its probability becomes the new stage's probability. A probability set by hand is kept until the stage changes. Defaults: New 10, Qualified 25, Proposal 50, Negotiation 75, Won 100, Lost 0.
- R8. Expected revenue of a deal is value times probability, rounded to the cent. Open means any stage except Won and Lost. A deal is late when it's open and its close date is before today.
- R9. When a deal moves to Won: the close date becomes today, and the stage-change entry records the old expected date, and its main contact becomes a customer if not one already. The contact gets a timeline entry. Moving the deal out of Won leaves the contact and the close date as they are.
- R10. Every stage change adds an entry to the deal's timeline, such as "Moved from Proposal to Negotiation". It also shows in recent activity.
- R11. An activity has a type (note, call or email), a description, the date it happened, and optionally a follow-up date and a done flag. It belongs to one contact or one deal. It stores the organization the contact or deal belonged to when it was logged. That value doesn't change when the contact or deal later moves. The same rule applies to contacts and deals.
- R12. Activities can be edited and deleted. The automatic entries (stage change, customer promotion) can't.

### Pages

- P1. **Organization page**: details, its contacts, its deals, and a timeline of activities recorded against it, newest first.
- P2. **Contact page**: details, the organization (as a link), their deals, and a timeline of their own activities only, newest first. Activities logged on their deals show on the deal and organization, and the deals list links to them. A button logs an activity.
- P3. **Deal page**: details (stage, value, probability, expected revenue, close date, with a "Late" tag when R8 applies), its organization and contact as links, and its timeline. A button logs an activity.
- P4. Timeline entries show the type, text, date and follow-up state. A follow-up can be marked done from the timeline and from the dashboard.

### Pipeline

- L1. One column per stage, in the order New, Qualified, Proposal, Negotiation, Won, Lost. Each column shows its name, deal count, total value and expected revenue.
- L7. A column shows its first 50 cards and a "Show more" button that adds 50 more. Totals always count every deal in the column.
- L2. A card shows the deal name, organization, value, probability, close date and a "Late" tag when it applies.
- L3. Drag a card to another column or to another place in its own column. It lands where it's dropped and stays there after a refresh.
- L4. The board's header shows the total value and expected revenue of open deals. Column and board figures update on drop, before the server replies, and go back if the server fails.
- L5. Each column has a "+" to add a deal at that stage. The form opens with the stage set.
- L6. Clicking a card opens the deal page.

### Dashboard

- D1. Tiles: open pipeline value, expected revenue, deals won in the last 12 months, revenue won in the last 12 months, overdue follow-ups.
- D2. Line chart: revenue won by month for the last 12 months, ending with the current month.
- D3. Bar chart: number of deals won by month for the last 12 months.
- D4. Funnel: horizontal bars for New, Qualified, Proposal, Negotiation and Won, each showing the value of deals at that stage or later, with the count. Lost deals are left out, because the app keeps no record of how far they got.
- D5. Follow-ups: every undone follow-up that is overdue or due in the next 14 days, overdue first and then by date. Each shows what it's for, a link to the contact or deal, and a "Mark done" action. Marking done removes it at once.
- D6. Recent activity: the 10 latest entries across everything, including stage changes. Each links to its record.
- D7. Months with no wins show zero, not a gap.

### Sample data

Deal values are between R15,000.00 and R900,000.00. Roughly 15 organizations across at least 6 industries, 40 contacts at all three statuses, 45 deals across all stages and 100 activities. Won and Lost deals spread over the past 12 months. Open deals closing over the next 4 months, and 4 or 5 open deals with a past close date. About 8 follow-ups due in the next 14 days and about 4 overdue. Names are made up. Dates are relative to the day the database is created, so the charts look right. Some activities belong to organizations the contact has since left, so the timeline rule is visible.

## Design

### Architecture

```
frontend/ (React, Vite, TypeScript)  --JSON over HTTP-->  backend/ (FastAPI)  -->  accountable.db (SQLite)
```

- In development Vite serves the frontend and proxies `/api` to the backend. `npm run dev` starts both.
- The backend owns every rule in R1 to R12 and the dashboard figures. The frontend shows what the API returns and never recomputes the dashboard.
- The database path comes from `ACCOUNTABLE_DB`, defaulting to `data/accountable.db`. The tests set it to their own file.

### Libraries

| Need | Choice |
| --- | --- |
| Routing | React Router |
| Server data and caching | TanStack Query |
| Tables, sorting, filtering | TanStack Table |
| Forms and validation | React Hook Form with Zod |
| Drag and drop | dnd-kit (sortable, multiple containers) |
| Charts | Recharts |
| Styling and base components | Tailwind CSS with shadcn/ui (Radix underneath) |
| Icons | Lucide |
| Fonts | Fontsource, so the fonts are served locally with no internet: Instrument Sans, Instrument Serif, JetBrains Mono |
| Dates | date-fns |
| Backend models | Pydantic |
| Database | SQLAlchemy Core, no raw SQL |

The lists are small enough (about 1,000 rows) that the API returns whole lists and the table sorts and searches in the browser. There is no paging.

### Data model

All ids are integers. Dates are ISO dates, and timestamps are UTC. Money is stored and sent over the API as integer cents, and the frontend formats it. Expected revenue is rounded to the cent in the backend.

- **organization**: id, name, website, industry, notes
- **contact**: id, name, email, phone, job_title, organization_id (required), status (`lead`, `qualified`, `customer`)
- **deal**: id, name, organization_id, contact_id, stage, value_cents (integer, Rand cents), probability (0 to 100), close_date, position
- **activity**: id, kind (`note`, `call`, `email`, `stage_change`, `status_change`), contact_id (nullable), deal_id (nullable), organization_id (the organization at logging time), description, occurred_at, follow_up_date (nullable), done (boolean)

Rules in the database:

- Foreign keys are on (`PRAGMA foreign_keys=ON`). The foreign keys don't cascade, so a delete that breaks R1 or R2 fails at the database even if the check is missed.
- An activity has exactly one of contact_id and deal_id (check constraint).
- Indexes on the foreign keys, on deal.stage and position, and on activity.occurred_at and follow_up_date.

`position` orders deals within a stage. On a move, the backend gives the deal the new stage and renumbers the positions of the stage it left and the stage it joined, in one transaction. At 1,000 deals this is cheap.

### API

All under `/api`, JSON. Errors use FastAPI's standard body, with 409 for a blocked delete or change and 422 for invalid input. The message is written for the person using the app.

| Method and path | Purpose |
| --- | --- |
| `GET /organizations`, `POST /organizations` | List, create |
| `GET/PUT/DELETE /organizations/{id}` | One organization, with counts of contacts and deals. Delete follows R1 |
| `GET /organizations/{id}/contacts`, `/deals`, `/timeline` | The page's three lists |
| `GET /contacts?status=`, `POST /contacts` | List (with organization name), create |
| `GET/PUT/DELETE /contacts/{id}` | One contact. Update follows R6, delete follows R2 and R3 |
| `GET /contacts/{id}/timeline` | Own activities, newest first |
| `GET /deals`, `POST /deals` | List (with organization and contact names), create |
| `GET/PUT/DELETE /deals/{id}` | One deal. Delete follows R4 |
| `GET /deals/{id}/timeline` | Its activities, newest first |
| `POST /deals/{id}/move` | Body `{stage, index}`. Applies R7, R9, R10 and the reordering |
| `GET /pipeline` | Deals grouped by stage, in position order, with column and board totals |
| `POST /activities` | Log an activity on a contact or deal |
| `PUT/DELETE /activities/{id}` | Edit or delete, user entries only (R12) |
| `POST /activities/{id}/done` | Mark a follow-up done |
| `GET /dashboard` | Every dashboard figure in one response (D1 to D6) |
| `GET /deletion-impact/{kind}/{id}` | What a delete would do, for the confirmation dialog (R1 to R4) |

Deals and contacts are returned with `organization_name` (and `contact_name`) so the tables need no joins in the browser. The deal list includes `expected_revenue` and `is_late`. The backend computes both.

The dashboard response holds: the tile figures, a 12-element list of `{month, deals_won, revenue_won}`, the funnel as a list of `{stage, count, value}`, the follow-ups, and the recent activity.

### Backend layout

Short modules, one per concern:

- `backend/app/main.py`: the FastAPI app and router registration
- `backend/app/db.py`: engine, table definitions, foreign keys pragma
- `backend/app/schemas.py`: Pydantic models
- `backend/app/routes/`: `organizations.py`, `contacts.py`, `deals.py`, `activities.py`, `pipeline.py`, `dashboard.py`
- `backend/app/rules.py`: stage probabilities, the late test, delete checks, the Won promotion
- `backend/app/seed.py`: sample data. `npm run seed` runs it, and it also runs when the database file is new

### Frontend layout

- `src/api/`: typed fetch functions and TanStack Query hooks
- `src/components/`: shared pieces: `DataTable`, `RecordForm`, `ConfirmDelete`, `Timeline`, `ActivityForm`, `Money`, `StageTag`, `StatusTag`
- `src/pages/`: `Dashboard`, `Organizations`, `OrganizationDetail`, `Contacts`, `ContactDetail`, `Deals`, `DealDetail`, `Pipeline`
- `src/theme/`: brand tokens (colors, fonts) as CSS variables and the Tailwind config

`DataTable` is one component used by all three tables, with the columns, search fields and row actions passed in.

Routes: `/` dashboard, `/organizations`, `/organizations/:id`, `/contacts`, `/contacts/:id`, `/deals`, `/deals/:id`, `/pipeline`.

### Pipeline behavior

- dnd-kit with one sortable list per column. Dropping calls `POST /deals/{id}/move` with the target stage and index.
- The query cache is updated on drop. If the call fails, the cache is restored and an error message shows.
- Columns scroll on their own and show 50 cards at a time (L7).
- A card can't be dragged by its link. Click opens the deal, and dragging starts after a 5 pixel move.

### Visual design

Follows the brand skill.

- **Fonts**: Instrument Sans for headings and body. JetBrains Mono for money, percentages, dates and ids in tables. Instrument Serif only for the empty-state lines and the dashboard greeting.
- **Surfaces**: page `#F0F4F5`, white panels and cards with rounded corners (12 px) and no outline. A soft shadow separates cards from the page. No borders on one edge, and no single-line border at the top of a page. Table rows are separated by spacing and a light background on hover, not rules.
- **Ink**: Midnight `#073B4C` for text. Muted text is Midnight at 65 percent.
- **Buttons**: primary is Sea Green with Midnight text. Destructive actions use Raspberry with white text. Secondary is white with Midnight text on the page background.
- **Navigation**: a fixed white panel on the left with the wordmark and the five sections. The wordmark is the word "Accountable" in Instrument Sans semibold with a small Sea Green mark, until a logo is supplied. The current section has a Sea Green background. The page area has a header with the page title and its main action.
- **Stage and status tags**: New Sea Mist, Qualified Cerulean (white text), Proposal Marigold, Negotiation Coral, Won Sea Green, Lost Raspberry (white text). Contact status uses the same pill shape: Lead Marigold, Qualified Cerulean, Customer Sea Green. "Late" is a Raspberry pill.
- **Dashboard layout**: a row of five tiles. Below it, the line chart and the bar chart side by side. Then the funnel on the left, and follow-ups and recent activity on the right. Overdue follow-ups carry a Raspberry date.
- **Charts**: revenue line in Cerulean with a soft area under it. Won-deals bars in Sea Green. Funnel bars in the stage colors. Every chart has light gridlines, direct value labels, a tooltip and an axis title that says Rands where it shows money. The `dataviz` skill is read before writing the charts, and contrast is checked.
- **Pipeline**: columns are white panels on the page background, with the stage color as a small dot in the header. Cards are white with a light shadow, and lift when dragged. The drop position shows as a gap.
- **Empty and loading states**: a short line saying what's missing and a button to add one. Skeleton shapes while data loads.
- **Tone**: plain business English. Labels are short ("Add deal", "Mark done", "Delete organization"). No exclamation marks. Messages say what is wrong and what to do, for example "Acme Ltd still has 3 contacts and 2 deals. Remove them first."

### Testing

- **Backend (pytest)**: each rule R1 to R12 as a test, against a temporary database. Dashboard figures against a small known data set. The move endpoint's ordering.
- **Frontend (Vitest)**: `Money` formatting, the table's search and sort, the deal form's validation, the optimistic pipeline update and its rollback.
- **End to end (Playwright Test, installed Chrome)**: one test per success criterion in the intent, on a database of its own. Each covers the steps a salesperson takes and fails on any browser console error. This includes drag and drop within and between columns, the blocked deletes, the Won promotion, a contact changing organization, and a follow-up marked done on the dashboard.
- Before the MVP is called done, the app is also used by hand in a real browser, every screen checked by eye (intent success criterion 8).

### Build plan

Small steps. Each ends with its tests passing and a look in the browser.

1. Repo skeleton: root `package.json`, `frontend/`, `backend/`, `pyproject.toml`. `npm run dev` shows a page that reads a health endpoint. `npm test` runs one test of each kind.
2. Database tables, the seed, `npm run seed`, and the test database setup.
3. Brand theme and the app shell: fonts, tokens, navigation, empty pages.
4. Organizations end to end: API, `DataTable`, form, delete confirmation, page. The shared pieces get built here and reused after.
5. Contacts, with the status filter and rule R6.
6. Deals, with probability and late rules.
7. Activities and timelines, on all three record pages.
8. Deal moves, the Won promotion and stage-change entries (API only, tested).
9. The pipeline board.
10. The dashboard.
11. Polish: empty states, loading states, error messages, a pass on every screen.
12. The full end-to-end run and the by-hand browser check.
