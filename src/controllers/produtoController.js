class ProdutoController {
  constructor(service) {
    this.service = service;
  }

  criar = (req, res, next) => {
    try {
      const produto = this.service.criar(req.body);
      res.status(201).location(`/produtos/${produto.id}`).json(produto);
    } catch (e) { next(e); }
  };

  listar = (req, res, next) => {
    try {
      res.status(200).json(this.service.listar(req.query));
    } catch (e) { next(e); }
  };

  buscarPorId = (req, res, next) => {
    try {
      res.status(200).json(this.service.buscarPorId(req.params.id));
    } catch (e) { next(e); }
  };

  substituir = (req, res, next) => {
    try {
      res.status(200).json(this.service.substituir(req.params.id, req.body));
    } catch (e) { next(e); }
  };

  atualizarParcial = (req, res, next) => {
    try {
      res.status(200).json(this.service.atualizarParcial(req.params.id, req.body));
    } catch (e) { next(e); }
  };

  remover = (req, res, next) => {
    try {
      this.service.remover(req.params.id);
      res.status(204).send();
    } catch (e) { next(e); }
  };
}

module.exports = ProdutoController;
