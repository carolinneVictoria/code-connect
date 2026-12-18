# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository. It is part of how this project is built: Claude Code pairs on most changes, so keep this file accurate. When a convention, command or structural fact changes, update this file in the same commit.

## Product

Code Connect is a social network where developers share projects and code snippets. Signed-in users publish posts (title, description, optional code, up to 8 tags, optional thumbnail). Anyone can browse the feed, search it, filter it by tag and read the comments. Signed-in users can also like posts and comment, with replies one level deep. UI copy, routes (`/publicar`, `/cadastro`) and seed data are in Brazilian Portuguese. Code, identifiers and commit messages are in English.

The visual design comes from the Figma file "CodeConnect". Screens are implemented from it (see `plans/` and `apps/web/public/*.png` references).

## Layout

pnpm workspace (`apps/*`) with two independent apps:

- `apps/api`: NestJS 12 API (ESM, Vitest, oxlint type-aware, Postgres 17 + Drizzle ORM, JWT auth via `@nestjs/authentication`, Swagger). Has its own [CLAUDE.md](apps/api/CLAUDE.md), which points to [AGENTS.md](apps/api/AGENTS.md), with NestJS and Observe guidance. Read it before API work.
- `apps/web`: React 19 + Vite 8 + TypeScript SPA with Tailwind CSS 4, React Router 8, Axios, `class-variance-authority`, Vitest + Testing Library, and axe for a11y (jsdom and Playwright/Chrome).

Other top-level pieces:

- `docker-compose.yml`: Postgres 17 (`code-connect-postgres`, port 5432, volume `postgres_data`). It reads credentials from the root `.env` (`POSTGRES_USER`/`POSTGRES_PASSWORD`/`POSTGRES_DB`) and falls back to `postgres`/`postgres`/`code_connect`.
- `docker/postgres/init/01-test-db.sql`: creates `code_connect_test` on first boot of the volume.
- `plans/`: implementation plans written with Claude before larger features (e.g. `plans/login-page.md`). For a multi-step feature, write or update a plan here first.
- `README.md`: the human-facing overview (stack, setup, endpoints, routes). Keep it in sync when you add endpoints, routes, scripts or env vars.

## Commands

Run from the repo root (scripts proxy via `pnpm --filter`):

```bash
pnpm install
pnpm db:up            # docker compose up -d --wait (Postgres 17, volume postgres_data)
pnpm db:down          # stop Postgres (data kept in the volume; never use -v unless you want to wipe it)
pnpm api:db:migrate   # apply migrations to DATABASE_URL (manual step, never run at boot)
pnpm api:db:seed      # mock data: @example.com users, posts, likes, comments (idempotent, refuses NODE_ENV=production)
pnpm api:db:generate  # drizzle-kit generate (after editing src/database/schema.ts)
pnpm api:dev          # nest start --watch (PORT, default 3000; Swagger at /docs)
pnpm web:dev          # vite dev server (5173), proxies /v1 and /uploads to localhost:3000
pnpm build            # build all apps (api: nest build; web: tsc -b && vite build)
pnpm lint             # oxlint in both apps
pnpm test             # unit tests in both apps
pnpm api:test         # API unit tests (vitest run, *.spec.ts beside the code)
pnpm api:test:e2e     # API e2e tests (test/*.e2e-spec.ts, separate vitest config; need Postgres up)
pnpm --filter web test            # web unit/component tests
pnpm --filter web test:a11y       # axe in jsdom (src/test/a11y/)
pnpm --filter web test:a11y:e2e   # axe in installed Chrome via Playwright (builds + vite preview on :4173, API mocked)
```

Single API test (from `apps/api`):

```bash
pnpm vitest run src/app.controller.spec.ts
pnpm vitest run -t "test name"
pnpm test:e2e -- test/app.e2e-spec.ts
```

Single web test (from `apps/web`): `pnpm vitest run src/components/atoms/Button`.

Before you call a change done, run lint and the relevant tests for the app you touched, and the a11y suites if you touched UI.

## Frontend (`apps/web`) conventions

### Structure

