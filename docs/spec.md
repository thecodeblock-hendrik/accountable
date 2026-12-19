# Spec: the Accountable MVP

This spec turns `docs/intent.md` into requirements and a design. The stack is in `docs/TECH_STACK.md`, and the look follows the brand skill. Decisions made while writing it are folded into the requirements below.

The visual reference is Mockup A: `docs/mockups/mockup-a-classic.html`, with screenshots `mockup-a-classic-dashboard.png` and `mockup-a-classic-pipeline.png`. Where this spec and the mockup differ, this spec wins. The differences are listed under Visual design. The mockups B and C in the same folder are not used.

## Requirements

Numbers are for reference in tests and in the build plan. "Must" means required for the MVP.

### General

- G1. The app runs locally with `npm run dev`, with no internet. `npm test` runs all tests. `npm run seed` resets the data to the sample data.
- G2. Every change is saved to the SQLite database when it's made, and is there after a refresh and a restart.
- G3. Works in current Chrome, Safari, Firefox and Edge on a laptop or desktop. Stays smooth with about 1,000 rows per table.
- G4. Light mode only. No sign-in. South African Rand (ZAR) only.
- G5. A new database is filled with the sample data (see Sample data). The tests use their own database file.
- G6. Dates have no time zone. "Today" is the local date of the computer running the backend. The setting `ACCOUNTABLE_TODAY` (a date) fixes it, so tests and the sample data give the same result every day. This will need revisiting when several users arrive.
- G7. Money is shown as Rand with two decimals, such as R12.50 and R48,000.00, in tables, forms, detail pages and dashboard tiles. Pipeline cards and chart labels use a short form without the symbol, such as 48K, because the Rand is the only currency. Axis titles say Rands.
- G8. A search bar sits at the top of every page. It searches organizations, contacts and deals by name as you type, shows up to 5 results of each kind in groups, and opens a result's page on Enter or click. Ctrl K (Cmd K on a Mac) focuses it.
- G9. A "New" button at the top of every page offers New organization, New contact and New deal, each opening its form.
- G10. The sidebar shows a count next to each section: the number of organizations, contacts and deals, and the number of open deals next to Pipeline. The Dashboard shows the number of overdue follow-ups, in Raspberry, when it is above zero.

### Tables (Organizations, Contacts, Deals)

- T1. Each table has a search box, sortable columns (click a heading, click again to reverse), an Add button, and Edit and Delete on each row.
- T2. Search matches text columns, case-insensitive, as you type. Organizations search name, industry and website. Contacts search name, email, phone, job title and organization. Deals search name, organization and contact.
- T3. Contacts have a status filter: All, Lead, Qualified, Customer. Search and filter combine.
- T4. Add and Edit open a form in a side panel. Required fields are marked, and errors show next to the field.
- T5. Delete asks first. The dialog says what will be deleted with the record, or why it can't be deleted (rules R1 to R4).
- T6. A row opens the record's page.

### Records and rules

- R1. An organization with any contacts or deals can't be deleted. The message lists how many of each. It also can't be deleted while activities recorded against it remain from contacts or deals that have since moved (R11), and the message gives the count.
- R2. A contact with any deals can't be deleted.
- R3. Deleting a contact deletes its activities. The dialog gives the count.
- R4. Deleting a deal deletes its activities. The dialog gives the count.
- R5. A contact must have an organization. A deal must have an organization, a main contact from that organization, a stage, a value of 0.00 or more (to the cent), a probability of 0 to 100 and a close date.
- R6. A contact with deals can't change organization, and the message names the deals. Changing a deal's organization requires picking a main contact from the new organization at the same time.
- R7. A new deal gets the probability of its stage. When a deal's stage changes, its probability becomes the new stage's probability. A probability set by hand is kept until the stage changes. Defaults: New 10, Qualified 25, Proposal 50, Negotiation 75, Won 100, Lost 0.
- R8. Expected revenue of a deal is value times probability, rounded to the cent. Open means any stage except Won and Lost. A deal is late when it's open and its close date is before today.
- R9. When a deal moves to Won: the close date becomes today, and the stage-change entry records the old expected date, and its main contact becomes a customer if not one already. The contact gets a timeline entry. A deal created straight into Won also makes its contact a customer and gets a timeline entry; a past close date is kept, and a later one becomes today. Moving the deal out of Won leaves the contact and the close date as they are.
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
- L2. A card shows the deal name, the organization, the main contact (initials and first name), the value, a probability bar with the percentage, and the close date. For an open deal closing within 30 days, or late, the close date reads "in 5 days" or "16 days late" (late in Raspberry text). Otherwise it is the date. A "Late" tag shows when R8 applies. When the deal has an undone follow-up, a chip shows the earliest one, as "Follow-up 19 Dec", or "Overdue 12 Dec" in Raspberry when it has passed.
- L3. Drag a card to another column or to another place in its own column. While dragging, the card is lifted, its original place is faded with a dashed outline, and the drop place shows as a dashed slot. It lands where it's dropped and stays there after a refresh.
- L4. A summary strip at the top shows open value, expected revenue and the number of open deals, with a stacked bar of open value by stage (New to Negotiation) and a legend. Column and board figures update on drop, before the server replies, and go back if the server fails.
- L5. Each column has a "+" in its header and an "Add deal" button at the bottom. Both open the deal form with the stage set.
- L6. Clicking a card opens the deal page.
- L7. A column shows its first 50 cards and a "Show more" button that adds 50 more. Totals always count every deal in the column.
- L8. Under the summary there is a search box for deals (name, organization or contact) and filter chips with counts: All deals, Late, Closing this month, Has follow-up. A chip or the search hides the cards that don't match. The column and board totals still count every deal.

