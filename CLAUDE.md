# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Layout

pnpm workspace (`apps/*`) with two independent apps:

- `apps/api` — NestJS 12 API (ESM, Vitest, oxlint type-aware, Postgres + Drizzle ORM, JWT auth, Swagger). Has its own [CLAUDE.md](apps/api/CLAUDE.md) → [AGENTS.md](apps/api/AGENTS.md) with NestJS/Observe guidance; read it before API work.
- `apps/web` — React 19 + Vite 8 + TypeScript SPA (oxlint). Currently the Vite starter.

## Commands

Run from the repo root (scripts proxy via `pnpm --filter`):

```bash
pnpm install
pnpm api:dev          # nest start --watch (PORT, default 3000)
pnpm web:dev          # vite dev server
pnpm build            # build all apps (api: nest build; web: tsc -b && vite build)
pnpm lint             # oxlint in both apps
pnpm api:test         # unit tests (vitest run, *.spec.ts beside the code)
pnpm api:test:e2e     # e2e tests (test/*.e2e-spec.ts, separate vitest config; need Postgres up)
pnpm db:up            # docker compose up -d --wait (Postgres 17, volume postgres_data)
pnpm db:down          # stop Postgres (data kept in the volume; never use -v unless you want to wipe it)
pnpm api:db:generate  # drizzle-kit generate (after editing src/database/schema.ts)
pnpm api:db:migrate   # apply migrations to DATABASE_URL
```

Single API test (from `apps/api`):

```bash
pnpm vitest run src/app.controller.spec.ts
pnpm vitest run -t "test name"
pnpm test:e2e -- test/app.e2e-spec.ts
```

The web app has no test runner configured.

## Frontend (`apps/web`) conventions

- Atomic design: organize components as atoms → molecules → organisms → templates → pages.
- Styling with Tailwind CSS (not yet installed; add it before using utility classes).
- Colors: never hardcode hex values or use arbitrary color classes (`bg-[#...]`). Use only the theme tokens declared in `src/index.css` (`@theme`): the palette (`graphite`, `charcoal`, `petroleum`, `mint`, `steel`, `offwhite`, `silver`) holds the only hex values, and components use the semantic tokens that alias it (`surface`, `card`, `primary`, `on-primary`, `input`, `on-input`, `text`, `muted`). New colors go into the palette first, then get a semantic alias if needed.
- Font sizes: use Tailwind's default scale (`text-xs`, `text-sm`, `text-lg`, `text-2xl`, `text-3xl`...) picking the closest size to the Figma value; do not create custom size tokens or arbitrary sizes (`text-[15px]`). Figma → Tailwind: 12.5 → `xs`, 15 → `sm`, 18 → `lg`, 22 → `2xl`, 31 → `3xl`.
- Accessibility: target WCAG 2.x level AA. Run `pnpm --filter web test:a11y` (axe in jsdom, `src/test/a11y/`) and `pnpm --filter web test:a11y:e2e` (axe in Chrome, includes color contrast); new components/pages must be added to these suites.
- Every component must have a test covering its essential usage. No test runner is configured yet; set one up (Vitest + Testing Library) with the first component.

## Backend (`apps/api`) REST conventions

Follow REST principles strictly:

- Resource-oriented, plural-noun URIs (`/users/:id`); no verbs in paths.
- Correct HTTP methods and semantics: GET safe/idempotent, PUT/DELETE idempotent, POST creates (`201` + `Location`), PATCH partial update.
- Accurate status codes (`200`, `201`, `204`, `400`, `401`, `403`, `404`, `409`, `422`); never `200` for errors.
- Stateless requests; support pagination, filtering and sorting via query params on collections.
- Consistent JSON representations and error body shape; proper content negotiation (`Content-Type`/`Accept`).
- Version the API (e.g. `/v1`) and keep it cacheable where applicable (`ETag`/`Cache-Control`).

## Git

Both apps use Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`, optionally scoped, e.g. `feat(api): ...`).

## API conventions that differ from typical Nest

- ESM project: relative imports must end in `.js` (e.g. `./app.service.js`); no `__dirname` (use `import.meta.dirname`).
- Tests use Vitest (`vi.fn()`, not `jest.fn()`); unit specs `**/*.spec.ts`, e2e `**/*.e2e-spec.ts`.
- `src/app.module.ts` wires `ObserveModule` (NestJS Observe telemetry) from `OBSERVE_APP_KEY` / `OBSERVE_APP_SECRET`; no telemetry is sent until those are set in `.env` (written by `npx @nestjs/observe link` — never write keys yourself).
- Prefer first-party `@nestjs/*` packages over third-party libs (list in AGENTS.md).

## API structure and auth

- Modules: `src/users` (register, `GET /v1/users/me`, Drizzle-backed async `UsersRepository`) and `src/auth` (`POST /v1/auth/tokens`, `CredentialsService`, `JwtAuth` bearer provider). Persistence is PostgreSQL via `@nestjs/drizzle` + `drizzle-orm` (`src/database`: `schema.ts`, `DatabaseModule`; migrations versioned in `apps/api/drizzle`; unique index on `lower(email)`). `allowInMemoryStorage: true` remains only for the auth lib's internal stores (sessions etc.); `DrizzleAuthenticationStore` is a possible follow-up.
- Auth uses `@nestjs/authentication` (not `@nestjs/jwt`): the guard is global, so every route needs a bearer token unless marked `@Public()`. Use `@CurrentUser()` for the logged-in user. Access token only (`refreshToken: false`); passwords hashed by `PasswordHasher` (scrypt).
- Global setup lives in `src/app.setup.ts` (`/v1` prefix, `ValidationPipe` with whitelist) and is shared by `main.ts` and the e2e tests; call `configureApp(app)` when building a test app.
- Validation uses class-validator DTOs; document every DTO field with `@ApiProperty` and every handler with `@Api*Response` so Swagger stays accurate. Swagger UI is at `/docs` (not mounted when `NODE_ENV=production`); put `@ApiBearerAuth()` only on protected handlers.
- Env (copy `apps/api/.env.example` to `.env`): `JWT_SECRET` is required (>= 32 bytes, app won't start without it), `DATABASE_URL` (Postgres; migrations are a manual step, not run at boot), plus `JWT_ISSUER`, `JWT_AUDIENCE`, `PASSWORD_LOG_N` (scrypt cost; tests use 10). Never commit real secrets; use mock data in tests.
- Unit specs use `FakeUsersRepository` (`src/users/fake-users.repository.ts`); e2e specs run against the real `code_connect_test` DB (created by `docker/postgres/init`, migrated by `test/global-setup.e2e.ts`, `TRUNCATE users` per test).
- e2e specs set `process.env.JWT_SECRET` before dynamically importing `AppModule` (it is read at module load).
