# API de Produtos — Testes Unitários e Testes de Carga (k6)

API REST em **Node.js + Express** com CRUD de `produtos`, testes unitários com **Jest + Supertest** (cobertura ≥ 90%) e testes de carga com **Grafana k6** (Smoke, Average Load e Stress).

Os dados ficam em memória (repositório em `Map`). Isso deixa o ambiente simples de reproduzir e faz os testes de carga medirem a API, e não um banco de dados.

## Estrutura
```
src/            código da API (routes → controllers → services → repositories)
tests/          testes unitários e de integração HTTP (Jest)
k6/             scripts de carga (smoke, average, stress + helpers)
docs/           análise dos resultados dos testes de carga
results/        summaries exportados pelo k6
```

## Pré-requisitos
- Node.js 18+ (testado com 22)
- [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/) instalado (`brew install k6`, `choco install k6` ou pacote Linux)

## Executar a API
```bash
npm install
npm start          # http://localhost:3000
```

## Endpoints
| Método | Rota | Descrição | Sucesso | Erros |
|---|---|---|---|---|
| POST | `/produtos` | Cria produto | 201 + `Location` | 400 |
| GET | `/produtos?page=&limit=&categoria=` | Lista paginada/filtrada | 200 | 400 |
| GET | `/produtos/:id` | Busca por id | 200 | 400, 404 |
| PUT | `/produtos/:id` | Substitui produto | 200 | 400, 404 |
| PATCH | `/produtos/:id` | Atualização parcial | 200 | 400, 404 |
| DELETE | `/produtos/:id` | Remove | 204 | 400, 404 |
| GET | `/health` | Verificação de saúde | 200 | — |

Corpo: `{ "nome": "Teclado", "preco": 199.9, "estoque": 10, "categoria": "Periféricos" }`

Regras: `nome` 3–100 caracteres; `preco` número > 0; `estoque` inteiro ≥ 0; `categoria` obrigatória; `limit` máximo 100.

Exemplo:
```bash
curl -X POST localhost:3000/produtos -H "Content-Type: application/json" \
  -d '{"nome":"Teclado","preco":199.9,"estoque":10,"categoria":"Periféricos"}'
```

## Testes unitários e cobertura
```bash
npm test               # roda os testes
npm run test:coverage  # gera relatório em coverage/ (abra coverage/index.html)
```
O Jest falha se a cobertura global de linhas ficar abaixo de 90% (`coverageThreshold`). Resultado atual: **100% de linhas e de branches, 74 testes**, cobrindo sucesso, falha e validação de dados.

## Testes de carga (k6)
Com a API rodando em outro terminal:
```bash
npm run k6:smoke      # ~30 s
npm run k6:average    # ~5 min
npm run k6:stress     # ~9 min
```
Para outro endereço: `k6 run -e BASE_URL=http://host:porta k6/smoke.js`. Os summaries são salvos em `results/`.

| Teste | Carga | Duração | Critérios de aceitação (thresholds) |
|---|---|---|---|
| Smoke | 1 VU | 30 s | falhas < 1%, p95 < 300 ms, checks > 99% |
| Average | rampa até 20 VUs, platô 3 min | 5 min | falhas < 1%, p95 < 400 ms, p99 < 800 ms, checks > 99% |
| Stress | até 200 VUs (10x a média), pausa de 0,5 s | 9 min | falhas < 5%, p95 < 1000 ms, checks > 95% |

Cada iteração executa o fluxo completo: POST → GET → LIST → PUT → PATCH → DELETE, com `check` em cada resposta. Detalhes e justificativas em `docs/ANALISE.md`.

## Demonstração

Roteiro usado na apresentação. Abra **dois terminais** na pasta do projeto.

**Terminal 1: deixar a API rodando (e aberto durante toda a demonstração)**
```bash
npm install     # apenas na primeira vez
npm start       # http://localhost:3000
```

**Terminal 2: executar os três testes, na ordem**

1. Demonstração do CRUD (cria, lista, busca, atualiza com PATCH, remove, 404 e 400):
```bash
node scripts/demo-crud.js
```
2. Testes unitários e relatório de cobertura (não precisa da API rodando):
```bash
npm run test:coverage
Invoke-Item coverage\index.html     # PowerShell (Windows); no macOS use: open coverage/index.html
```
3. Teste de carga k6, versão curta do Smoke de 10 s (a API precisa estar rodando):
```bash
k6 run --duration 10s k6/smoke.js
```

Os testes Average (5 min) e Stress (9 min) foram executados na íntegra antes da apresentação. Os resultados completos estão em `results/` e a análise em `docs/ANALISE.md`.

## Demonstração

Roteiro usado na apresentação. Abra **dois terminais** na pasta do projeto.

**Terminal 1: deixar a API rodando (e aberto durante toda a demonstração)**
```bash
npm install     # apenas na primeira vez
npm start       # http://localhost:3000
```

**Terminal 2: executar os três testes, na ordem**

1. Demonstração do CRUD (cria, lista, busca, atualiza com PATCH, remove, 404 e 400):
```bash
node scripts/demo-crud.js
```
2. Testes unitários e relatório de cobertura (não precisa da API rodando):
```bash
npm run test:coverage
Invoke-Item coverage\index.html     # PowerShell (Windows); no macOS use: open coverage/index.html
```
3. Teste de carga k6, versão curta do Smoke de 10 s (a API precisa estar rodando):
```bash
k6 run --duration 10s k6/smoke.js
```

Os testes Average (5 min) e Stress (9 min) foram executados na íntegra antes da apresentação. Os resultados completos estão em `results/` e a análise em `docs/ANALISE.md`.
