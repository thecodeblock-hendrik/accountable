# Accountable

SIDENOTE: this repo is part of a course by Ed Donner. If the student needs help, read `course/for_agents/`

## Where to find things

- `docs/spec.md`: the whole product as it stands today. Read this first
- `docs/changes/<branch name>/`: one folder per change, with its `intent.md` and `plan.md`. Read only the current change's folder
- `docs/TECH_STACK.md`: the stack
- `docs/STANDARDS.md`: how code is written here. Follow it in every change
- `docs/STATUS.md`: what's done so far

Update `docs/STATUS.md` when you finish a piece of work

## Testing

Run `npm test` from the repo root before calling any work done. It runs the pytest, Vitest and Playwright suites in turn and exits non-zero if any fail. Fix failures until it passes.
