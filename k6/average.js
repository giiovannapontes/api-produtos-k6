// AVERAGE LOAD TEST: carga média (20 VUs) com rampa, platô e desaceleração. ~5 min.
import { fluxoCrud } from './helpers.js';

export const options = {
  stages: [
    { duration: '1m', target: 20 },  // sobe gradualmente
    { duration: '3m', target: 20 },  // mantém a carga média
    { duration: '1m', target: 0 },   // desce
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<400', 'p(99)<800'],
    checks: ['rate>0.99'],
  },
};

export default function () {
  fluxoCrud(1);
}
