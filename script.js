// ==========================
// BANCO MATEMÁTICO - BINGO
// 60 números (1-60), 60 frações irredutíveis
// 9 expressões por número (3 por nível)
// 12 equivalentes por fração (4 por nível)
// ==========================

let bancoGlobal = {
  numeros: [],
  fracoes: []
};

let sorteados = new Set(); // Valores já sorteados (resultado final)
let itensSorteados = [];  // Para histórico (expressão/fração + resultado)

function mdc(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    let temp = b;
    b = a % b;
    a = temp;
  }
  return a;
}

function adicionarExpressaoUnica(lista, usados, expr, limite) {
  if (!expr || usados.has(expr) || lista.length >= limite) return;
  usados.add(expr);
  lista.push(expr);
}

function gerarListaFracoesPedagogicas() {
  const configuracoes = [
    { nivel: 1, maxDenominador: 10, quantidade: 30 },
    { nivel: 2, maxDenominador: 14, quantidade: 30 },
    { nivel: 3, maxDenominador: 18, quantidade: 30 }
  ];
  const selecionadas = [];
  const usadas = new Set();

  configuracoes.forEach(config => {
    let quantidadeNivel = 0;

    for (let den = 2; den <= config.maxDenominador && quantidadeNivel < config.quantidade; den++) {
      for (let num = 1; num < den && quantidadeNivel < config.quantidade; num++) {
        const chave = num + '/' + den;
        if (mdc(num, den) !== 1 || usadas.has(chave)) continue;

        selecionadas.push({
          valor: chave,
          numerador: num,
          denominador: den,
          nivel: config.nivel,
          equivalentes: { nivel1: [], nivel2: [], nivel3: [] }
        });
        usadas.add(chave);
        quantidadeNivel++;
      }
    }
  });

  return selecionadas;
}

function obterFracoesDisponiveisPorNivel(nivel) {
  return bancoGlobal.fracoes.filter(fracao => fracao.nivel <= nivel);
}

function criarExpressoesComDivisaoNivel2(v) {
  const expressoes = [];

  if (v === 1) {
    expressoes.push('4 ÷ 2');
    expressoes.push('6 ÷ 3');
    return expressoes;
  }

  expressoes.push(`${(v - 1) * 2} ÷ 2 + 1`);
  expressoes.push(`${(v + 2) * 2} ÷ 2 - 2`);
  return expressoes;
}

function criarExpressoesComDivisaoNivel3(v) {
  return [
    `${v * 2} ÷ 2 + 4 - 2 - 2`,
    `${(v + 3) * 3} ÷ 3 - 1 - 1 - 1`
  ];
}

// ==========================
// GERAR NÚMEROS 1 A 60
// ==========================

function gerarNumeros() {
  bancoGlobal.numeros = [];
  for (let i = 1; i <= 60; i++) {
    bancoGlobal.numeros.push({
      valor: i,
      expressoes: { nivel1: [], nivel2: [], nivel3: [] }
    });
  }
}

// ==========================
// EXPRESSÕES NÍVEL 1: Apenas Adição e Subtração, 1 operação
// ==========================

function gerarExpressoesNivel1() {
  bancoGlobal.numeros.forEach(obj => {
    let v = obj.valor;
    let usados = new Set();

    // Adição: a + b = v (uma única operação)
    for (let a = 1; a < v; a++) {
      if (obj.expressoes.nivel1.length >= 3) break;
      let b = v - a;
      let expr = `${a} + ${b}`;
      if (!usados.has(expr)) {
        usados.add(expr);
        obj.expressoes.nivel1.push(expr);
      }
    }

    // Subtração: a - b = v (uma única operação, a > v)
    for (let a = v + 1; a <= Math.min(v + 50, 99); a++) {
      if (obj.expressoes.nivel1.length >= 3) break;
      let b = a - v;
      let expr = `${a} - ${b}`;
      if (!usados.has(expr)) {
        usados.add(expr);
        obj.expressoes.nivel1.push(expr);
      }
    }

    // Completar com soma se necessário
    while (obj.expressoes.nivel1.length < 3) {
      let a = Math.floor(Math.random() * (v - 1)) + 1;
      let b = v - a;
      if (b > 0) {
        let expr = `${a} + ${b}`;
        if (!usados.has(expr)) {
          usados.add(expr);
          obj.expressoes.nivel1.push(expr);
        }
      }
    }
  });
}

