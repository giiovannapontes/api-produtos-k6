const express = require('express');
const ProdutoRepository = require('./repositories/produtoRepository');
const ProdutoService = require('./services/produtoService');
const ProdutoController = require('./controllers/produtoController');
const produtoRoutes = require('./routes/produtoRoutes');
const { notFound, errorHandler } = require('./middlewares/errorHandler');

function criarApp(repository = new ProdutoRepository()) {
  const app = express();
  app.use(express.json());

  app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));

  const controller = new ProdutoController(new ProdutoService(repository));
  app.use('/produtos', produtoRoutes(controller));

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

module.exports = { criarApp };