### Dashboard

- D1. Five tiles: open pipeline value (with the number of open deals), expected revenue, deals won in the last 12 months, revenue won in the last 12 months, and overdue follow-ups. Deals won and revenue won show a change chip against the 12 months before (green when up, Raspberry when down) and a small trend line of the 12 months. The other three tiles have no chip or trend, because the app keeps no history of the open pipeline.
- D2. Line chart: revenue won by month for the last 12 months, ending with the current month, with a dashed line at the 12-month average. Hovering a month shows its month and amount in full. The current month's label is bold.
- D3. Bar chart: number of deals won by month for the last 12 months, with the count above each bar.
- D4. Funnel: a tapering funnel of five segments for New, Qualified, Proposal, Negotiation and Won. Each segment's width follows the value of deals at that stage or later and shows that value in short form. The stage name and deal count sit to its left. On each join a pill shows the share of value that goes on to the next stage. The panel header shows the share of New value that reaches Won. Lost deals are left out, because the app keeps no record of how far they got.
- D5. Follow-ups: every undone follow-up that is overdue or due in the next 14 days, in three groups with counts: Overdue, Today, Next 14 days. Within a group the earliest comes first. Each shows what it's for, its deal or contact and organization, the contact's initials, its date (overdue in Raspberry) and a tick to mark it done. Marking done removes it at once.
- D6. Recent activity: the 10 latest entries across everything, including stage changes, grouped under Today, Yesterday and the date. Each has an icon for its kind (call, email, note, stage change, new customer) and links to its record.
- D7. Months with no wins show zero, not a gap.
- D8. Needs attention: open deals past their close date, each with its contact's initials, value and a "Late" tag, then a list of open deals closing in the next 30 days, soonest first, with the days left. Each links to its deal.
- D9. The heading line under the page title greets the user and says how many follow-ups are due today and how many are overdue. A label at the top right says "Last 12 months". It is a label, not a control, in the MVP.

### Sample data

Deal values are between R15,000.00 and R900,000.00. Roughly 15 organizations across at least 6 industries, 40 contacts at all three statuses, 45 deals across all stages and 100 activities. Won deals spread over the past 24 months, so the change chips have a previous year to compare with, and Lost deals over the past 12. Some open deals have follow-ups. Open deals closing over the next 4 months, and 4 or 5 open deals with a past close date. About 8 follow-ups due in the next 14 days and about 4 overdue. Names are made up. Dates are relative to the day the database is created, so the charts look right. Some activities belong to organizations the contact has since left, so the timeline rule is visible.

## Design

### Architecture

```
frontend/ (React, Vite, TypeScript)  --JSON over HTTP-->  backend/ (FastAPI)  -->  accountable.db (SQLite)
```

- In development Vite serves the frontend and proxies `/api` to the backend. `npm run dev` starts both.
- The backend owns every rule in R1 to R12 and the dashboard figures. The frontend shows what the API returns and never recomputes the dashboard.
- The database path comes from `ACCOUNTABLE_DB`, defaulting to `data/accountable.db`. The tests set it to their own file, and set `ACCOUNTABLE_TODAY` to a fixed date.
- All code that needs today's date gets it from one module, `backend/app/clock.py`.

### Libraries