// ==========================
// EXPRESSÕES NÍVEL 2: +, -, ×, ÷ com 2 ou 3 operações
// ==========================

function gerarExpressoesNivel2() {
  bancoGlobal.numeros.forEach(obj => {
    let v = obj.valor;
    let usados = new Set();

    criarExpressoesComDivisaoNivel2(v).forEach(expr => {
      if (!usados.has(expr) && obj.expressoes.nivel2.length < 5) {
        usados.add(expr);
        obj.expressoes.nivel2.push(expr);
      }
    });

    // a + b + c = v
    for (let i = 0; i < 15; i++) {
      if (obj.expressoes.nivel2.length >= 5) break;
      let a = Math.floor(Math.random() * Math.max(1, v - 2)) + 1;
      let b = Math.floor(Math.random() * Math.max(1, v - a - 1)) + 1;
      let c = v - a - b;
      if (c > 0) {
        let expr = `${a} + ${b} + ${c}`;
        if (!usados.has(expr)) usados.add(expr), obj.expressoes.nivel2.push(expr);
      }
    }

    // a - b + c = v (2 ou 3 ops)
    for (let i = 0; i < 15; i++) {
      if (obj.expressoes.nivel2.length >= 5) break;
      let a = v + Math.floor(Math.random() * 30) + 5;
      let b = Math.floor(Math.random() * Math.min(a - v, 20)) + 1;
      let c = v - a + b;
      if (c > 0 && a - b + c === v) {
        let expr = `${a} - ${b} + ${c}`;
        if (!usados.has(expr)) usados.add(expr), obj.expressoes.nivel2.push(expr);
      }
    }

    // a × b + c = v
    for (let i = 0; i < 20; i++) {
      if (obj.expressoes.nivel2.length >= 5) break;
      let a = Math.floor(Math.random() * 8) + 2;
      let b = Math.floor(Math.random() * 10) + 1;
      let c = v - a * b;
      if (c > 0 && a * b + c === v && a * b < v) {
        let expr = `${a} × ${b} + ${c}`;
        if (!usados.has(expr)) usados.add(expr), obj.expressoes.nivel2.push(expr);
      }
    }

    // a × b - c = v
    for (let i = 0; i < 20; i++) {
      if (obj.expressoes.nivel2.length >= 5) break;
      let a = Math.floor(Math.random() * 8) + 2;
      let b = Math.floor(Math.random() * 12) + 1;
      let prod = a * b;
      if (prod > v) {
        let c = prod - v;
        let expr = `${a} × ${b} - ${c}`;
        if (!usados.has(expr)) usados.add(expr), obj.expressoes.nivel2.push(expr);
      }
    }

    // a ÷ b + c = v (divisão exata)
    for (let c = 1; c < v; c++) {
      if (obj.expressoes.nivel2.length >= 5) break;
      let quoc = v - c;
      for (let b = 2; b <= 8; b++) {
        let a = quoc * b;
        if (a <= 80 && a >= b) {
          let expr = `${a} ÷ ${b} + ${c}`;
          if (!usados.has(expr)) usados.add(expr), obj.expressoes.nivel2.push(expr);
          break;
        }
      }
    }

    // (a + b) × c = v
    for (let i = 0; i < 15; i++) {
      if (obj.expressoes.nivel2.length >= 5) break;
      let a = Math.floor(Math.random() * 8) + 1;
      let b = Math.floor(Math.random() * 8) + 1;
      let soma = a + b;
      if (v % soma === 0) {
        let c = v / soma;
        if (c >= 1 && c <= 20) {
          let expr = `(${a} + ${b}) × ${c}`;
          if (!usados.has(expr)) usados.add(expr), obj.expressoes.nivel2.push(expr);
        }
      }
    }

    // (a - b) × c = v
    for (let i = 0; i < 15; i++) {
      if (obj.expressoes.nivel2.length >= 5) break;
      let a = Math.floor(Math.random() * 15) + 5;
      let b = Math.floor(Math.random() * (a - 1)) + 1;
      let diff = a - b;
      if (diff > 0 && v % diff === 0) {
        let c = v / diff;
        if (c >= 1 && c <= 20) {
          let expr = `(${a} - ${b}) × ${c}`;
          if (!usados.has(expr)) usados.add(expr), obj.expressoes.nivel2.push(expr);
        }
      }
    }

    // a ÷ b - c = v
    for (let mult = 2; mult <= 8; mult++) {
      if (obj.expressoes.nivel2.length >= 5) break;
      let quoc = v + Math.floor(Math.random() * 10) + 1;
      let a = quoc * mult;
      let c = quoc - v;
      if (a <= 120 && c > 0) {
        let expr = `${a} ÷ ${mult} - ${c}`;
        if (!usados.has(expr)) usados.add(expr), obj.expressoes.nivel2.push(expr);
      }
    }

    while (obj.expressoes.nivel2.length < 3) {
      let a = Math.floor(Math.random() * (v - 1)) + 1;
      let b = v - a;
      let expr = `${a} + ${b}`;
      if (!usados.has(expr)) usados.add(expr), obj.expressoes.nivel2.push(expr);
    }
  });
}

