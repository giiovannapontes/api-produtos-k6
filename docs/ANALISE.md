# Análise dos Testes de Carga

## 1. Planejamento e justificativas

**Cenário:** um usuário típico cria um produto, consulta, lista, atualiza (PUT e PATCH) e remove. Isso exercita todos os endpoints do CRUD e mantém o volume de dados estável, já que cada iteração remove o que criou.

**Smoke (1 VU, 30 s):** carga mínima para validar scripts, checks e o funcionamento básico. Critério rígido (p95 < 300 ms, falhas < 1%), pois sem concorrência nada deve falhar.

**Average (20 VUs, 5 min):** representa o uso normal esperado. Rampa de 1 min evita pico artificial, platô de 3 min estabiliza as métricas e 1 min de descida encerra o teste. A pausa de 1 s entre iterações simula um usuário real. Critérios: p95 < 400 ms, p99 < 800 ms, falhas < 1%.

**Stress (até 200 VUs, 9 min):** carga 10x maior que a média, escalonada em 20 → 50 → 100 → 200 VUs para localizar o ponto em que a degradação começa. A pausa menor (0,5 s) aumenta a pressão. Critérios mais tolerantes (p95 < 1000 ms, falhas < 5%), já que o objetivo é observar a degradação, e não exigir desempenho ideal.

## 2. Ambiente de execução

Os três testes foram executados na íntegra, com a configuração dos scripts em `k6/`, em uma máquina Windows com k6 v2.4.0 e Node.js. A API e o k6 rodaram na mesma máquina. Os resumos exportados estão em `results/`.

## 3. Resultados

| Métrica | Smoke | Average | Stress |
|---|---|---|---|
| VUs máximos | 1 | 20 | 200 |
| Duração | 30 s | 5 min | 9 min |
| Requisições | 210 | 28.818 | 555.444 |
| Requisições/s | 6,9 | 96,0 | 1.027,9 |
| Tempo médio | 1,16 ms | 0,97 ms | 5,79 ms |
| Mediana | 0,92 ms | 0,95 ms | 2,17 ms |
| p90 | 1,83 ms | 1,60 ms | 15,83 ms |
| **p95** | **2,10 ms** | **1,88 ms** | **20,45 ms** |
| p99 | não medido | 2,44 ms | não medido |
| Máximo | 20,35 ms | 22,49 ms | 87,04 ms |
| Taxa de falhas | 0% | 0% | 0% |
| Checks | 100% | 100% | 100% |
| Thresholds | aprovado | aprovado | aprovado |

## 4. Comparação entre os testes

- **Smoke → Average:** a latência praticamente não muda (p95 de 2,10 ms para 1,88 ms) com 20 vezes mais usuários. A API absorve a carga média com grande folga.
- **Average → Stress:** com 10 vezes mais usuários no pico e metade da pausa, a vazão sobe de 96 para 1.028 req/s (cerca de 10,7x) e o p95 sobe de 1,88 ms para 20,45 ms (cerca de 11x). O tempo máximo passa de 22 ms para 87 ms. A degradação é visível e proporcional, mas o p95 ficou cerca de 50 vezes abaixo do limite de 1000 ms e nenhuma das 555 mil requisições falhou.
- **Conclusão da comparação:** com 200 VUs a API ainda não chegou ao ponto de ruptura. A latência cresce de forma gradual com a carga, sem salto abrupto e sem erros.

## 5. Gargalos e oportunidades de melhoria

- **Node.js é single-thread:** com muitos VUs, o event loop disputa CPU. Usar o módulo `cluster` ou vários processos atrás de um balanceador (PM2, Nginx) aumenta a vazão.
- **k6 e API na mesma máquina** competem por CPU e distorcem o resultado. Em um ambiente real, o k6 deve rodar em uma máquina separada.
- **Listagem em memória:** `listar()` copia o `Map` inteiro e filtra a cada chamada (O(n)). Com muitos registros isso vira o principal custo. Em produção, usar banco de dados com índices e paginação na consulta.
- **Sem persistência:** o desempenho medido não representa o de uma API com banco de dados, que tende a ser o gargalo dominante.
- **Cardinalidade de métricas no k6:** o k6 emitiu avisos de muitas séries temporais, porque cada URL `/produtos/:id` com id diferente conta como uma métrica distinta. Isso não afetou os resultados, mas pode ser corrigido agrupando as URLs com a tag `name` nas requisições.
- **Outras melhorias:** compressão de resposta, cache em `GET /produtos/:id` e limitação de taxa (rate limiting).
- **Para encontrar o ponto de ruptura**, aumentar os estágios do Stress (400, 800 VUs) até que o p95 ou a taxa de falhas violem os thresholds.

## 6. Conclusão

A API atendeu a todos os critérios de aceitação nos três cenários. Os testes unitários garantem a correção do código (100% de cobertura, 74 testes) e os testes de carga mostram boa estabilidade e degradação gradual, e não abrupta, sob uma carga 10 vezes maior que a média.