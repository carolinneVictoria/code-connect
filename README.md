# Code Connect

Rede social para devs compartilharem projetos e trechos de código. Quem tem conta publica posts com título, descrição, código, thumbnail e tags; qualquer pessoa navega pelo feed, busca e filtra por tags, abre os detalhes e lê os comentários. Quem está logado também curte e comenta (com respostas em um nível).

O repositório é um monorepo **pnpm** com duas aplicações independentes:

| App | Pasta | O que é |
| --- | --- | --- |
| **API** | [apps/api](apps/api) | API REST em NestJS 12 + PostgreSQL (Drizzle ORM), autenticação JWT, documentação Swagger |
| **Web** | [apps/web](apps/web) | SPA em React 19 + Vite 8 + Tailwind CSS 4, organizada em Atomic Design |

> O projeto é desenvolvido com apoio de IA (Claude Code). As regras e convenções que o agente segue ficam em [CLAUDE.md](CLAUDE.md) e [apps/api/AGENTS.md](apps/api/AGENTS.md), e valem também para quem contribui manualmente.

---

## Sumário

- [Funcionalidades](#funcionalidades)
- [Stack](#stack)
- [Arquitetura](#arquitetura)
- [Pré-requisitos](#pré-requisitos)
- [Como rodar](#como-rodar)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Scripts](#scripts)
- [Testes](#testes)
- [API](#api)
- [Frontend](#frontend)
- [Banco de dados](#banco-de-dados)
- [Convenções](#convenções)
- [Desenvolvimento com IA](#desenvolvimento-com-ia)

---

## Funcionalidades

- **Cadastro e login** com e-mail e senha; o access token JWT vale 15 minutos. "Lembrar de mim" guarda o token no `localStorage`; sem essa opção ele fica no `sessionStorage`.
- **Feed** paginado com busca full-text em português (título, descrição e tags), filtro por tags e ordenação por mais recentes ou mais populares.
- **Publicação de post** (somente logado): título (3 a 120 caracteres), descrição, código opcional, até 8 tags e thumbnail opcional (PNG, JPEG ou WebP, até 2 MB).
- **Detalhes do post** com bloco de código, curtidas e contagem de comentários.
- **Curtidas** idempotentes (`PUT`/`DELETE`).
- **Comentários** com respostas em um nível (uma resposta não pode ser respondida).
- **Tags mais usadas** para os filtros do feed.
- **Acessibilidade**: alvo WCAG 2.x AA, verificada com axe em jsdom e no Chrome.

## Stack

### Backend: `apps/api`

| Camada | Tecnologia |
| --- | --- |
| Runtime | Node.js, **ESM** (`"type": "module"`) |
| Framework | **NestJS 12** (`@nestjs/platform-express`) |
| Banco | **PostgreSQL 17** (Docker Compose) |
| ORM / migrations | **Drizzle ORM** + `@nestjs/drizzle` + `drizzle-kit` |
| Autenticação | `@nestjs/authentication` (guard global, JWT bearer, hash de senha com scrypt) |
| Validação | `class-validator` + `class-transformer` (`ValidationPipe` global) |
| Documentação | `@nestjs/swagger` (Swagger UI em `/docs`) |
| Configuração | `@nestjs/config` (`.env`) |
| Observabilidade | `@nestjs/observe` (desligado até as chaves serem configuradas) |
| Testes | **Vitest** + Supertest |
| Lint / formatação | **oxlint** (type-aware) + Prettier |

### Frontend: `apps/web`

| Camada | Tecnologia |
| --- | --- |
| UI | **React 19** + TypeScript |
| Build / dev server | **Vite 8** (proxy de `/v1` e `/uploads` para a API) |
| Estilo | **Tailwind CSS 4** (tokens em `@theme`) + `class-variance-authority` para variantes |
| Rotas | **React Router 8** |
| HTTP | **Axios** (interceptors para token e logout em 401) |
| Testes | **Vitest** + Testing Library + jsdom |
| Acessibilidade | `vitest-axe` (jsdom) e `@axe-core/playwright` (Chrome) |
| Lint | **oxlint** |

## Arquitetura

```
code-connect/
├── apps/
│   ├── api/                      # NestJS
│   │   ├── src/
│   │   │   ├── auth/             # POST /v1/auth/tokens, CredentialsService, provider JWT
│   │   │   ├── users/            # cadastro, /users/me, UsersRepository (Drizzle)
│   │   │   ├── posts/            # posts, curtidas, comentários, tags, uploads
│   │   │   ├── database/         # schema.ts, DatabaseModule, seed.ts
│   │   │   ├── app.setup.ts      # prefixo /v1, ValidationPipe, Swagger
│   │   │   ├── app.module.ts     # módulo raiz
│   │   │   └── main.ts           # bootstrap + arquivos estáticos de /uploads
│   │   ├── drizzle/              # migrations SQL versionadas
│   │   ├── seed-assets/          # imagens usadas pelo seed
│   │   └── test/                 # testes e2e (banco real)
│   └── web/                      # React
│       ├── src/
│       │   ├── components/       # atoms → molecules → organisms → templates → pages
│       │   ├── contexts/         # AuthContext / AuthProvider / useAuth
│       │   ├── hooks/            # usePosts, usePost, useComments, useTags
│       │   ├── services/api/     # cliente Axios, auth, posts, tokenStorage, erros
│       │   ├── utils/
│       │   ├── test/             # setup, helpers e suítes de a11y
│       │   └── index.css         # Tailwind + tokens de tema
│       ├── e2e/                  # a11y no Chrome (Playwright)
│       └── public/               # imagens, logos e ícones
├── docker/postgres/init/         # cria o banco de testes code_connect_test
├── docker-compose.yml            # Postgres 17
├── plans/                        # planos de implementação (gerados com a IA)
└── CLAUDE.md                     # guia do projeto para o Claude Code
```

Fluxo em desenvolvimento:

```
Navegador ──► Vite (localhost:5173) ──proxy /v1, /uploads──► API Nest (localhost:3000) ──► Postgres (localhost:5432)
```

## Pré-requisitos

- **Node.js 24+**
- **pnpm**, por exemplo via `corepack enable`
- **Docker** com Docker Compose, para o Postgres
- **Google Chrome**, só para o teste de acessibilidade e2e (o Playwright usa o Chrome instalado)

## Como rodar

```bash
# 1. Dependências
pnpm install

# 2. Variáveis de ambiente (preencha os placeholders, veja a próxima seção)
cp .env.example .env                    # credenciais do Postgres do Docker
cp apps/api/.env.example apps/api/.env  # JWT_SECRET, DATABASE_URL...
cp apps/web/.env.example apps/web/.env  # opcional

# 3. Banco
pnpm db:up              # sobe o Postgres 17 e espera o healthcheck
pnpm api:db:migrate     # aplica as migrations em DATABASE_URL
pnpm api:db:seed        # opcional: dados fictícios (usuários @example.com, posts, curtidas, comentários)

# 4. Aplicações (um terminal para cada)
pnpm api:dev            # http://localhost:3000/v1  (Swagger: http://localhost:3000/docs)
pnpm web:dev            # http://localhost:5173
```

Para derrubar o banco, use `pnpm db:down`. Os dados ficam no volume `postgres_data`; só use `docker compose down -v` se quiser apagá-los.

> **Seed:** os usuários criados têm e-mail `@example.com` e a senha definida em `SEED_USER_PASSWORD` (o padrão de desenvolvimento está em [seed.ts](apps/api/src/database/seed.ts)). O seed é determinístico e idempotente, e se recusa a rodar com `NODE_ENV=production`.

## Variáveis de ambiente

Os arquivos `.env` não são versionados. Use sempre valores de desenvolvimento e nunca credenciais reais.

**Raiz: `.env`** (lido pelo Docker Compose)

| Variável | Descrição | Padrão |
| --- | --- | --- |
| `POSTGRES_USER` | Usuário do Postgres | `postgres` |
| `POSTGRES_PASSWORD` | Senha do Postgres | `postgres` |
| `POSTGRES_DB` | Banco principal | `code_connect` |

**API: `apps/api/.env`**

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `JWT_SECRET` | ✅ | Segredo do JWT, com no mínimo 32 bytes (`openssl rand -base64 48`). Sem ele a API não sobe. |
| `DATABASE_URL` | ✅ | `postgres://USUARIO:SENHA@localhost:5432/code_connect` |
| `PORT` | | Porta HTTP (padrão `3000`) |
| `JWT_ISSUER` / `JWT_AUDIENCE` | | Padrão `code-connect-api` / `code-connect-web` |
| `PASSWORD_LOG_N` | | Custo do scrypt, de 10 a 22 (padrão `17`; os testes usam `10`) |
| `UPLOADS_DIR` | | Pasta das thumbnails enviadas (padrão `./uploads`, servida em `/uploads`) |
| `OBSERVE_APP_KEY` / `OBSERVE_APP_SECRET` | | Telemetria NestJS Observe. São escritas por `npx @nestjs/observe link`; sem elas nada é enviado. |

**Web: `apps/web/.env`**

| Variável | Descrição |
| --- | --- |
| `VITE_API_URL` | URL base da API. Se ficar vazia, usa `/v1` pelo proxy do Vite. |

## Scripts

Rode todos a partir da raiz (eles repassam para o app certo com `pnpm --filter`).

| Script | O que faz |
| --- | --- |
| `pnpm install` | Instala as dependências do workspace |
| `pnpm api:dev` | API em modo watch (`nest start --watch`) |
| `pnpm api:start` | API sem watch |
| `pnpm web:dev` | Dev server do Vite |
| `pnpm web:preview` | Serve o build do front |
| `pnpm build` | Build dos dois apps (`nest build`; `tsc -b && vite build`) |
| `pnpm lint` | oxlint nos dois apps |
| `pnpm test` | Testes unitários dos dois apps |
| `pnpm api:test` | Testes unitários da API |
| `pnpm api:test:e2e` | Testes e2e da API (precisa do Postgres rodando) |
| `pnpm db:up` / `pnpm db:down` | Sobe / para o Postgres |
| `pnpm api:db:generate` | Gera uma migration a partir de `schema.ts` |
| `pnpm api:db:migrate` | Aplica as migrations |
| `pnpm api:db:seed` | Popula o banco com dados fictícios |

## Testes

### API

```bash
pnpm api:test                                    # unitários (*.spec.ts ao lado do código)
pnpm api:test:e2e                                # e2e (test/*.e2e-spec.ts)

# dentro de apps/api
pnpm vitest run src/posts/posts.service.spec.ts  # um arquivo
pnpm vitest run -t "nome do teste"               # um teste
pnpm test:e2e -- test/posts.e2e-spec.ts          # um arquivo e2e
pnpm test:cov                                    # cobertura
```

- **Unitários:** usam repositórios falsos (`FakeUsersRepository`, `FakePostsRepository`), sem banco.
- **e2e:** rodam contra o banco real `code_connect_test`, que o script de init do Docker cria. O global setup aplica as migrations e cada teste começa com `TRUNCATE`. Por padrão a conexão é `postgres:postgres@localhost:5432/code_connect_test`; se a senha do seu Postgres for outra, exporte `DATABASE_URL` apontando para o banco de teste.

### Web

```bash
pnpm --filter web test              # unitários (Vitest + Testing Library)
pnpm --filter web test:a11y         # axe em jsdom (src/test/a11y)
pnpm --filter web test:a11y:e2e     # axe no Chrome real via Playwright, inclui contraste de cor
```

O teste de a11y e2e faz o build, sobe o `vite preview` na porta 4173 e responde às chamadas da API com dados fictícios, então não precisa do backend rodando.

## API

Todas as rotas usam o prefixo **`/v1`**. Com `NODE_ENV` diferente de `production`, a documentação interativa fica em **http://localhost:3000/docs**.

A autenticação é um **guard global**: toda rota exige `Authorization: Bearer <token>`, exceto as marcadas como públicas.

| Método | Rota | Auth | Descrição |
| --- | --- | --- | --- |
| `POST` | `/v1/users` | pública | Cadastro → `201` + `Location` (`409` se o e-mail já existir) |
| `GET` | `/v1/users/me` | ✅ | Dados do usuário logado |
| `POST` | `/v1/auth/tokens` | pública | Login → `{ accessToken, expiresIn }` (`401` se as credenciais forem inválidas) |
| `GET` | `/v1/posts` | opcional | Feed. Query: `q`, `tags` (CSV), `sort=recent\|popular`, `page`, `limit` (máx. 50) |
| `GET` | `/v1/posts/:id` | opcional | Detalhe do post (`likedByMe` quando logado) |
| `POST` | `/v1/posts` | ✅ | Cria um post (`multipart/form-data`, campo `thumbnail` opcional) → `201` + `Location` |
| `PUT` | `/v1/posts/:id/likes/me` | ✅ | Curtir (idempotente) → `204` |
| `DELETE` | `/v1/posts/:id/likes/me` | ✅ | Descurtir (idempotente) → `204` |
| `GET` | `/v1/posts/:id/comments` | pública | Comentários raiz com respostas, dos mais antigos para os mais novos |
| `GET` | `/v1/posts/:id/comments/:commentId` | pública | Um comentário |
| `POST` | `/v1/posts/:id/comments` | ✅ | Comenta ou responde (`parentId`) → `201` (`422` para resposta de resposta) |
| `GET` | `/v1/tags` | pública | Tags mais usadas (`limit`) |

Exemplo rápido (dados fictícios):

```bash
curl -X POST http://localhost:3000/v1/users \
  -H 'Content-Type: application/json' \
  -d '{"name":"Dev Teste","email":"dev@example.com","password":"SUA_SENHA_AQUI"}'

curl -X POST http://localhost:3000/v1/auth/tokens \
  -H 'Content-Type: application/json' \
  -d '{"email":"dev@example.com","password":"SUA_SENHA_AQUI"}'

curl http://localhost:3000/v1/users/me -H 'Authorization: Bearer SEU_TOKEN_AQUI'
```

## Frontend

### Rotas

| Rota | Página | Acesso |
| --- | --- | --- |
| `/` | Feed | pública |
| `/posts/:id` | Detalhe do post | pública (curtir e comentar exigem login) |
| `/publicar` | Novo post | protegida (`ProtectedRoute`) |
| `/login` | Login | só para deslogados (`PublicOnlyRoute`) |
| `/cadastro` | Cadastro | só para deslogados |
| `*` | 404 | pública |

### Organização

- **Atomic Design** em `src/components/{atoms,molecules,organisms,templates,pages}`. Cada componente tem a própria pasta com `Nome.tsx`, `Nome.test.tsx` e `index.ts`.
- **Variantes** com `cva` (`class-variance-authority`).
- **Tema:** as cores ficam em `src/index.css` (`@theme`). A paleta (`graphite`, `charcoal`, `petroleum`, `mint`, `steel`, `offwhite`, `silver`, `salmon`) é o único lugar com hex; os componentes usam os tokens semânticos (`surface`, `card`, `primary`, `text`, `muted`, `danger`...).
- **Fontes:** Prompt (texto) e Roboto Mono (código), via Google Fonts.
- **Sessão:** o `AuthProvider` carrega o usuário com `GET /users/me` quando existe token. O interceptor do Axios injeta o bearer e, em caso de `401`, limpa o token e dispara o evento `auth:logout`.

## Banco de dados

Schema em [apps/api/src/database/schema.ts](apps/api/src/database/schema.ts), migrations em [apps/api/drizzle](apps/api/drizzle).

| Tabela | Destaques |
| --- | --- |
| `users` | `id` uuid, `name`, `username` (gerado do nome), `email`, `password_hash`. Índices únicos em `lower(email)` e `lower(username)`. |
| `posts` | `title`, `body`, `code`, `thumbnail_url`, `tags text[]`. `search_vector` é um `tsvector` gerado (português) com índice GIN, e `tags` também tem índice GIN. |
| `post_likes` | PK composta `(post_id, user_id)` |
| `comments` | `parent_id` auto-referente (respostas), em cascata com o post |

Para mudar o schema: edite `schema.ts`, rode `pnpm api:db:generate`, revise o SQL gerado, rode `pnpm api:db:migrate` e faça commit da migration. As migrations **não** rodam no boot da API.

## Convenções

- **Commits:** [Conventional Commits](https://www.conventionalcommits.org/), com escopo opcional, por exemplo `feat(api): ...`, `fix(web): ...`, `refactor(web): ...`.
- **REST:** URIs no plural sem verbos, métodos e status corretos (`201` + `Location`, `204`, `409`, `422`...), paginação, filtro e ordenação por query, API versionada em `/v1`.
- **API em ESM:** imports relativos terminam em `.js`; use `import.meta.dirname` em vez de `__dirname`.
- **Testes:** todo componente do front tem teste, e componentes e páginas novos entram nas suítes de a11y.
- **Segurança:** nunca faça commit de `.env` ou de segredos reais. Testes e seed usam só dados fictícios (`@example.com`).

## Desenvolvimento com IA

O projeto é construído em par com o **Claude Code**. Para manter o agente consistente:

- [CLAUDE.md](CLAUDE.md) é o guia principal: layout, comandos, arquitetura, convenções de front (Atomic Design, tokens, a11y) e de back (REST, auth, ESM, testes). O Claude Code o carrega automaticamente.
- [apps/api/CLAUDE.md](apps/api/CLAUDE.md) aponta para [apps/api/AGENTS.md](apps/api/AGENTS.md), que traz orientações específicas de NestJS (pacotes first-party, Observe, validação).
- [plans/](plans) guarda os planos de implementação feitos com a IA antes de features maiores (ex.: [login-page.md](plans/login-page.md)).

Quando uma convenção mudar, atualize o `CLAUDE.md` no mesmo commit, para que humanos e agente continuem trabalhando com as mesmas regras.
