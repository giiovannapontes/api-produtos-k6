const request = require('supertest');
const { criarApp } = require('../src/app');
const ProdutoRepository = require('../src/repositories/produtoRepository');

describe('Casos de borda', () => {
  let app;
  const base = { nome: 'Cabo USB', preco: 25, estoque: 100, categoria: 'Acessorios' };

  beforeEach(() => { app = criarApp(new ProdutoRepository()); });

  test('criarApp sem argumentos usa o repositório padrão', async () => {
    const res = await request(criarApp()).get('/health');
    expect(res.status).toBe(200);
  });

  test('aceita nome com exatamente 3 caracteres', async () => {
    const res = await request(app).post('/produtos').send({ ...base, nome: 'abc' });
    expect(res.status).toBe(201);
  });

  test('rejeita nome com 101 caracteres', async () => {
    const res = await request(app).post('/produtos').send({ ...base, nome: 'a'.repeat(101) });
    expect(res.status).toBe(400);
  });

  test('filtro por categoria sem resultados retorna lista vazia', async () => {
    await request(app).post('/produtos').send(base);
    const res = await request(app).get('/produtos?categoria=inexistente');
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
    expect(res.body.meta.total).toBe(0);
  });

  test('última página retorna apenas os itens restantes', async () => {
    for (let i = 0; i < 3; i++) await request(app).post('/produtos').send(base);
    const res = await request(app).get('/produtos?page=2&limit=2');
    expect(res.body.data).toHaveLength(1);
    expect(res.body.meta.totalPages).toBe(2);
  });
});