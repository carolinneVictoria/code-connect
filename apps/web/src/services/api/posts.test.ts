import type { AxiosAdapter } from 'axios'
import { api } from './client'
import { createComment, createPost, likePost, listPosts, unlikePost } from './posts'

const original = api.defaults.adapter

describe('posts service', () => {
  afterEach(() => {
    api.defaults.adapter = original
  })

  function capture() {
    const calls: { method?: string; url?: string; params?: unknown; data?: unknown }[] = []
    const adapter: AxiosAdapter = async (config) => {
      calls.push({ method: config.method, url: config.url, params: config.params, data: config.data })
      return { data: {}, status: 200, statusText: '', headers: {}, config }
    }
    api.defaults.adapter = adapter
    return calls
  }

  it('sends search, tags, sort and pagination as query params', async () => {
    const calls = capture()
    await listPosts({ q: 'react', tags: ['css', 'react'], sort: 'popular', page: 2, limit: 12 })
    await listPosts({ q: '', tags: [] })
    expect(calls[0]).toMatchObject({
      method: 'get',
      url: '/posts',
      params: { q: 'react', tags: 'css,react', sort: 'popular', page: 2, limit: 12 },
    })
    expect(calls[1]!.params).toMatchObject({ q: undefined, tags: undefined })
  })

  it('likes, unlikes and comments on the documented endpoints', async () => {
    const calls = capture()
    await likePost('p1')
    await unlikePost('p1')
    await createComment('p1', 'Muito bom!', 'c1')
    expect(calls.map((c) => `${c.method?.toUpperCase()} ${c.url}`)).toEqual([
      'PUT /posts/p1/likes/me',
      'DELETE /posts/p1/likes/me',
      'POST /posts/p1/comments',
    ])
    expect(JSON.parse(calls[2]!.data as string)).toEqual({ body: 'Muito bom!', parentId: 'c1' })
  })

  it('creates a post as multipart form data', async () => {
    const calls = capture()
    const file = new File(['x'], 'img.png', { type: 'image/png' })
    await createPost({ title: 'Título', body: 'Corpo', tags: ['react', 'css'], thumbnail: file })
    const form = calls[0]!.data as FormData
    expect(form.get('title')).toBe('Título')
    expect(form.getAll('tags')).toEqual(['react', 'css'])
    expect(form.get('thumbnail')).toBeInstanceOf(File)
  })
})