| Need | Choice |
| --- | --- |
| Routing | React Router |
| Server data and caching | TanStack Query |
| Tables, sorting, filtering | TanStack Table |
| Forms and validation | React Hook Form with Zod |
| Drag and drop | dnd-kit (core) |
| Charts | Recharts for the line chart, bar chart and trend lines. The funnel is a small SVG component of our own, because no library draws this shape |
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
| `POST /deals/{id}/move` | Body `{stage, index}`. `index` is the card's place in the target column after the card has been taken out of its old place, counting from 0. Applies R7, R9, R10 and the reordering |
| `GET /pipeline` | Deals grouped by stage, in position order, with column and board totals. Each card has the contact's name, the earliest undone follow-up date and `is_late`. The response includes today's date |
| `GET /search?q=` | Up to 5 organizations, contacts and deals matching the text, for the search bar |
| `GET /counts` | Records per section, open deals and overdue follow-ups, for the sidebar |
| `POST /activities` | Log an activity on a contact or deal |
| `PUT/DELETE /activities/{id}` | Edit or delete, user entries only (R12) |
| `POST /activities/{id}/done` | Mark a follow-up done |
| `GET /dashboard` | Every dashboard figure in one response (D1 to D6) |
| `GET /deletion-impact/{kind}/{id}` | What a delete would do, for the confirmation dialog (R1 to R4) |

Deals and contacts are returned with `organization_name` (and `contact_name`) so the tables need no joins in the browser. The deal list includes `expected_revenue_cents` and `is_late`. `GET /organizations/{id}/deals` and `GET /deals?contact_id=` serve the record pages. The backend computes both.

The dashboard response holds: today's date, the tile figures (with the change against the previous 12 months for deals won and revenue won), a 24-element list of `{month, deals_won, revenue_won}` for the trend lines and the charts, the funnel as a list of `{stage, count, value}` where each entry already counts the deals at that stage or later (lost deals excluded), the follow-ups in their three groups, the recent activity, and the needs-attention lists. The frontend works out the funnel percentages and the relative dates from these. "Today" always comes from the backend (G6).

### Backend layout

Short modules, one per concern:

- `backend/app/main.py`: the FastAPI app and router registration
- `backend/app/db.py`: engine, table definitions, foreign keys pragma
- `backend/app/schemas.py`: Pydantic models
- `backend/app/routes/`: `organizations.py`, `contacts.py`, `deals.py`, `activities.py`, `pipeline.py`, `dashboard.py`, `search.py`, `counts.py`
- `backend/app/clock.py`: today's date, from `ACCOUNTABLE_TODAY` when set
- `backend/app/rules.py`: stage probabilities, the late test, delete checks, the Won promotion
- `backend/app/seed.py`: sample data. `npm run seed` runs it, and it also runs when the database file is new

### Frontend layout

- `src/api/`: typed fetch functions and TanStack Query hooks
- `src/components/`: shared pieces: `DataTable`, `RecordForm`, `ConfirmDelete`, `Timeline`, `ActivityForm`, `Money`, `StageTag`, `StatusTag`, `Avatar`, `KpiTile`, `Sparkline`, `Funnel`, `GlobalSearch`, `NewMenu`
- `src/pages/`: `Dashboard`, `Organizations`, `OrganizationDetail`, `Contacts`, `ContactDetail`, `Deals`, `DealDetail`, `Pipeline`
- `src/theme/`: brand tokens (colors, fonts) as CSS variables and the Tailwind config

`DataTable` is one component used by all three tables, with the columns, search fields and row actions passed in.

Routes: `/` dashboard, `/organizations`, `/organizations/:id`, `/contacts`, `/contacts/:id`, `/deals`, `/deals/:id`, `/pipeline`.

### Pipeline behavior

- dnd-kit draggable cards. The drop place is worked out from where the cards were when the drag started, so the dashed slot opening up cannot move the answer. Dropping calls `POST /deals/{id}/move` with the target stage and index. Autoscroll is off.
- The query cache is updated on drop. If the call fails, the cache is restored and an error message shows.
- Columns scroll on their own and show 50 cards at a time (L7).
- A card can't be dragged by its link. Click opens the deal, and dragging starts after a 5 pixel move.

### Visual design

Follows the brand skill.