// ==========================
// EXPRESSÕES NÍVEL 3: 4 operações com 3 ou 4 ops
// ==========================

function gerarExpressoesNivel3() {
  bancoGlobal.numeros.forEach(obj => {
    let v = obj.valor;
    let usados = new Set();

    criarExpressoesComDivisaoNivel3(v).forEach(expr => {
      if (!usados.has(expr) && obj.expressoes.nivel3.length < 5) {
        usados.add(expr);
        obj.expressoes.nivel3.push(expr);
      }
    });

    // (a + b) × c - d = v
    for (let i = 0; i < 20; i++) {
      if (obj.expressoes.nivel3.length >= 5) break;
      let a = Math.floor(Math.random() * 6) + 1;
      let b = Math.floor(Math.random() * 6) + 1;
      let c = Math.floor(Math.random() * 5) + 2;
      let prod = (a + b) * c;
      if (prod > v) {
        let d = prod - v;
        let expr = `(${a} + ${b}) × ${c} - ${d}`;
        if (!usados.has(expr)) usados.add(expr), obj.expressoes.nivel3.push(expr);
      }
    }

    // (a - b) × c + d = v
    for (let i = 0; i < 20; i++) {
      if (obj.expressoes.nivel3.length >= 5) break;
      let a = Math.floor(Math.random() * 12) + 5;
      let b = Math.floor(Math.random() * (a - 1)) + 1;
      let c = Math.floor(Math.random() * 5) + 2;
      let prod = (a - b) * c;
      if (prod < v) {
        let d = v - prod;
        let expr = `(${a} - ${b}) × ${c} + ${d}`;
        if (!usados.has(expr)) usados.add(expr), obj.expressoes.nivel3.push(expr);
      }
    }

    // a × b + c - d = v
    for (let i = 0; i < 20; i++) {
      if (obj.expressoes.nivel3.length >= 5) break;
      let a = Math.floor(Math.random() * 6) + 2;
      let b = Math.floor(Math.random() * 8) + 1;
      let c = Math.floor(Math.random() * 15) + 1;
      let parcial = a * b + c;
      if (parcial > v) {
        let d = parcial - v;
        let expr = `${a} × ${b} + ${c} - ${d}`;
        if (!usados.has(expr)) usados.add(expr), obj.expressoes.nivel3.push(expr);
      }
    }

    // a ÷ b + c - d = v
    for (let i = 0; i < 15; i++) {
      if (obj.expressoes.nivel3.length >= 5) break;
      let b = Math.floor(Math.random() * 4) + 2;
      let c = Math.floor(Math.random() * 20) + 5;
      let quoc = Math.floor(Math.random() * 10) + 1;
      let a = quoc * b;
      let d = (a / b) + c - v;
      if (d > 0 && a <= 60) {
        let expr = `${a} ÷ ${b} + ${c} - ${d}`;
        if (!usados.has(expr)) usados.add(expr), obj.expressoes.nivel3.push(expr);
      }
    }

    // a + b × c - d = v (3 ops)
    for (let i = 0; i < 25; i++) {
      if (obj.expressoes.nivel3.length >= 5) break;
      let b = Math.floor(Math.random() * 6) + 2;
      let c = Math.floor(Math.random() * 8) + 1;
      let a = Math.floor(Math.random() * 20) + 1;
      let d = a + b * c - v;
      if (d > 0 && d < a + b * c) {
        let expr = `${a} + ${b} × ${c} - ${d}`;
        if (!usados.has(expr)) usados.add(expr), obj.expressoes.nivel3.push(expr);
      }
    }

    // (a + b) ÷ c + d = v
    for (let i = 0; i < 20; i++) {
      if (obj.expressoes.nivel3.length >= 5) break;
      let a = Math.floor(Math.random() * 10) + 1;
      let b = Math.floor(Math.random() * 10) + 1;
      let c = Math.floor(Math.random() * 4) + 2;
      let soma = a + b;
      if (soma % c === 0) {
        let quoc = soma / c;
        let d = v - quoc;
        if (d > 0) {
          let expr = `(${a} + ${b}) ÷ ${c} + ${d}`;
          if (!usados.has(expr)) usados.add(expr), obj.expressoes.nivel3.push(expr);
        }
      }
    }

    // Fallback
    while (obj.expressoes.nivel3.length < 3) {
      let a = Math.floor(Math.random() * (v - 1)) + 1;
      let b = v - a;
      let expr = `${a} + ${b}`;
      if (!usados.has(expr)) usados.add(expr), obj.expressoes.nivel3.push(expr);
    }
  });
}

