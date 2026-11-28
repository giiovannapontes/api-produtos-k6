const AppError = require('./AppError');

const CAMPOS = ['nome', 'preco', 'estoque', 'categoria'];

function validarCampos(dados, { parcial = false } = {}) {
  const erros = [];

  if (dados === null || typeof dados !== 'object' || Array.isArray(dados)) {
    throw new AppError(400, 'Corpo da requisição inválido', ['O corpo deve ser um objeto JSON']);
  }

  const presente = (campo) => dados[campo] !== undefined;

  if (!parcial || presente('nome')) {
    if (typeof dados.nome !== 'string' || dados.nome.trim().length < 3 || dados.nome.trim().length > 100) {
      erros.push('nome é obrigatório e deve ter entre 3 e 100 caracteres');
    }
  }

  if (!parcial || presente('preco')) {
    if (typeof dados.preco !== 'number' || !Number.isFinite(dados.preco) || dados.preco <= 0) {
      erros.push('preco é obrigatório e deve ser um número maior que zero');
    }
  }

  if (!parcial || presente('estoque')) {
    if (!Number.isInteger(dados.estoque) || dados.estoque < 0) {
      erros.push('estoque é obrigatório e deve ser um inteiro maior ou igual a zero');
    }
  }

  if (!parcial || presente('categoria')) {
    if (typeof dados.categoria !== 'string' || dados.categoria.trim().length === 0) {
      erros.push('categoria é obrigatória e não pode ser vazia');
    }
  }

  if (parcial && !CAMPOS.some(presente)) {
    erros.push('informe ao menos um campo para atualizar');
  }

  if (erros.length > 0) {
    throw new AppError(400, 'Dados inválidos', erros);
  }

  const limpo = {};
  CAMPOS.forEach((campo) => {
    if (presente(campo)) {
      limpo[campo] = typeof dados[campo] === 'string' ? dados[campo].trim() : dados[campo];
    }
  });
  return limpo;
}

function validarId(valor) {
  const id = Number(valor);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, 'ID inválido', ['o id deve ser um inteiro positivo']);
  }
  return id;
}

function validarPaginacao(query) {
  const page = query.page === undefined ? 1 : Number(query.page);
  const limit = query.limit === undefined ? 10 : Number(query.limit);
  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new AppError(400, 'Paginação inválida', ['page deve ser >= 1 e limit deve estar entre 1 e 100']);
  }
  return { page, limit };
}

module.exports = { validarCampos, validarId, validarPaginacao };
