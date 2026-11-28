// STRESS TEST: carga acima da média (até 200 VUs), pausa menor, para achar o ponto de degradação. ~9 min.
import { fluxoCrud } from './helpers.js';

export const options = {
  stages: [
    { duration: '1m', target: 20 },   // carga média (referência)
    { duration: '2m', target: 50 },
    { duration: '2m', target: 100 },
    { duration: '2m', target: 200 },
    { duration: '1m', target: 200 },  // mantém no pico
    { duration: '1m', target: 0 },    // recuperação
  ],
  thresholds: {
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<1000'],
    checks: ['rate>0.95'],
  },
};

export default function () {
  fluxoCrud(0.5);
}