// ==========================
// FRAÇÕES IRREDUTÍVEIS (60 únicas)
// ==========================

function gerarFracoes() {
  bancoGlobal.fracoes = gerarListaFracoesPedagogicas();
}

// ==========================
// EQUIVALENTES POR FRAÇÃO (4 por nível)
// ==========================

function gerarEquivalentesFracoes() {
  bancoGlobal.fracoes.forEach(f => {
    let num = f.numerador, den = f.denominador;
    [2, 3, 4, 5].forEach(k => {
      f.equivalentes.nivel1.push(`${num * k}/${den * k}`);
    });
    [3, 4, 5, 6].forEach(k => {
      f.equivalentes.nivel2.push(`${num * k}/${den * k}`);
    });
    [4, 5, 6, 7].forEach(k => {
      f.equivalentes.nivel3.push(`${num * k}/${den * k}`);
    });
  });
}

// ==========================
// GERAR BANCO COMPLETO
// ==========================

function gerarBanco() {
  gerarNumeros();
  gerarExpressoesNivel1();
  gerarExpressoesNivel2();
  gerarExpressoesNivel3();
  gerarFracoes();
  gerarEquivalentesFracoes();
}

// ==========================
// OBTER VALORES PARA CARTELAS
// Padrão: 16 números naturais (1-60) + 8 frações irredutíveis = 24 espaços
// ==========================

function obterValoresParaUmaCartela(tipo, nivel) {
  const nums = bancoGlobal.numeros.map(n => n.valor);
  const fracs = obterFracoesDisponiveisPorNivel(nivel).map(f => f.valor);

  if (tipo === 'fracao') {
    return embaralhar([...fracs]).slice(0, 24);
  }

  if (tipo === 'mista') {
    const selecionados = [
      ...embaralhar([...nums]).slice(0, 16),
      ...embaralhar([...fracs]).slice(0, 8)
    ];
    return embaralhar(selecionados);
  }

  return embaralhar([...nums]).slice(0, 24);
}

