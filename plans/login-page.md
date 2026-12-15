# Página de Login (apps/web) — Atomic Design

## Context
`apps/web` ainda é o starter do Vite. Implementar a página de Login conforme `public/Login.png`, com banner `public/loginPageBanner.png` e logos sociais `public/github.svg` / `public/google.svg`. A página de Cadastro (próxima) reutiliza o mesmo layout base com banner e formulário diferentes → o layout vira um **template** parametrizado (`banner` + `children`). Submit só por callback (sem API). Rotas via React Router. Logo "code connect" virá de `public/logo.svg` (usuária adicionará).

## Setup (pré-requisitos do CLAUDE.md)
- `pnpm --filter web add react-router`
- `pnpm --filter web add -D tailwindcss @tailwindcss/vite vitest jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom`
- `vite.config.ts`: plugin `tailwindcss()` + bloco `test` (`environment: 'jsdom'`, `setupFiles: './src/test/setup.ts'`, `globals: true`).
- `package.json`: script `"test": "vitest run"`; `tsconfig.app.json` types: `vitest/globals`, `@testing-library/jest-dom`.
- `src/index.css`: substituir por `@import "tailwindcss";` + `@theme` com tokens do layout:
  - `--color-surface` #171D1F (fundo), `--color-card` #1D2426 (card), `--color-primary` #81FE88 (verde), `--color-input` #888888, `--color-text` #E1E1E1, `--color-muted` #BCBCBC
  - Fonte **Prompt** (Google Fonts via `<link>` no `index.html`) → `--font-sans`.
- Remover `App.css`, `assets/hero.png|react.svg|vite.svg`, `src/Vector.svg` (duplicata do github.svg).

## Estrutura de componentes (`src/components/`)
Cada componente em pasta própria: `Nome.tsx` + `Nome.test.tsx` + `index.ts`.

**atoms/**
- `Heading` — `level` (h1/h2), texto.
- `Text` — parágrafo/legenda com `variant`.
- `Label` — `htmlFor`.
- `Input` — `forwardRef`, repassa props nativas (`type`, `placeholder`, …).
- `Checkbox` — input nativo estilizado + label.
- `Button` — `variant: 'primary'`, `icon?` (seta →), `type`.
- `Link` — wrapper de `react-router` `Link` com `variant: 'underline' | 'primary'`, `icon?`.
- `Divider` — linha com texto central opcional ("ou entre com outras contas").
- `Logo` — `<img src="/logo.svg" alt="Code Connect">`.

**molecules/**
- `FormField` — `Label` + `Input` (id gerado com `useId`); reutilizável no cadastro.
- `SocialLoginButton` — ícone + nome (`provider`, `iconSrc`, `label`, `onClick`).
- `RememberMeRow` — `Checkbox` "Lembrar-me" + `Link` "Esqueci a senha".
- `FooterCta` — texto + link ("Ainda não tem conta? / Crie seu cadastro!"); props parametrizadas para o cadastro usar "Já tem conta? / Faça login".

**organisms/**
- `LoginForm` — campos Email/usuário + Senha, `RememberMeRow`, `Button` Login. Estado controlado; `onSubmit({ identifier, password, remember })`.
- `SocialLogin` — `Divider` + lista de `SocialLoginButton` (Github, Gmail); prop `onSelect(provider)`.
- `AuthBanner` — imagem (`src`, `alt`) com `Logo` sobreposto no rodapé.

**templates/**
- `AuthLayout` — props `banner: ReactNode`, `title`, `subtitle`, `children`, `footer?`. Card centralizado (rounded, `bg-card`), grid 2 colunas no desktop, banner oculto/empilhado no mobile. **Ponto de reuso para Cadastro.**

**pages/**
- `LoginPage` — `AuthLayout` com `AuthBanner src="/loginPageBanner.png"`, title "Login", subtitle "Boas-vindas! Faça seu login.", children `LoginForm` + `SocialLogin` + `FooterCta` (link `/cadastro`). Handlers temporários (no-op/TODO).
- `SignUpPage` — stub mínimo (placeholder) só para a rota existir.

## Rotas
- `src/App.tsx`: `createBrowserRouter` / `<BrowserRouter>` com `/` → redirect `/login`, `/login` → `LoginPage`, `/cadastro` → `SignUpPage`.
- Testes de componentes com `Link` usam `MemoryRouter` (helper `src/test/renderWithRouter.tsx`).

## Testes (essenciais, um por componente)
- Atoms: renderizam conteúdo/atributos; `Button` dispara `onClick`; `Checkbox` alterna.
- `FormField`: label associado ao input (`getByLabelText`).
- `LoginForm`: preencher campos + marcar lembrar → `onSubmit` chamado com payload correto.
- `SocialLogin`: clique em Github chama `onSelect('github')`.
- `AuthLayout`: renderiza banner, título e children.
- `LoginPage`: renderiza heading "Login" e link para `/cadastro`.
- Dados de teste mockados (ex.: `usuario123`).

## Verificação
- `pnpm --filter web test` — todos passam.
- `pnpm --filter web lint` e `pnpm --filter web build` sem erros.
- `pnpm web:dev` → abrir `/login`, comparar visualmente com `public/Login.png` (desktop e mobile); clicar "Crie seu cadastro!" navega para `/cadastro`.
- Pendência da usuária: adicionar `public/logo.svg`.
