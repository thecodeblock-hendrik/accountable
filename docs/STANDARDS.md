# Coding standards

How code is written in this repo. `docs/spec.md` says what the product does, `docs/TECH_STACK.md` says what it's built with.

## Principles

- Keep it simple. Build what spec.md describes and nothing more.
- Work in small steps, and check each one before the next.
- Don't program defensively. Validate input at the edges and trust it inside. Catch an exception only when you can do something useful with it.
- Fix the root cause. Reproduce a bug and prove the cause before changing code, then add a test that fails without the fix.
- Prefer a mature library to custom code. Ask before adding a dependency.
- Use the current API of each library. Check its documentation when unsure, and don't use deprecated calls.

## Style

- Short modules and short functions, one concern each. Cyclomatic complexity is 15 at most.
- Name things so they read without a comment. Use the spec's words: organization, contact, deal, activity, stage.
- Python modules and functions have a concise docstring when the name isn't enough. Comment only to say why. Cite spec rules by number, such as R9.
- No dead code, commented-out code, debug prints or unused dependencies.
- No emojis in code, output or logs.
- Lines are 120 characters at most.

## Python (backend)

- Use `uv`: `uv run` to run, `uv add` to add a package. Never `pip` or a bare `python`.
- Type hints on every signature, in modern form: `list[int]`, `str | None`.
- Declare FastAPI dependencies and parameter limits with `Annotated`.
- Every route that returns a record or a list has a Pydantic response model.
- Routes handle HTTP. Business rules live in their own modules (`rules.py`, `moves.py`, `impact.py`), each written once.
- SQLAlchemy Core only, with no raw SQL queries. One transaction per request.
- Avoid a query per row in lists. Join or aggregate instead.
- Schema rules belong in the database too: foreign keys, check constraints and indexes.
- Get today's date from `app/clock.py`, never from `date.today()`.
- Money is integer cents. Never use floats for money.

## TypeScript and React (frontend)

- `strict` stays on. No `any`, `@ts-ignore` or non-null `!` to silence the compiler.
- Function components and hooks. Components only display and collect; calculations go in `lib/`.
- Server data goes through TanStack Query hooks in `api/`, using the shared `api()` client. No `fetch` in components, and no copying server data into local state.
- The backend owns the business rules. The one exception is the pipeline's update on drop (spec L4).
- Types in `api/types.ts` match the backend's Pydantic models. Change both together.
- Forms use React Hook Form with a Zod schema.
- Reuse the shared components (`DataTable`, `RecordForm`, `ConfirmDelete`, `ui/`) before writing new ones.

## UI and accessibility

- Follow the brand skill. Colors and fonts come from `theme/theme.css` and `theme/stages.ts`, never hard-coded in components.
- Meet WCAG 2.2 AA: text contrast, keyboard access, visible focus and a label on every control.
- Use semantic HTML: a `button` for actions, a link for navigation.
- Every view has loading, empty and error states. A failed change is never silent.
- Messages are plain business English that say what is wrong and what to do.
- Everything works with no internet: no CDN fonts, scripts or images.

## Errors and security

- API errors: 404 for a missing record, 409 for a blocked change, 422 for invalid input, with a message written for the person.
- Don't hide failures with empty `except` or `catch` blocks, or with silent fallbacks.
- No secrets in code or in git. Keep them in `.env`, which is never committed.
- Don't log personal data such as names, emails or phone numbers.
- Never put user input into SQL strings or raw HTML.

## Testing

- Each change in behavior has a test at the lowest layer that proves it: pytest, Vitest (beside the code) or Playwright (`e2e/`).
- Unit test coverage is at least 80%.
- Test behavior through public interfaces, not internals. Find elements by role and label.
- Tests are independent, use their own database and a fixed date, and never wait a fixed time.
- Never skip, delete or weaken a test or a check to make it pass.
- A screen change is also checked by eye in a real browser.

## Git

- One branch per change, with `intent.md` and `plan.md` in `docs/changes/<branch name>/`.
- Small commits, each with one purpose and a message that says what changed.
- `npm test` passes before work is called done.
- Keep `docs/spec.md` and `docs/STATUS.md` up to date. Leave `README.md` as it is, since it is the course guide.
