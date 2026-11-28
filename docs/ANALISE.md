# Análise dos Testes de Carga

## 1. Planejamento e justificativas
**Cenário:** um usuário típico cria um produto, consulta, lista, atualiza (PUT e PATCH) e remove. Isso exercita todos os endpoints do CRUD e mantém o volume de dados estável (cada iteração remove o que criou).

**Smoke (1 VU, 30 s):** carga mínima para validar scripts, checks e o funcionamento básico. Critério rígido (p95 < 300 ms, falhas < 1%), pois sem concorrência nada deve falhar.

**Average (20 VUs):** representa o uso normal esperado. Rampa de 1 min evita pico artificial; platô de 3 min estabiliza as métricas; 1 min de descida. Pausa de 1 s entre iterações simula um usuário real. Critérios: p95 < 400 ms, p99 < 800 ms, falhas < 1%.

**Stress (até 200 VUs, 10x a média):** escalonado em 20 → 50 → 100 → 200 VUs para localizar o ponto em que a degradação começa. Pausa menor (0,5 s) aumenta a pressão. Critérios mais tolerantes (p95 < 1000 ms, falhas < 5%), já que o objetivo é observar a degradação, não exigir desempenho ideal.

## 2. Resultados

> **Importante:** os números abaixo vêm de uma execução em ambiente de sandbox (API e k6 na mesma máquina, hardware compartilhado). O **Smoke foi executado com a configuração completa**. **Average e Stress foram executados em versão reduzida** (rampas de 10 s, platô de 30 s no Average; etapas de 10 s no Stress) só para validar os scripts. **Antes da apresentação, rode `npm run k6:average` e `npm run k6:stress` completos na máquina da equipe e substitua a tabela.** Os arquivos de cada execução ficam em `results/`.

| Métrica | Smoke (completo) | Average (reduzido) | Stress (reduzido) |
|---|---|---|---|
| VUs máximos | 1 | 20 | 200 |
| Requisições | 210 | 4.860 | 63.726 |
| Req/s | 6,9 | 96,5 | 1.053,7 |
| Tempo médio | 0,84 ms | 0,77 ms | 6,35 ms |
| Mediana | 0,72 ms | 0,57 ms | 2,50 ms |
| p90 | 1,24 ms | 1,27 ms | 16,22 ms |
| **p95** | **1,45 ms** | **1,67 ms** | **24,97 ms** |
| Máximo | 6,89 ms | 19,43 ms | 114,19 ms |
| Taxa de falhas | 0% | 0% | 0% |
| Checks | 100% | 100% | 100% |
| Thresholds | aprovado | aprovado | aprovado |

## 3. Comparação entre os testes
- **Smoke → Average:** a latência praticamente não muda (p95 de 1,45 ms para 1,67 ms) com 20x mais usuários. A API absorve a carga média com enorme folga.
- **Average → Stress:** com 10x mais VUs e metade da pausa, o p95 sobe cerca de 15x (1,67 ms → 24,97 ms) e o máximo passa de 19 ms para 114 ms. A degradação existe e é visível, mas continua muito abaixo do limite de 1000 ms, sem nenhuma falha.
- A vazão cresceu de forma quase proporcional ao número de usuários (6,9 → 96,5 → 1.053 req/s), o que indica que ainda não se atingiu a saturação nesta configuração.

## 4. Gargalos e oportunidades de melhoria
- **Node.js é single-thread:** com muitos VUs, o event loop disputa CPU. Usar o módulo `cluster` ou vários processos atrás de um balanceador (ex.: Nginx/PM2) escala a vazão.
- **k6 e API na mesma máquina** competem por CPU e distorcem o resultado. Em ambiente real, rodar o k6 em máquina separada.
- **Listagem em memória:** `listar()` copia o `Map` inteiro e filtra a cada chamada (O(n)). Com muitos registros, isso vira o principal custo. Em produção: banco com índices e paginação na consulta.
- **Sem persistência:** o desempenho aqui não representa o de uma API com banco. Um banco real tende a ser o gargalo dominante.
- **Outras melhorias:** compressão de resposta, cache em `GET /produtos/:id` e `rate limiting`.
- **Para encontrar o ponto de ruptura**, aumentar os estágios do Stress (400, 800 VUs) até que p95 ou falhas violem os thresholds.

## 5. Conclusão
A API atendeu a todos os critérios nos três cenários. Os testes unitários garantem a correção (100% de linhas) e os testes de carga mostram boa estabilidade e degradação gradual, não abrupta, sob carga 10x maior que a média.
