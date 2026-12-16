/**
 * Popula o banco com dados FICTÍCIOS para desenvolvimento (usuários @example.com, posts, curtidas e comentários).
 * Idempotente: remove os usuários @example.com (o cascade limpa posts, curtidas e comentários) e recria tudo.
 * Uso: pnpm api:db:seed   (precisa de DATABASE_URL e das migrations aplicadas; lê apps/api/.env)
 */
import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { PasswordHasher } from '@nestjs/authentication';
import { like } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import { uploadsDir } from '../posts/uploads.js';
import { comments, postLikes, posts, users } from './schema.js';

try {
  process.loadEnvFile('.env'); // opcional: variáveis já definidas no ambiente têm prioridade
} catch {}

if (process.env.NODE_ENV === 'production') {
  throw new Error('O seed gera dados fictícios e não pode rodar em produção.');
}

// PRNG determinístico (mulberry32): o seed gera sempre o mesmo conjunto de dados.
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const random = rng(42);
const int = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));
const pick = <T>(list: readonly T[]): T => list[int(0, list.length - 1)]!;
const shuffle = <T>(list: readonly T[]): T[] => [...list].sort(() => random() - 0.5);

const USERS = [
  { name: 'Júlio Andrade', username: 'julio' },
  { name: 'Márcia Ribeiro', username: 'marcia' },
  { name: 'Gabriel Luz', username: 'gabriel_luz' },
  { name: 'Marcela Lins', username: 'marcela.lins' },
  { name: 'Ana Beatriz Costa', username: 'ana.beatriz' },
  { name: 'Rafael Mendes', username: 'rafael.dev' },
  { name: 'Camila Duarte', username: 'camila' },
  { name: 'Lucas Moreira', username: 'lucas.m' },
] as const;

const SNIPPETS = [
  "const soma = (a, b) => a + b\n\nconsole.log(soma(2, 3))",
  "function useToggle(initial = false) {\n  const [on, setOn] = useState(initial)\n  return [on, () => setOn((v) => !v)]\n}",
  ".card {\n  display: grid;\n  gap: 1rem;\n  border-radius: 8px;\n}",
  "const compose = (...fns) => (x) => fns.reduceRight((acc, fn) => fn(acc), x)",
  "app.get('/health', (_req, res) => res.json({ ok: true }))",
  "type Result<T> = { ok: true; value: T } | { ok: false; error: string }",
];

const POSTS: { title: string; body: string; tags: string[] }[] = [
  { title: 'React do zero ao herói', body: 'Um passo a passo de componentes, estado e hooks para quem está começando agora no ecossistema.', tags: ['react', 'front-end'] },
  { title: 'Hooks personalizados na prática', body: 'Como extrair lógica repetida dos componentes para hooks reutilizáveis e fáceis de testar.', tags: ['react', 'typescript'] },
  { title: 'Acessibilidade em formulários', body: 'Labels, mensagens de erro e foco: o essencial para formulários acessíveis seguindo a WCAG AA.', tags: ['acessibilidade', 'front-end'] },
  { title: 'Layouts com CSS Grid', body: 'Construindo páginas responsivas com grid e gap, sem depender de frameworks de layout.', tags: ['css', 'front-end'] },
  { title: 'API REST com NestJS', body: 'Estruturando módulos, controllers e serviços em uma API REST com validação e Swagger.', tags: ['node', 'nestjs', 'back-end'] },
  { title: 'Tipos utilitários do TypeScript', body: 'Pick, Omit, Partial e Record: como combiná-los para modelar dados com segurança.', tags: ['typescript'] },
  { title: 'Contraste de cores e design tokens', body: 'Escolhendo paletas que passam no contraste AA e organizando tudo em tokens semânticos.', tags: ['acessibilidade', 'css', 'design'] },
  { title: 'Busca full-text no Postgres', body: 'Usando tsvector, índices GIN e websearch_to_tsquery para uma busca rápida em português.', tags: ['postgres', 'back-end'] },
  { title: 'Testando componentes React', body: 'Testing Library e Vitest: testando comportamento em vez de detalhes de implementação.', tags: ['react', 'testes'] },
  { title: 'Animações sutis com CSS', body: 'Transições e keyframes que melhoram a experiência sem prejudicar quem prefere menos movimento.', tags: ['css', 'acessibilidade'] },
  { title: 'Autenticação com JWT', body: 'Emitindo tokens de acesso, validando no guard e tratando expiração no front-end.', tags: ['node', 'seguranca', 'back-end'] },
  { title: 'Migrations com Drizzle ORM', body: 'Gerando e versionando migrations a partir do schema TypeScript, com revisão do SQL gerado.', tags: ['postgres', 'typescript', 'back-end'] },
  { title: 'Componentes com Atomic Design', body: 'Organizando átomos, moléculas e organismos para reaproveitar interface entre as páginas.', tags: ['react', 'design', 'front-end'] },
  { title: 'Navegação por teclado', body: 'Ordem de foco, atalhos e indicadores visíveis: tornando a interface utilizável sem mouse.', tags: ['acessibilidade', 'front-end'] },
  { title: 'Promises e async/await', body: 'Tratando erros, paralelismo com Promise.all e armadilhas comuns em código assíncrono.', tags: ['javascript', 'node'] },
  { title: 'Docker para desenvolvimento local', body: 'Subindo Postgres com volume persistente e healthcheck usando docker compose.', tags: ['docker', 'postgres'] },
  { title: 'Tailwind sem gambiarra', body: 'Tokens no tema, componentes pequenos e nenhuma cor arbitrária espalhada pelo código.', tags: ['css', 'front-end', 'design'] },
  { title: 'Paginação e filtros em APIs', body: 'Query params para página, limite, ordenação e filtros mantendo a API cacheável.', tags: ['node', 'back-end', 'rest'] },
  { title: 'Estado global sem biblioteca', body: 'Context e reducers resolvem muita coisa antes de precisar de uma biblioteca de estado.', tags: ['react', 'javascript'] },
  { title: 'Leitores de tela: o básico', body: 'Landmarks, textos alternativos e regiões ao vivo para anunciar mudanças na tela.', tags: ['acessibilidade'] },
  { title: 'Upload de imagens com validação', body: 'Limite de tamanho, checagem do tipo real do arquivo e armazenamento seguro das imagens.', tags: ['node', 'seguranca', 'back-end'] },
  { title: 'Roteamento no React Router', body: 'Layouts compartilhados com Outlet, rotas protegidas e parâmetros de URL.', tags: ['react', 'front-end'] },
  { title: 'Generics no TypeScript', body: 'Funções e tipos genéricos para reaproveitar lógica sem perder a segurança de tipos.', tags: ['typescript', 'javascript'] },
  { title: 'Observabilidade em APIs Node', body: 'Logs estruturados, métricas e traces para entender o que acontece em produção.', tags: ['node', 'back-end'] },
];

