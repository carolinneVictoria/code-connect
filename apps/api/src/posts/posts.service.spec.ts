import { NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { FakePostsRepository } from './fake-posts.repository.js';
import { PostsService } from './posts.service.js';

describe('PostsService', () => {
  let repo: FakePostsRepository;
  let service: PostsService;
  let postId: string;

  beforeEach(async () => {
    repo = new FakePostsRepository();
    service = new PostsService(repo as never);
    postId = (await service.create('user-1', { title: 'Post mock', body: 'Corpo mock', tags: ['react'] })).id;
  });

  it('cria post sem thumbnail com thumbnailUrl nulo (front usa placeholder)', async () => {
    const post = await service.get(postId, null);
    expect(post.thumbnailUrl).toBeNull();
  });

  it('lança 404 para post inexistente', async () => {
    await expect(service.get('nao-existe', null)).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.like('nao-existe', 'user-1')).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.createComment('nao-existe', 'user-1', { body: 'oi' })).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('aninha respostas em 1 nível', async () => {
    const root = await service.createComment(postId, 'user-1', { body: 'raiz' });
    await service.createComment(postId, 'user-1', { body: 'resposta', parentId: root.id });
    const threads = await service.listComments(postId);
    expect(threads).toHaveLength(1);
    expect(threads[0]!.replies.map((r) => r.body)).toEqual(['resposta']);
  });

  it('rejeita resposta a uma resposta (422) e pai de outro post (422)', async () => {
    const root = await service.createComment(postId, 'user-1', { body: 'raiz' });
    const reply = await service.createComment(postId, 'user-1', { body: 'resposta', parentId: root.id });
    await expect(
      service.createComment(postId, 'user-1', { body: 'x', parentId: reply.id }),
    ).rejects.toBeInstanceOf(UnprocessableEntityException);

    const other = (await service.create('user-1', { title: 'Outro', body: 'Corpo', tags: [] })).id;
    await expect(
      service.createComment(other, 'user-1', { body: 'x', parentId: root.id }),
    ).rejects.toBeInstanceOf(UnprocessableEntityException);
  });

  it('retorna 404 para comentário-pai inexistente', async () => {
    await expect(
      service.createComment(postId, 'user-1', { body: 'x', parentId: 'nao-existe' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
