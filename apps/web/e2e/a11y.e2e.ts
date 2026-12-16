import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

// Mesmas tags de src/test/axe.ts, agora com navegador real (inclui color-contrast).
const WCAG_AA_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

// Páginas públicas do app usam a API; o `vite preview` não sobe o backend, então respondemos com dados fictícios.
const author = { id: 'u1', username: 'julio', name: 'Júlio Andrade' }
const posts = [
  {
    id: 'p1',
    title: 'React do zero ao herói',
    body: 'Um passo a passo de componentes, estado e hooks para quem está começando.',
    tags: ['react', 'front-end'],
    thumbnailUrl: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    author,
    likesCount: 12,
    commentsCount: 2,
    likedByMe: false,
    code: 'const soma = (a, b) => a + b',
  },
  {
    id: 'p2',
    title: 'Contraste e design tokens',
    body: 'Escolhendo paletas que passam no contraste AA.',
    tags: ['acessibilidade'],
    thumbnailUrl: '/avatar-placeholder.svg',
    createdAt: '2026-01-02T00:00:00.000Z',
    author,
    likesCount: 3,
    commentsCount: 0,
    likedByMe: false,
    code: null,
  },
]
const comments = [
  {
    id: 'c1',
    postId: 'p1',
    parentId: null,
    body: 'Achei muito bom seu código, parabéns!',
    createdAt: '2026-01-03T00:00:00.000Z',
    author: { id: 'u2', username: 'marcia', name: 'Márcia Ribeiro' },
    replies: [
      {
        id: 'c2',
        postId: 'p1',
        parentId: 'c1',
        body: 'Obrigado!',
        createdAt: '2026-01-04T00:00:00.000Z',
        author,
      },
    ],
  },
]

async function mockApi(page: Page) {
  await page.route('**/v1/**', (route) => {
    const { pathname } = new URL(route.request().url())
    const json = (body: unknown) => route.fulfill({ json: body })
    if (pathname.endsWith('/tags')) return json([{ name: 'react', count: 2 }, { name: 'css', count: 1 }])
    if (pathname.endsWith('/comments')) return json(comments)
    if (pathname.endsWith('/posts')) return json({ data: posts, meta: { page: 1, limit: 12, total: posts.length } })
    const post = posts.find((p) => pathname.endsWith(`/posts/${p.id}`))
    return post ? json(post) : route.fulfill({ status: 404, json: {} })
  })
}

const pages = ['/login', '/cadastro', '/', '/posts/p1', '/posts/p2', '/publicar', '/perfil']
const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 375, height: 812 },
]

for (const path of pages) {
  for (const vp of viewports) {
    test(`a11y WCAG AA ${path} (${vp.name})`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height })
      await mockApi(page)
      await page.goto(path)
      await page.waitForLoadState('networkidle')
      await page.evaluate(() => document.fonts.ready)
      const { violations } = await new AxeBuilder({ page }).withTags(WCAG_AA_TAGS).analyze()
      expect(
        violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.map((n) => n.target.join(' ')) })),
      ).toEqual([])
    })
  }
}