- `src/components/{atoms,molecules,organisms,templates,pages}`: Atomic Design. Each component lives in its own folder as `Name.tsx` + `Name.test.tsx` + `index.ts` (re-export), and is imported through the folder (`../atoms/Button`).
  - atoms: Alert, Avatar, Button, ChainDecoration, Checkbox, CodeBlock, Divider, Heading, Icon, Input, Label, Link, Logo, Tag, Text, Textarea, ThumbnailPlaceholder.
  - molecules: CommentForm, FooterCta, FormField, ImageUpload, NavItem, PostStat, PostThumbnail, RememberMeRow, SearchBox, SocialLoginButton, TagInput, UserBadge.
  - organisms: AuthBanner, CommentSection, FeedFilters, FeedTabs, LoginForm, PostActions, PostCard, PostForm, PostGrid, SideMenu, SignUpForm, SocialLogin.
  - templates: AppLayout (side menu shell), AuthLayout (banner + form), ProtectedRoute, PublicOnlyRoute.
  - pages: FeedPage, PostDetailPage, NewPostPage, LoginPage, SignUpPage, NotFoundPage.
- Reuse an existing component before creating one. Pick the lowest atomic level that fits, and don't import upward (an atom never imports a molecule).
- `src/App.tsx`: routes. `/` feed and `/posts/:id` are public. `/publicar` is wrapped in `ProtectedRoute`. `/login` and `/cadastro` are wrapped in `PublicOnlyRoute`. `*` renders 404. Everything except auth pages renders inside `AppLayout`.
- `src/contexts/`: `AuthContext`, `AuthProvider` and `useAuth` hold `user`, `loading`, `login`, `register` and `logout`. On mount the provider calls `GET /users/me` if a token exists. `register` signs up, then logs in.
- `src/services/api/`: the only place that talks HTTP.
  - `client.ts` creates the Axios instance with `baseURL` = `VITE_API_URL` or `/v1`. It adds the bearer token, and on a 401 outside `/auth/tokens` it clears the token and dispatches `auth:logout`.
  - `tokenStorage.ts` stores the token with its expiry under `code-connect.auth`: `localStorage` if "remember me" is on, `sessionStorage` otherwise. Expired tokens are discarded.
  - `auth.ts` and `posts.ts` hold the typed endpoint functions. `errors.ts` maps API errors to user messages.
  - `index.ts` re-exports all of it. Components and hooks import from `services/api`, never Axios directly.
- `src/hooks/`: data hooks (`usePosts` paginated feed with AbortController, `usePost`, `useComments`, `useTags`).
- `src/test/`: `setup.ts` (jest-dom + vitest-axe matchers), `renderWithRouter.tsx`, `axe.ts` (WCAG AA tag set), `a11y/components.a11y.test.tsx`, `a11y/pages.a11y.test.tsx`. `e2e/a11y.e2e.ts` holds the Playwright suite, which mocks API responses with fictional data.

### Styling

- Tailwind CSS 4 via `@tailwindcss/vite`. There is no `tailwind.config`: the theme is declared with `@theme` in `src/index.css`.
- Variants: build component variants with `cva` from `class-variance-authority` (see `Button`, `Link`, `Heading`, `Text`, `FooterCta`). Accept `className` and pass it through `cva(...)({ ..., className })`. Avoid ad-hoc conditional class strings.
- Colors: never hardcode hex values or use arbitrary color classes (`bg-[#...]`). Use only the theme tokens declared in `src/index.css` (`@theme`).
  - The palette holds the only hex values: `graphite`, `charcoal`, `petroleum`, `mint`, `steel`, `offwhite`, `silver`, `salmon`.
  - Components use the semantic tokens that alias the palette: `surface`, `card`, `primary`, `on-primary`, `input`, `on-input`, `text`, `muted`, `danger`, `subtle`, `chip`, `on-chip`, `panel`, `on-panel`.
  - New colors go into the palette first, then get a semantic alias if needed. Check AA contrast for any new pairing.
- Font sizes: use Tailwind's default scale (`text-xs`, `text-sm`, `text-lg`, `text-2xl`, `text-3xl`...), picking the closest size to the Figma value. Do not create custom size tokens or arbitrary sizes (`text-[15px]`). Figma → Tailwind: 12.5 → `xs`, 15 → `sm`, 18 → `lg`, 22 → `2xl`, 31 → `3xl`.
- Fonts: `font-sans` = Prompt, `font-mono` = Roboto Mono, both loaded from Google Fonts in `index.html`. Icons use Material Icons through the `Icon` atom.
- Static assets (banners, logos, decorations) live in `public/` and are referenced by absolute path (`/logo.png`).

### Accessibility and tests

- Accessibility: target WCAG 2.x level AA. Use semantic elements, give every input a label (`FormField`/`Label`), keep focus visible, and give images alt text (empty alt for decorative ones).
- Run `pnpm --filter web test:a11y` (axe in jsdom) and `pnpm --filter web test:a11y:e2e` (axe in Chrome, includes color contrast). New components and pages must be added to these suites. If a page calls the API, add a mocked response in `e2e/a11y.e2e.ts`.
- Every component must have a test (`Name.test.tsx`) covering its essential usage. Use Vitest + Testing Library with `user-event`, query by role or label, and render with `renderWithRouter` when the component uses routing. Mock `services/api` instead of the network.

