const { Router } = require('express');

module.exports = function produtoRoutes(controller) {
  const router = Router();
  router.post('/', controller.criar);
  router.get('/', controller.listar);
  router.get('/:id', controller.buscarPorId);
  router.put('/:id', controller.substituir);
  router.patch('/:id', controller.atualizarParcial);
  router.delete('/:id', controller.remover);
  return router;
};
