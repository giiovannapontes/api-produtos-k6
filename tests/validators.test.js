const AppError = require('../src/utils/AppError');
const { validarCampos, validarId, validarPaginacao } = require('../src/utils/validators');

const valido = { nome: '  Teclado  ', preco: 99.9, estoque: 5, categoria: ' Periféricos ' };

describe('validarCampos', () => {
  test('aceita dados válidos e aplica trim', () => {
    expect(validarCampos(valido)).toEqual({ nome: 'Teclado', preco: 99.9, estoque: 5, categoria: 'Periféricos' });
  });

  test.each([null, 'texto', 10, [1, 2]])('rejeita corpo inválido (%p)', (corpo) => {
    expect(() => validarCampos(corpo)).toThrow(AppError);
  });

  test.each([
    ['nome curto', { ...valido, nome: 'ab' }],
    ['nome ausente', { ...valido, nome: undefined }],
    ['nome longo', { ...valido, nome: 'a'.repeat(101) }],
    ['preco zero', { ...valido, preco: 0 }],
    ['preco negativo', { ...valido, preco: -1 }],
    ['preco string', { ...valido, preco: '10' }],
    ['preco infinito', { ...valido, preco: Infinity }],
    ['estoque decimal', { ...valido, estoque: 1.5 }],
    ['estoque negativo', { ...valido, estoque: -1 }],
    ['categoria vazia', { ...valido, categoria: '   ' }],
    ['categoria numérica', { ...valido, categoria: 5 }],
  ])('rejeita %s', (_, dados) => {
    try {
      validarCampos(dados);
      throw new Error('deveria falhar');
    } catch (e) {
      expect(e).toBeInstanceOf(AppError);
      expect(e.status).toBe(400);
      expect(e.details.length).toBeGreaterThan(0);
    }
  });

  test('acumula vários erros', () => {
    try {
      validarCampos({});
    } catch (e) {
      expect(e.details).toHaveLength(4);
    }
  });

  test('modo parcial aceita apenas um campo', () => {
    expect(validarCampos({ preco: 10 }, { parcial: true })).toEqual({ preco: 10 });
  });

  test('modo parcial rejeita objeto sem campos conhecidos', () => {
    expect(() => validarCampos({ outro: 1 }, { parcial: true })).toThrow(AppError);
  });

  test('modo parcial valida o campo informado', () => {
    expect(() => validarCampos({ preco: -5 }, { parcial: true })).toThrow(AppError);
  });

  test('ignora campos desconhecidos', () => {
    expect(validarCampos({ ...valido, hack: true })).not.toHaveProperty('hack');
  });
});

describe('validarId', () => {
  test('converte string numérica', () => expect(validarId('7')).toBe(7));
  test.each(['abc', '0', '-3', '1.5', undefined])('rejeita %p', (v) => {
    expect(() => validarId(v)).toThrow(AppError);
  });
});

describe('validarPaginacao', () => {
  test('usa valores padrão', () => expect(validarPaginacao({})).toEqual({ page: 1, limit: 10 }));
  test('aceita valores informados', () => expect(validarPaginacao({ page: '2', limit: '5' })).toEqual({ page: 2, limit: 5 }));
  test.each([{ page: '0' }, { page: 'x' }, { limit: '0' }, { limit: '101' }, { limit: '1.5' }])('rejeita %p', (q) => {
    expect(() => validarPaginacao(q)).toThrow(AppError);
  });
});
