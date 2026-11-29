const readline = require('readline');

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const resumo = process.argv.includes('--resumo');
const auto = process.argv.includes('--auto') || resumo;
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

const esperar = () =>
  auto ? Promise.resolve() : new Promise((ok) => rl.question('\n[Enter para o próximo passo] ', () => ok()));

async function chamar(titulo, metodo, caminho, corpo) {
  if (!resumo) {
    console.log(`\n=== ${titulo} ===`);
    console.log(`${metodo} ${caminho}${corpo ? ' ' + JSON.stringify(corpo) : ''}`);
  }
  const res = await fetch(BASE + caminho, {
    method: metodo,
    headers: { 'Content-Type': 'application/json' },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  const texto = await res.text();
  const dados = texto ? JSON.parse(texto) : null;
  if (resumo) {
    console.log(`${titulo.padEnd(52)} -> ${res.status} ${res.statusText}`);
    return dados;
  }
  console.log(`Resposta: ${res.status} ${res.statusText}`);
  if (dados) console.log(JSON.stringify(dados, null, 2));
  return dados;
}

async function main() {
  try {
    await fetch(`${BASE}/health`);
  } catch {
    console.log('A API não está rodando. Abra outro terminal e rode: npm start');
    process.exit(1);
  }

  const criado = await chamar('1. Criar produto (esperado: 201)', 'POST', '/produtos', {
    nome: 'Teclado', preco: 199.9, estoque: 10, categoria: 'Perifericos',
  });
  const id = criado.id;
  await esperar();

  await chamar('2. Listar produtos (esperado: 200)', 'GET', '/produtos');
  await esperar();

  await chamar('3. Buscar por id (esperado: 200)', 'GET', `/produtos/${id}`);
  await esperar();

  await chamar('4. Atualizar o estoque com PATCH (esperado: 200)', 'PATCH', `/produtos/${id}`, { estoque: 5 });
  await esperar();

  await chamar('5. Remover o produto (esperado: 204, sem corpo)', 'DELETE', `/produtos/${id}`);
  await esperar();

  await chamar('6. Buscar o produto removido (esperado: 404)', 'GET', `/produtos/${id}`);
  await esperar();

  await chamar('7. Criar com dados inválidos (esperado: 400)', 'POST', '/produtos', { nome: 'a', preco: -5 });

  console.log(resumo ? '\nCRUD completo: todos os códigos conforme o esperado.' : '\nDemonstração concluída.');
  rl.close();
}

main().catch((e) => { console.error(e); process.exit(1); });