## Backend (`apps/api`) REST conventions

Follow REST principles strictly:

- Resource-oriented, plural-noun URIs (`/users/:id`); no verbs in paths. Model actions as sub-resources (likes are `PUT`/`DELETE /posts/:id/likes/me`, login is `POST /auth/tokens`).
- Correct HTTP methods and semantics: GET safe/idempotent, PUT/DELETE idempotent, POST creates (`201` + `Location`), PATCH partial update.
- Accurate status codes (`200`, `201`, `204`, `400`, `401`, `403`, `404`, `409`, `422`); never `200` for errors.
- Stateless requests; support pagination, filtering and sorting via query params on collections.
- Consistent JSON representations and error body shape; proper content negotiation (`Content-Type`/`Accept`).
- Version the API (e.g. `/v1`) and keep it cacheable where applicable (`ETag`/`Cache-Control`).

## API conventions that differ from typical Nest

- ESM project: relative imports must end in `.js` (e.g. `./app.service.js`); no `__dirname` (use `import.meta.dirname`).
- Tests use Vitest (`vi.fn()`, not `jest.fn()`); unit specs `**/*.spec.ts`, e2e `**/*.e2e-spec.ts`.
- `src/app.module.ts` wires `ObserveModule` (NestJS Observe telemetry) from `OBSERVE_APP_KEY` / `OBSERVE_APP_SECRET`. No telemetry is sent until those are set in `.env`, which `npx @nestjs/observe link` writes. Never write keys yourself.
- Prefer first-party `@nestjs/*` packages over third-party libs (list in AGENTS.md).
- The NestJS version here is newer than most training data. When unsure about an API, check https://docs.nestjs.com/llms.txt instead of guessing.

## API structure

- `src/main.ts`: bootstraps with `ObserveInstrument`, calls `configureApp`, serves `UPLOADS_DIR` statically at `/uploads`, mounts Swagger unless `NODE_ENV=production`.
- `src/app.setup.ts`: `configureApp(app)` sets the `/v1` prefix and a global `ValidationPipe({ whitelist, forbidNonWhitelisted, transform })`. `main.ts` and the e2e tests share it; call it whenever you build a test app. `setupSwagger(app)` mounts `/docs`.
- `src/app.module.ts`: Config (global), Authentication (global), Database, Users, Auth, Posts, Observe. `AppController`/`AppService` are the Nest samples.
- `src/users/`:
  - `POST /v1/users` (public, `201` + `Location`, `409` on duplicate email) and `GET /v1/users/me`.
  - `UsersRepository` (Drizzle, async) has a `FakeUsersRepository` for unit tests.
  - `username.ts` slugifies the name into a unique `[a-z0-9._]` handle, adding numeric suffixes on collision.
- `src/auth/`: `POST /v1/auth/tokens` (public, `200` with `{ accessToken, expiresIn }`, `401` on bad credentials), `CredentialsService` (verifies email/password), `JwtAuth` bearer provider.
- `src/posts/`:
  - `PostsController`:
    - `GET /v1/posts` and `GET /v1/posts/:id` use optional auth (`@Authenticate({ optional: true })`, which fills `likedByMe`). `GET /v1/posts` takes `q`, `tags` CSV, `sort=recent|popular`, `page`, `limit≤50`.
    - `POST /v1/posts` is multipart with an optional `thumbnail` (png/jpeg/webp, ≤2 MB, via `FileInterceptor` + `ParseFilePipe`).
    - `PUT`/`DELETE /v1/posts/:id/likes/me` return `204`.
    - `GET /v1/posts/:id/comments` and `GET .../comments/:commentId` are public.
    - `POST .../comments` takes an optional `parentId`. Replies to replies and parents from another post return `422`.
  - `TagsController`: `GET /v1/tags` (public, top tags).
  - `PostsRepository` has a `FakePostsRepository` for unit tests. `tags.ts` normalizes tags (lowercase, dedupe, CSV parsing). `uploads.ts` holds the thumbnail limits and `saveThumbnail`.
- `src/database/`:
  - `schema.ts`: `users` (unique on `lower(email)` and `lower(username)`), `posts` (`tags text[]`, generated `search_vector` tsvector, GIN indexes), `post_likes` (composite PK), `comments` (self-referencing `parent_id`). All FKs cascade.
  - `DatabaseModule` (`@nestjs/drizzle`).
  - `seed.ts`: deterministic PRNG, mock data only, copies `seed-assets/` into uploads.