const COMMENTS = [
  'Achei muito bom seu código, parabéns!',
  'Quanto tempo você levou para finalizar esse projeto?',
  'Espero chegar um dia nesse nível! Muito bom!',
  'Ótima explicação, ajudou muito.',
  'Poderia fazer um post sobre testes disso?',
  'Já usei algo parecido e funcionou bem.',
  'Vou aplicar isso no meu projeto, obrigado!',
];
const REPLIES = ['Obrigado!', 'Até que foi rápido, uns 3 dias!', 'Se precisar de ajuda é só chamar!', 'Boa ideia, vou preparar um post.'];

const THUMBS = ['thumb-1.png', 'thumb-2.jpg', 'thumb-3.jpg', 'thumb-4.jpg', 'thumb-5.jpg', 'thumb-6.jpg'];
const DAY = 24 * 60 * 60 * 1000;

async function main() {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  const db = drizzle(pool);
  try {
    const password = process.env.SEED_USER_PASSWORD ?? 'senha-mock-123';
    const passwordHash = await new PasswordHasher({ logN: Number(process.env.PASSWORD_LOG_N ?? 17) }).hash(password);

    // Imagens do seed → UPLOADS_DIR/posts
    const assets = join(import.meta.dirname, '..', '..', 'seed-assets');
    const target = join(uploadsDir(), 'posts');
    mkdirSync(target, { recursive: true });
    const thumbUrls = THUMBS.map((file) => {
      const name = `seed-${file}`;
      copyFileSync(join(assets, file), join(target, name));
      return `/uploads/posts/${name}`;
    });

    await db.delete(users).where(like(users.email, '%@example.com'));
    const createdUsers = await db
      .insert(users)
      .values(USERS.map((u) => ({ ...u, email: `${u.username.replace(/[^a-z0-9]/g, '')}@example.com`, passwordHash })))
      .returning({ id: users.id });
    const userIds = createdUsers.map((u) => u.id);

    const now = Date.now();
    const createdPosts = await db
      .insert(posts)
      .values(
        POSTS.map((p, i) => {
          const createdAt = new Date(now - int(0, 60) * DAY - int(0, 23) * 3600_000);
          // ~1/3 sem imagem; o índice 5 aponta para um arquivo inexistente (exercita o fallback do front)
          const thumbnailUrl = i === 5 ? '/uploads/posts/nao-existe.png' : i % 3 === 0 ? null : thumbUrls[i % thumbUrls.length]!;
          return {
            authorId: pick(userIds),
            title: p.title,
            body: p.body,
            code: random() < 0.7 ? pick(SNIPPETS) : null,
            tags: p.tags,
            thumbnailUrl,
            createdAt,
            updatedAt: createdAt,
          };
        }),
      )
      .returning({ id: posts.id, createdAt: posts.createdAt });

    const likeRows = createdPosts.flatMap((post) =>
      shuffle(userIds)
        .slice(0, int(0, userIds.length))
        .map((userId) => ({ postId: post.id, userId })),
    );
    await db.insert(postLikes).values(likeRows);

    for (const post of createdPosts) {
      const rootRows = Array.from({ length: int(0, 4) }, () => ({
        postId: post.id,
        authorId: pick(userIds),
        body: pick(COMMENTS),
        createdAt: new Date(post.createdAt.getTime() + int(1, 48) * 3600_000),
      }));
      if (!rootRows.length) continue;
      const roots = await db.insert(comments).values(rootRows).returning({ id: comments.id, createdAt: comments.createdAt });
      const replies = roots
        .filter(() => random() < 0.5)
        .map((root) => ({
          postId: post.id,
          authorId: pick(userIds),
          parentId: root.id,
          body: pick(REPLIES),
          createdAt: new Date(root.createdAt.getTime() + int(1, 24) * 3600_000),
        }));
      if (replies.length) await db.insert(comments).values(replies);
    }

    console.log(`Seed ok: ${createdUsers.length} usuários, ${createdPosts.length} posts, ${likeRows.length} curtidas.`);
    console.log(`Login de teste: julio@example.com / ${password}`);
  } finally {
    await pool.end();
  }
}

await main();
