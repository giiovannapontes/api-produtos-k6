// SMOKE TEST: 1 usuário virtual, 30s. Valida scripts e comportamento inicial.
import http from 'k6/http';
import { check } from 'k6';
import { BASE_URL, fluxoCrud } from './helpers.js';

export const options = {
  vus: 1,
  duration: '30s',
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<300'],
    checks: ['rate>0.99'],
  },
};

export default function () {
  const res = http.get(`${BASE_URL}/health`);
  check(res, { 'health 200': (r) => r.status === 200 });
  fluxoCrud(1);
}
