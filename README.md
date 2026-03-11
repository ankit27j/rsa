# Simple Task List (React + TypeScript)

A simple 2-route task list app built with:

- React (functional components)
- TypeScript
- TanStack React Query (server state, caching, mutations, optimistic updates)
- Axios (used in the mock API layer per requirement)
- Material UI (UI components)
- Jest + React Testing Library (tests)
- Vite (build/dev)

## Routes

- `/` – Task List
- `/task/:id` – Task Details

## Development

Install dependencies:

```bash
npm install
```

Run locally:

```bash
npm run dev
# or
npm run start
```

Build:

```bash
npm run build
```

Preview production build:

```bash
npm run preview
```

## Tests

Run tests:

```bash
npm test
```

Run coverage:

```bash
npm run test:coverage
```

Coverage report is generated in `./coverage/lcov-report/index.html`.

## Project structure

```text
src/
  api/          # in-memory mock API + store
  components/   # reusable UI components
  hooks/        # React Query hooks
  pages/        # route pages
  routes/       # router definition
  tests/        # test setup & helpers
  types/        # TypeScript types
  utils/        # utilities (delay, etc)
```
