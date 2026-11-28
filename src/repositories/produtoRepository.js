class ProdutoRepository {
  constructor() {
    this.limpar();
  }

  limpar() {
    this.produtos = new Map();
    this.proximoId = 1;
  }

  criar(dados) {
    const agora = new Date().toISOString();
    const produto = { id: this.proximoId++, ...dados, criadoEm: agora, atualizadoEm: agora };
    this.produtos.set(produto.id, produto);
    return produto;
  }

  listar({ categoria } = {}) {
    let lista = Array.from(this.produtos.values());
    if (categoria) {
      lista = lista.filter((p) => p.categoria.toLowerCase() === categoria.toLowerCase());
    }
    return lista;
  }

  buscarPorId(id) {
    return this.produtos.get(id) || null;
  }

  atualizar(id, dados) {
    const atual = this.produtos.get(id);
    if (!atual) return null;
    const atualizado = { ...atual, ...dados, id, atualizadoEm: new Date().toISOString() };
    this.produtos.set(id, atualizado);
    return atualizado;
  }

  remover(id) {
    return this.produtos.delete(id);
  }
}

module.exports = ProdutoRepository;
