const request = require('supertest');
const { criarApp } = require('../src/app');
const ProdutoRepository = require('../src/repositories/produtoRepository');

describe('API /produtos (integração HTTP)', () => {
  let app;
  const novo = { nome: 'Monitor 24"', preco: 899.9, estoque: 7, categoria: 'Monitores' };

  beforeEach(() => { app = criarApp(new ProdutoRepository()); });

  test('GET /health retorna 200', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  describe('POST /produtos', () => {
    test('201 com Location e corpo', async () => {
      const res = await request(app).post('/produtos').send(novo);
      expect(res.status).toBe(201);
      expect(res.headers.location).toBe('/produtos/1');
      expect(res.body).toMatchObject({ id: 1, nome: novo.nome });
    });

    test('400 com dados inválidos', async () => {
      const res = await request(app).post('/produtos').send({ nome: 'a' });
      expect(res.status).toBe(400);
      expect(res.body.detalhes.length).toBeGreaterThan(0);
    });

    test('400 com JSON malformado', async () => {
      const res = await request(app).post('/produtos').set('Content-Type', 'application/json').send('{ruim');
      expect(res.status).toBe(400);
      expect(res.body.erro).toBe('JSON malformado');
    });
  });

  describe('GET /produtos', () => {
    test('200 lista vazia', async () => {
      const res = await request(app).get('/produtos');
      expect(res.status).toBe(200);
      expect(res.body.data).toEqual([]);
    });

    test('200 com paginação e filtro', async () => {
      await request(app).post('/produtos').send(novo);
      await request(app).post('/produtos').send({ ...novo, categoria: 'Outros' });
      const res = await request(app).get('/produtos?categoria=outros&limit=5');
      expect(res.body.meta.total).toBe(1);
    });

    test('400 com paginação inválida', async () => {
      expect((await request(app).get('/produtos?limit=1000')).status).toBe(400);
    });
  });

  describe('GET /produtos/:id', () => {
    test('200 quando existe', async () => {
      await request(app).post('/produtos').send(novo);
      const res = await request(app).get('/produtos/1');
      expect(res.status).toBe(200);
      expect(res.body.nome).toBe(novo.nome);
    });

    test('404 quando não existe', async () => {
      expect((await request(app).get('/produtos/999')).status).toBe(404);
    });

    test('400 com id inválido', async () => {
      expect((await request(app).get('/produtos/abc')).status).toBe(400);
    });
  });

  describe('PUT /produtos/:id', () => {
    test('200 substitui', async () => {
      await request(app).post('/produtos').send(novo);
      const res = await request(app).put('/produtos/1').send({ ...novo, preco: 700 });
      expect(res.status).toBe(200);
      expect(res.body.preco).toBe(700);
    });

    test('400 com dados incompletos', async () => {
      await request(app).post('/produtos').send(novo);
      expect((await request(app).put('/produtos/1').send({ preco: 1 })).status).toBe(400);
    });

    test('404 inexistente', async () => {
      expect((await request(app).put('/produtos/5').send(novo)).status).toBe(404);
    });
  });

  describe('PATCH /produtos/:id', () => {
    test('200 atualiza parcialmente', async () => {
      await request(app).post('/produtos').send(novo);
      const res = await request(app).patch('/produtos/1').send({ estoque: 0 });
      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ estoque: 0, nome: novo.nome });
    });

    test('400 sem campos', async () => {
      await request(app).post('/produtos').send(novo);
      expect((await request(app).patch('/produtos/1').send({})).status).toBe(400);
    });

    test('404 inexistente', async () => {
      expect((await request(app).patch('/produtos/5').send({ estoque: 1 })).status).toBe(404);
    });
  });

  describe('DELETE /produtos/:id', () => {
    test('204 remove e depois 404', async () => {
      await request(app).post('/produtos').send(novo);
      expect((await request(app).delete('/produtos/1')).status).toBe(204);
      expect((await request(app).get('/produtos/1')).status).toBe(404);
    });

    test('404 inexistente', async () => {
      expect((await request(app).delete('/produtos/1')).status).toBe(404);
    });
  });

  test('404 para rota desconhecida', async () => {
    const res = await request(app).get('/nada');
    expect(res.status).toBe(404);
  });

  test('500 para erro inesperado', async () => {
    const quebrado = new ProdutoRepository();
    quebrado.listar = () => { throw new Error('falha'); };
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const res = await request(criarApp(quebrado)).get('/produtos');
    expect(res.status).toBe(500);
    expect(res.body.erro).toBe('Erro interno do servidor');
    spy.mockRestore();
  });
});