function embaralhar(arr) {
  let a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ==========================
// SORTEIO - retorna { display, resultado }
// ==========================

function sortearItem(tipo, nivel) {
  let nivelKey = 'nivel' + nivel;

  // Misto: alterna entre equação e fração em qualquer nível
  if (tipo === 'mista') {
    const dispNum = bancoGlobal.numeros.filter(n => !sorteados.has(n.valor));
    const dispFrac = obterFracoesDisponiveisPorNivel(nivel).filter(f => !sorteados.has(f.valor));
    const escolherEquacao = Math.random() < 0.5;

    if (escolherEquacao && dispNum.length > 0) {
      let escolhido = dispNum[Math.floor(Math.random() * dispNum.length)];
      let exprs = escolhido.expressoes[nivelKey].filter(Boolean);
      if (exprs.length === 0) exprs = escolhido.expressoes.nivel1;
      let expr = exprs[Math.floor(Math.random() * exprs.length)];
      sorteados.add(escolhido.valor);
      return { display: expr, resultado: String(escolhido.valor) };
    }
    if (!escolherEquacao && dispFrac.length > 0) {
      let escolhida = dispFrac[Math.floor(Math.random() * dispFrac.length)];
      let equiv = escolhida.equivalentes[nivelKey].filter(Boolean);
      if (equiv.length === 0) equiv = escolhida.equivalentes.nivel1;
      let exibir = equiv[Math.floor(Math.random() * equiv.length)];
      sorteados.add(escolhida.valor);
      return { display: exibir, resultado: escolhida.valor };
    }
    // Se um dos lados esgotou, tenta o outro
    if (dispNum.length > 0) {
      let escolhido = dispNum[Math.floor(Math.random() * dispNum.length)];
      let exprs = escolhido.expressoes[nivelKey].filter(Boolean);
      if (exprs.length === 0) exprs = escolhido.expressoes.nivel1;
      let expr = exprs[Math.floor(Math.random() * exprs.length)];
      sorteados.add(escolhido.valor);
      return { display: expr, resultado: String(escolhido.valor) };
    }
    if (dispFrac.length > 0) {
      let escolhida = dispFrac[Math.floor(Math.random() * dispFrac.length)];
      let equiv = escolhida.equivalentes[nivelKey].filter(Boolean);
      if (equiv.length === 0) equiv = escolhida.equivalentes.nivel1;
      let exibir = equiv[Math.floor(Math.random() * equiv.length)];
      sorteados.add(escolhida.valor);
      return { display: exibir, resultado: escolhida.valor };
    }
    return null;
  }

  if (tipo === 'numero') {
    let disponiveis = bancoGlobal.numeros.filter(n => !sorteados.has(n.valor));
    if (disponiveis.length === 0) return null;

    let escolhido = disponiveis[Math.floor(Math.random() * disponiveis.length)];
    sorteados.add(escolhido.valor);
    return { display: String(escolhido.valor), resultado: String(escolhido.valor) };
  }

  if (tipo === 'equacao') {
    let disponiveis = bancoGlobal.numeros.filter(n => !sorteados.has(n.valor));
    if (disponiveis.length === 0) return null;

    let escolhido = disponiveis[Math.floor(Math.random() * disponiveis.length)];
    let exprs = escolhido.expressoes[nivelKey].filter(Boolean);
    if (exprs.length === 0) exprs = escolhido.expressoes.nivel1;

    let expr = exprs[Math.floor(Math.random() * exprs.length)];
    sorteados.add(escolhido.valor);
    return { display: expr, resultado: String(escolhido.valor) };
  }

  if (tipo === 'fracao') {
    let disponiveis = obterFracoesDisponiveisPorNivel(nivel).filter(f => !sorteados.has(f.valor));
    if (disponiveis.length === 0) return null;

    let escolhida = disponiveis[Math.floor(Math.random() * disponiveis.length)];
    let equiv = escolhida.equivalentes[nivelKey].filter(Boolean);
    if (equiv.length === 0) equiv = escolhida.equivalentes.nivel1;

    let exibir = equiv[Math.floor(Math.random() * equiv.length)];
    sorteados.add(escolhida.valor);
    return { display: exibir, resultado: escolhida.valor };
  }

  return null;
}

function reiniciarSorteios() {
  sorteados.clear();
  itensSorteados = [];
}

function adicionarAoHistorico(item) {
  itensSorteados.push(item);
}

function getHistorico() {
  return itensSorteados;
}