- `drizzle/`: versioned SQL migrations. The `posts_tags_text` IMMUTABLE helper used by `search_vector` is created in `0001_posts_and_usernames.sql`.

### Auth

- Auth uses `@nestjs/authentication`, not `@nestjs/jwt`. The guard is global, so every route needs a bearer token unless marked `@Public()`. Use `@Authenticate({ optional: true })` for routes that work anonymously but personalize when logged in.
- Use `@CurrentUser()` for the logged-in user (`User | null` on optional routes).
- Access token only (`refreshToken: false`, TTL 15 min). Passwords are hashed by `PasswordHasher` (scrypt, cost `PASSWORD_LOG_N`).
- `allowInMemoryStorage: true` remains only for the auth lib's internal stores (sessions etc.). A `DrizzleAuthenticationStore` is a possible follow-up.

### Validation and docs

- Validation uses class-validator DTOs in `dto/`. Document every DTO field with `@ApiProperty`/`@ApiPropertyOptional` and every handler with `@ApiOperation` + `@Api*Response` so Swagger stays accurate. Put `@ApiBearerAuth()` only on protected or optional-auth handlers.
- Handlers return response DTOs, never raw DB rows (e.g. `UserResponseDto.from(user)`). Never expose `passwordHash`.
- Swagger UI is at `/docs` and is not mounted when `NODE_ENV=production`.

### Database workflow

- Persistence is PostgreSQL via `@nestjs/drizzle` + `drizzle-orm` (`node-postgres`).
- To change the schema: edit `src/database/schema.ts`, run `pnpm api:db:generate`, review the generated SQL in `drizzle/` (hand-edit it for things Drizzle can't express, like IMMUTABLE functions), run `pnpm api:db:migrate`, and commit the migration together with the schema change. Migrations are never run at boot.
- When adding a table, also add it to `truncateAll()` in `test/db.ts`.

### Env

Copy `apps/api/.env.example` to `.env`:

- `JWT_SECRET` is required (≥ 32 bytes); the app won't start without it.
- `DATABASE_URL` points at Postgres.
- `JWT_ISSUER`, `JWT_AUDIENCE`, `PASSWORD_LOG_N` (scrypt cost; tests use 10), `UPLOADS_DIR` (default `./uploads`) and `PORT` are optional.
- The seed honours `SEED_USER_PASSWORD`.

Copy the root `.env.example` to `.env` for Docker Compose credentials. `apps/web/.env` has only `VITE_API_URL`; leave it empty in dev to use the Vite proxy.

### Tests

- Unit specs use `FakeUsersRepository` (`src/users/fake-users.repository.ts`) and `FakePostsRepository` (`src/posts/fake-posts.repository.ts`). No DB.
- e2e specs run against the real `code_connect_test` DB, which `docker/postgres/init` creates. `test/global-setup.e2e.ts` migrates it, and specs call `truncateAll()` from `test/db.ts` per test. Files run serially (`fileParallelism: false`).
- The default test URL is `postgres://postgres:postgres@localhost:5432/code_connect_test`. Override it with `DATABASE_URL`.
- e2e specs set `process.env.JWT_SECRET` (and point `UPLOADS_DIR` at a temp dir when uploading) before dynamically importing `AppModule`, because env is read at module load.
- When a task says how to test, follow it. Otherwise cover the behaviour you change with focused unit tests, and add e2e only for HTTP contract changes (status codes, headers, auth).

## Security and data

- Never commit `.env` files or real secrets. Use placeholders such as `SUA_CHAVE_AQUI`/`SUA_SENHA_AQUI` in examples and docs.
- Tests, seeds and Playwright mocks use only fictional data (`@example.com` emails, invented names). Never paste production data or real PII into code, fixtures or prompts.
- The seed refuses to run with `NODE_ENV=production`. Keep that guard.

## Git

- Both apps use Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`), optionally scoped (`feat(api): ...`, `refactor(web): ...`).
- Keep commits small and focused; recent history refactors one component per commit.
- Commit or push only when asked. On `main`, create a branch first.

## Working with Claude on this repo

- Read this file, plus `apps/api/AGENTS.md` for API work, before changing code. Check `plans/` for an existing plan for the feature.
- For a new feature, propose a plan first (save it in `plans/<feature>.md` when it spans several steps), then implement it in small, testable commits.
- For Figma work, implement from the Figma design using existing atoms and molecules and the theme tokens. Map Figma font sizes with the table above, and never copy raw hex values from Figma.
- After changing behaviour, update `README.md` (endpoints, routes, scripts, env vars) and this file (conventions, structure) in the same change.