- **Fonts**: Instrument Sans for headings and body. JetBrains Mono for money, percentages, dates and ids in tables. Instrument Serif only for the empty-state lines.
- **Surfaces**: page `#F0F4F5`, white panels with rounded corners (16 px) and no outline, and cards inside columns with 10 px corners. A soft shadow separates cards from the page. No borders on one edge, and no single-line border at the top of a page. Table rows are separated by spacing and a light background on hover, not rules.
- **Ink**: Midnight `#073B4C` for text. Muted text is Midnight at 65 percent.
- **Buttons**: primary is Sea Green with Midnight text. Destructive actions use Raspberry with white text. Secondary is white with Midnight text on the page background.
- **Navigation**: a fixed white panel on the left with the wordmark, the five sections with their counts (G10), and a small account chip at the bottom reading "Your account, Local, no sign-in". The wordmark is the word "Accountable" in Instrument Sans semibold with a small Sea Green mark, until a logo is supplied. The current section has a Sea Green background. The top of every page has the search bar on the left and the New button on the right (G8, G9), then the page title.
- **Stage and status tags**: New Sea Mist, Qualified Cerulean (white text), Proposal Marigold, Negotiation Coral, Won Sea Green, Lost Raspberry (white text). Contact status uses the same pill shape: Lead Marigold, Qualified Cerulean, Customer Sea Green. "Late" is a Raspberry pill.
- **Dashboard layout**: the title and greeting line, then a row of five tiles. Below, a main area and a right column 372 px wide. The main area has the line chart and the bar chart side by side, then the funnel and Needs attention side by side. The right column has Follow-ups above Recent activity, so the tasks are the first thing beside the numbers. Overdue follow-ups carry a Raspberry date.
- **Tiles**: the label, the change chip, the figure in JetBrains Mono, a sub label and the trend line. Change chips use a pale tint of Sea Green or Raspberry with a darkened text color.
- **Avatars**: a round chip with the person's initials, its color taken from the brand palette by name, with Midnight text on Sea Green, Marigold and Coral and white on Cerulean and Raspberry.
- **Charts**: revenue line in Cerulean with a soft area under it. Won-deals bars in Sea Green. Funnel segments in the stage colors, with rounded corners. Every chart has light gridlines, direct value labels, a tooltip and an axis title that says Rands where it shows money. The `dataviz` skill is read before writing the charts, and contrast is checked.
- **Pipeline**: columns are white panels on the page background, with the stage color as a small dot in the header. Cards are light grey (`#F0F4F5`) inside the white column, with a shadow on hover. A dragged card turns white, tilts slightly and gets a larger shadow. The probability bar uses the stage color, grey for New. Won and Lost cards are lighter, and Lost names are muted.
- **Differences from Mockup A**: the mockup's tiles for open pipeline, expected revenue and overdue follow-ups show change chips and trend lines. The app has no history to compute them from, so they are left out (D1). The "Last 12 months" chip is a label (D9). The mockup uses made-up figures, and its tooltip on the line chart is shown always, where the app shows it on hover.
- **Empty and loading states**: a short line saying what's missing and a button to add one. Skeleton shapes while data loads.
- **Tone**: plain business English. Labels are short ("Add deal", "Mark done", "Delete organization"). No exclamation marks. Messages say what is wrong and what to do, for example "Acme Ltd still has 3 contacts and 2 deals. Remove them first."

### Testing

- **Backend (pytest)**: each rule R1 to R12 as a test, against a temporary database. Dashboard figures against a small known data set. The move endpoint's ordering.
- **Frontend (Vitest)**: `Money` formatting, the relative close dates, the funnel percentages, the table's search and sort, the deal form's validation, the optimistic pipeline update and its rollback.
- **End to end (Playwright Test, installed Chrome)**: one test per success criterion in the intent, on a database of its own. Each covers the steps a salesperson takes and fails on any browser console error. This includes drag and drop within and between columns, the blocked deletes, the Won promotion, a contact changing organization, and a follow-up marked done on the dashboard.
- Before the MVP is called done, the app is also used by hand in a real browser, every screen checked by eye (intent success criterion 8).

### Build plan

Small steps. Each ends with its tests passing and a look in the browser.

1. Repo skeleton: root `package.json`, `frontend/`, `backend/`, `pyproject.toml`. `npm run dev` shows a page that reads a health endpoint. `npm test` runs one test of each kind.
2. Database tables, the seed, `npm run seed`, and the test database setup.
3. Brand theme and the app shell: fonts, tokens, navigation, the top bar with the search box and New button (not working yet), empty pages.
4. Organizations end to end: API, `DataTable`, form, delete confirmation, page. The shared pieces get built here and reused after.
5. Contacts, with the status filter and rule R6.
6. Deals, with probability and late rules.
7. Activities and timelines, on all three record pages.
8. Deal moves, the Won promotion and stage-change entries (API only, tested).
9. The pipeline board.
10. The dashboard: tiles, charts, funnel, follow-ups, recent activity, needs attention.
11. Global search, the New menu and the sidebar counts.
12. Polish: empty states, loading states, error messages, a pass on every screen against Mockup A.
13. The full end-to-end run and the by-hand browser check.
