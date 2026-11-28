import http from 'k6/http';
import { check, group, sleep } from 'k6';

export const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';
const HEADERS = { headers: { 'Content-Type': 'application/json' } };

function novoProduto() {
  const id = `${__VU}-${__ITER}-${Math.floor(Math.random() * 1e6)}`;
  return { nome: `Produto ${id}`, preco: 10 + Math.random() * 990, estoque: Math.floor(Math.random() * 100), categoria: 'Teste' };
}

// Fluxo completo de um usuário: CRUD + listagem
export function fluxoCrud(pausa = 1) {
  let id;

  group('POST /produtos', () => {
    const res = http.post(`${BASE_URL}/produtos`, JSON.stringify(novoProduto()), HEADERS);
    check(res, { 'POST status 201': (r) => r.status === 201, 'POST retorna id': (r) => !!r.json('id') });
    id = res.status === 201 ? res.json('id') : null;
  });
  if (!id) return;

  group('GET /produtos/:id', () => {
    const res = http.get(`${BASE_URL}/produtos/${id}`);
    check(res, { 'GET status 200': (r) => r.status === 200 });
  });

  group('GET /produtos (lista)', () => {
    const res = http.get(`${BASE_URL}/produtos?page=1&limit=10`);
    check(res, { 'LIST status 200': (r) => r.status === 200, 'LIST tem data': (r) => Array.isArray(r.json('data')) });
  });

  group('PUT /produtos/:id', () => {
    const res = http.put(`${BASE_URL}/produtos/${id}`, JSON.stringify(novoProduto()), HEADERS);
    check(res, { 'PUT status 200': (r) => r.status === 200 });
  });

  group('PATCH /produtos/:id', () => {
    const res = http.patch(`${BASE_URL}/produtos/${id}`, JSON.stringify({ estoque: 1 }), HEADERS);
    check(res, { 'PATCH status 200': (r) => r.status === 200 });
  });

  group('DELETE /produtos/:id', () => {
    const res = http.del(`${BASE_URL}/produtos/${id}`);
    check(res, { 'DELETE status 204': (r) => r.status === 204 });
  });

  sleep(pausa);
}
