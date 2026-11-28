const ProdutoRepository = require('../src/repositories/produtoRepository');

describe('ProdutoRepository', () => {
  let repo;
  const base = { nome: 'Mouse', preco: 50, estoque: 3, categoria: 'Periféricos' };

  beforeEach(() => { repo = new ProdutoRepository(); });

  test('cria com id sequencial e datas', () => {
    const a = repo.criar(base);
    const b = repo.criar(base);
    expect([a.id, b.id]).toEqual([1, 2]);
    expect(a.criadoEm).toBeDefined();
  });

  test('lista todos e filtra por categoria sem diferenciar maiúsculas', () => {
    repo.criar(base);
    repo.criar({ ...base, categoria: 'Monitores' });
    expect(repo.listar()).toHaveLength(2);
    expect(repo.listar({ categoria: 'monitores' })).toHaveLength(1);
  });

  test('busca por id existente e inexistente', () => {
    const p = repo.criar(base);
    expect(repo.buscarPorId(p.id)).toEqual(p);
    expect(repo.buscarPorId(99)).toBeNull();
  });

  test('atualiza mantendo o id', () => {
    const p = repo.criar(base);
    const novo = repo.atualizar(p.id, { preco: 80, id: 999 });
    expect(novo.preco).toBe(80);
    expect(novo.id).toBe(p.id);
  });

  test('atualizar inexistente retorna null', () => {
    expect(repo.atualizar(5, { preco: 1 })).toBeNull();
  });

  test('remove existente e inexistente', () => {
    const p = repo.criar(base);
    expect(repo.remover(p.id)).toBe(true);
    expect(repo.remover(p.id)).toBe(false);
  });
});
