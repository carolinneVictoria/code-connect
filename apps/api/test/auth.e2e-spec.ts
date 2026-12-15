import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { configureApp } from '../src/app.setup.js';
import { TEST_DATABASE_URL, truncateUsers } from './db.js';

process.env.JWT_SECRET = 'x'.repeat(48); // chave fictícia de teste
process.env.DATABASE_URL = TEST_DATABASE_URL;
process.env.PASSWORD_LOG_N = '10';

const { AppModule } = await import('../src/app.module.js');

describe('Auth (e2e)', () => {
  let app: INestApplication<App>;
  const body = { name: 'Maria Silva', email: 'maria@example.com', password: 'senha-mock-123' };

  beforeEach(async () => {
    await truncateUsers();
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterEach(() => app.close());

  it('cadastra → 201 + Location, sem senha na resposta', async () => {
    const res = await request(app.getHttpServer()).post('/v1/users').send(body).expect(201);
    expect(res.headers.location).toBe(`/v1/users/${res.body.id}`);
    expect(res.body).toMatchObject({ name: body.name, email: body.email });
    expect(res.body).not.toHaveProperty('password');
    expect(res.body).not.toHaveProperty('passwordHash');
  });

  it('email duplicado → 409', async () => {
    await request(app.getHttpServer()).post('/v1/users').send(body).expect(201);
    await request(app.getHttpServer()).post('/v1/users').send(body).expect(409);
  });

  it('payload inválido → 400', async () => {
    await request(app.getHttpServer()).post('/v1/users').send({ ...body, email: 'x', password: '1' }).expect(400);
  });

  it('login + /users/me', async () => {
    await request(app.getHttpServer()).post('/v1/users').send(body).expect(201);
    const login = await request(app.getHttpServer())
      .post('/v1/auth/tokens')
      .send({ email: body.email, password: body.password })
      .expect(200);
    expect(login.body.accessToken).toEqual(expect.any(String));
    const me = await request(app.getHttpServer())
      .get('/v1/users/me')
      .set('Authorization', `Bearer ${login.body.accessToken}`)
      .expect(200);
    expect(me.body.email).toBe(body.email);
  });

  it('senha errada → 401', async () => {
    await request(app.getHttpServer()).post('/v1/users').send(body).expect(201);
    await request(app.getHttpServer())
      .post('/v1/auth/tokens')
      .send({ email: body.email, password: 'errada-123' })
      .expect(401);
  });

  it('/users/me sem token ou com token inválido → 401', async () => {
    await request(app.getHttpServer()).get('/v1/users/me').expect(401);
    await request(app.getHttpServer()).get('/v1/users/me').set('Authorization', 'Bearer invalido').expect(401);
  });
});
