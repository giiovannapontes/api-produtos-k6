const AppError = require('../utils/AppError');
const { validarCampos, validarId, validarPaginacao } = require('../utils/validators');

class ProdutoService {
  constructor(repository) {
    this.repository = repository;
  }

  criar(dados) {
    return this.repository.criar(validarCampos(dados));
  }

  listar(query = {}) {
    const { page, limit } = validarPaginacao(query);
    const todos = this.repository.listar({ categoria: query.categoria });
    const inicio = (page - 1) * limit;
    return {
      data: todos.slice(inicio, inicio + limit),
      meta: { page, limit, total: todos.length, totalPages: Math.ceil(todos.length / limit) },
    };
  }

  buscarPorId(idRecebido) {
    const id = validarId(idRecebido);
    const produto = this.repository.buscarPorId(id);
    if (!produto) throw new AppError(404, 'Produto não encontrado');
    return produto;
  }

  substituir(idRecebido, dados) {
    const id = validarId(idRecebido);
    const limpo = validarCampos(dados);
    const produto = this.repository.atualizar(id, limpo);
    if (!produto) throw new AppError(404, 'Produto não encontrado');
    return produto;
  }

  atualizarParcial(idRecebido, dados) {
    const id = validarId(idRecebido);
    const limpo = validarCampos(dados, { parcial: true });
    const produto = this.repository.atualizar(id, limpo);
    if (!produto) throw new AppError(404, 'Produto não encontrado');
    return produto;
  }

  remover(idRecebido) {
    const id = validarId(idRecebido);
    if (!this.repository.remover(id)) throw new AppError(404, 'Produto não encontrado');
  }
}

module.exports = ProdutoService;
