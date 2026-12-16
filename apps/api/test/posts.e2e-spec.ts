import { mkdtempSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { configureApp } from '../src/app.setup.js';
import { TEST_DATABASE_URL, truncateAll } from './db.js';

process.env.JWT_SECRET = 'x'.repeat(48); // chave fictícia de teste
process.env.DATABASE_URL = TEST_DATABASE_URL;
process.env.PASSWORD_LOG_N = '10';
const uploads = mkdtempSync(join(tmpdir(), 'code-connect-uploads-'));
process.env.UPLOADS_DIR = uploads;

const { AppModule } = await import('../src/app.module.js');

// PNG 1x1 válido (dados fictícios)
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
);

describe('Posts (e2e)', () => {
  let app: INestApplication<App>;
  let token: string;
  let otherToken: string;

  const http = () => request(app.getHttpServer());
  const auth = (t: string) => ({ Authorization: `Bearer ${t}` });

  async function signUp(name: string, email: string) {
    const password = 'senha-mock-123';
    await http().post('/v1/users').send({ name, email, password }).expect(201);
    const res = await http().post('/v1/auth/tokens').send({ email, password }).expect(200);
    return res.body.accessToken as string;
  }

  async function createPost(t: string, fields: Record<string, string | string[]>, withImage = false) {
    const req = http().post('/v1/posts').set(auth(t));
    for (const [k, v] of Object.entries(fields)) for (const item of [v].flat()) req.field(k, item);
    if (withImage) req.attach('thumbnail', PNG, { filename: 'img.png', contentType: 'image/png' });
    return req;
  }

  beforeEach(async () => {
    await truncateAll();
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
    token = await signUp('Maria Silva', 'maria@example.com');
    otherToken = await signUp('João Souza', 'joao@example.com');
  });

  afterEach(() => app.close());
  afterAll(() => rmSync(uploads, { recursive: true, force: true }));

  it('POST /posts exige login (401) e valida payload (400)', async () => {
    await http().post('/v1/posts').field('title', 'Titulo').field('body', 'Corpo').expect(401);
    await createPost(token, { title: 'a', body: 'Corpo' }).then((r) => expect(r.status).toBe(400));
  });

  it('cria post com upload → 201 + Location, thumbnail gravada e username gerado', async () => {
    const res = await createPost(token, { title: 'React do zero', body: 'Corpo', tags: ['React', 'front-end'] }, true);
    expect(res.status).toBe(201);
    expect(res.headers.location).toBe(`/v1/posts/${res.body.id}`);
    expect(res.body.tags).toEqual(['react', 'front-end']);
    expect(res.body.author.username).toBe('maria.silva');
    expect(res.body.thumbnailUrl).toMatch(/^\/uploads\/posts\/.+\.png$/);
    expect(existsSync(join(uploads, 'posts', res.body.thumbnailUrl.split('/').pop()))).toBe(true);
  });

  it('rejeita arquivo que não é imagem (400)', async () => {
    const res = await http()
      .post('/v1/posts')
      .set(auth(token))
      .field('title', 'Titulo')
      .field('body', 'Corpo')
      .attach('thumbnail', Buffer.from('nao sou imagem'), { filename: 'a.txt', contentType: 'text/plain' });
    expect(res.status).toBe(400);
  });

  it('cria post sem imagem → thumbnailUrl null', async () => {
    const res = await createPost(token, { title: 'Sem imagem', body: 'Corpo' });
    expect(res.status).toBe(201);
    expect(res.body.thumbnailUrl).toBeNull();
  });

  it('feed é público e traz meta de paginação', async () => {
    for (const n of [1, 2, 3]) await createPost(token, { title: `Post ${n}`, body: 'Corpo' });
    const res = await http().get('/v1/posts?limit=2&page=2').expect(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.meta).toEqual({ page: 2, limit: 2, total: 3 });
    expect(res.body.data[0].likedByMe).toBe(false);
  });

  it('busca full-text por título, corpo (com stemming) e tag; filtra por tags', async () => {
    await createPost(token, { title: 'Hooks no React', body: 'Aprenda a usar estados', tags: ['react'] });
    await createPost(token, { title: 'Layouts', body: 'Construindo páginas acessíveis', tags: ['css', 'acessibilidade'] });

    const titles = async (qs: string) => (await http().get(`/v1/posts?${qs}`).expect(200)).body.data.map((p: { title: string }) => p.title);

    expect(await titles('q=hooks')).toEqual(['Hooks no React']);
    expect(await titles('q=estado')).toEqual(['Hooks no React']); // stemming: estado ~ estados
    expect(await titles('q=acessibilidade')).toEqual(['Layouts']); // casa pela tag
    expect(await titles('q=inexistente')).toEqual([]);
    expect(await titles('tags=css')).toEqual(['Layouts']);
    expect(await titles('tags=css,react')).toEqual([]);
  });

  it('sort=popular ordena por curtidas', async () => {
    const a = (await createPost(token, { title: 'Antigo', body: 'Corpo' })).body.id;
    await createPost(token, { title: 'Novo', body: 'Corpo' });
    await http().put(`/v1/posts/${a}/likes/me`).set(auth(token)).expect(204);

    const recent = await http().get('/v1/posts?sort=recent').expect(200);
    const popular = await http().get('/v1/posts?sort=popular').expect(200);
    expect(recent.body.data.map((p: { title: string }) => p.title)).toEqual(['Novo', 'Antigo']);
    expect(popular.body.data.map((p: { title: string }) => p.title)).toEqual(['Antigo', 'Novo']);
  });

  it('curtir é idempotente, exige login e reflete em likedByMe', async () => {
    const id = (await createPost(token, { title: 'Post', body: 'Corpo' })).body.id;
    await http().put(`/v1/posts/${id}/likes/me`).expect(401);
    await http().put(`/v1/posts/${id}/likes/me`).set(auth(token)).expect(204);
    await http().put(`/v1/posts/${id}/likes/me`).set(auth(token)).expect(204);

    const mine = await http().get(`/v1/posts/${id}`).set(auth(token)).expect(200);
    expect(mine.body).toMatchObject({ likesCount: 1, likedByMe: true });
    const other = await http().get(`/v1/posts/${id}`).set(auth(otherToken)).expect(200);
    expect(other.body).toMatchObject({ likesCount: 1, likedByMe: false });
    const guest = await http().get(`/v1/posts/${id}`).expect(200);
    expect(guest.body).toMatchObject({ likesCount: 1, likedByMe: false });

    await http().delete(`/v1/posts/${id}/likes/me`).set(auth(token)).expect(204);
    await http().delete(`/v1/posts/${id}/likes/me`).set(auth(token)).expect(204);
    expect((await http().get(`/v1/posts/${id}`).expect(200)).body.likesCount).toBe(0);
  });

  it('curtir post inexistente → 404; id inválido → 400', async () => {
    await http().put('/v1/posts/00000000-0000-4000-8000-000000000000/likes/me').set(auth(token)).expect(404);
    await http().get('/v1/posts/abc').expect(400);
    await http().get('/v1/posts/00000000-0000-4000-8000-000000000000').expect(404);
  });

  it('comentários: visitante lê (200) mas não comenta (401); logado comenta e responde em 1 nível', async () => {
    const id = (await createPost(token, { title: 'Post', body: 'Corpo' })).body.id;
    await http().post(`/v1/posts/${id}/comments`).send({ body: 'oi' }).expect(401);

    const root = await http().post(`/v1/posts/${id}/comments`).set(auth(otherToken)).send({ body: 'Muito bom!' }).expect(201);
    expect(root.headers.location).toBe(`/v1/posts/${id}/comments/${root.body.id}`);
    const reply = await http()
      .post(`/v1/posts/${id}/comments`)
      .set(auth(token))
      .send({ body: 'Obrigado!', parentId: root.body.id })
      .expect(201);
    await http()
      .post(`/v1/posts/${id}/comments`)
      .set(auth(token))
      .send({ body: 'x', parentId: reply.body.id })
      .expect(422);

    const list = await http().get(`/v1/posts/${id}/comments`).expect(200);
    expect(list.body).toHaveLength(1);
    expect(list.body[0].replies.map((r: { body: string }) => r.body)).toEqual(['Obrigado!']);
    expect((await http().get(`/v1/posts/${id}`).expect(200)).body.commentsCount).toBe(2);
  });

  it('GET /tags devolve as tags mais usadas', async () => {
    await createPost(token, { title: 'Post A', body: 'Corpo', tags: ['react', 'css'] });
    await createPost(token, { title: 'Post B', body: 'Corpo', tags: ['react'] });
    const res = await http().get('/v1/tags?limit=1').expect(200);
    expect(res.body).toEqual([{ name: 'react', count: 2 }]);
  });
});
