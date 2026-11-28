const ProdutoService = require('../src/services/produtoService');
const ProdutoRepository = require('../src/repositories/produtoRepository');
const AppError = require('../src/utils/AppError');

describe('ProdutoService', () => {
  let service;
  const dados = { nome: 'Notebook', preco: 3500, estoque: 2, categoria: 'Computadores' };

  beforeEach(() => { service = new ProdutoService(new ProdutoRepository()); });

  test('cria produto válido', () => {
    expect(service.criar(dados)).toMatchObject({ id: 1, nome: 'Notebook' });
  });

  test('não cria produto inválido', () => {
    expect(() => service.criar({ ...dados, preco: -1 })).toThrow(AppError);
  });

  test('lista com paginação e metadados', () => {
    for (let i = 0; i < 25; i++) service.criar(dados);
    const r = service.listar({ page: '3', limit: '10' });
    expect(r.data).toHaveLength(5);
    expect(r.meta).toEqual({ page: 3, limit: 10, total: 25, totalPages: 3 });
  });

  test('lista filtrando por categoria', () => {
    service.criar(dados);
    service.criar({ ...dados, categoria: 'Outros' });
    expect(service.listar({ categoria: 'Outros' }).meta.total).toBe(1);
  });

  test('lista sem argumentos usa padrões', () => {
    expect(service.listar().meta.page).toBe(1);
  });

  test('busca por id e lança 404 quando não existe', () => {
    service.criar(dados);
    expect(service.buscarPorId('1').id).toBe(1);
    expect(() => service.buscarPorId(50)).toThrow(expect.objectContaining({ status: 404 }));
  });

  test('substitui produto e valida', () => {
    service.criar(dados);
    expect(service.substituir(1, { ...dados, nome: 'Novo nome' }).nome).toBe('Novo nome');
    expect(() => service.substituir(1, { nome: 'x' })).toThrow(expect.objectContaining({ status: 400 }));
    expect(() => service.substituir(9, dados)).toThrow(expect.objectContaining({ status: 404 }));
  });

  test('atualiza parcialmente', () => {
    service.criar(dados);
    expect(service.atualizarParcial(1, { estoque: 10 })).toMatchObject({ estoque: 10, nome: 'Notebook' });
    expect(() => service.atualizarParcial(1, {})).toThrow(expect.objectContaining({ status: 400 }));
    expect(() => service.atualizarParcial(9, { estoque: 1 })).toThrow(expect.objectContaining({ status: 404 }));
  });

  test('remove e lança 404 se já removido', () => {
    service.criar(dados);
    expect(() => service.remover(1)).not.toThrow();
    expect(() => service.remover(1)).toThrow(expect.objectContaining({ status: 404 }));
  });
});
