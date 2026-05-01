// ==========================
// APLICAÇÃO - Integração UI + Banco
// ==========================

let intervaloContador;
let tempoRestante;
let indiceHistoricoSelecionado = -1;
let respostaVisivel = false;
let gradeVerificacaoInicializada = false;
let cartelasGeradas = [];
const CHAVE_CARTELAS_SALVAS = 'bingoMatematicoCartelasGeradas';
const CHAVE_CONTEUDOS_SELECIONADOS = 'bingoMatematicoConteudosSelecionados';
const CATALOGO_CONTEUDOS = {
  operacoes_basicas: {
    titulo: 'Operações básicas',
    descricao: 'Trabalha contas de uma operação por vez: adição, subtração, multiplicação e divisão.',
    status: 'disponivel',
    motorTipo: 'equacao'
  },
  expressoes_numericas: {
    titulo: 'Expressões numéricas',
    descricao: 'Trabalha expressões com duas ou mais operações, exigindo mais etapas de resolução.',
    status: 'disponivel',
    motorTipo: 'equacao'
  },
  fracoes_equivalentes: {
    titulo: 'Frações equivalentes',
    descricao: 'Apresenta frações para simplificar e marcar a forma irredutível correspondente.',
    status: 'disponivel',
    motorTipo: 'fracao'
  },
  numeros_naturais: {
    titulo: 'Números naturais',
    descricao: 'Bingo direto para reconhecimento de números e localização na cartela.',
    status: 'disponivel',
    motorTipo: 'numero'
  },
  multiplos_divisores: {
    titulo: 'Múltiplos e divisores',
    descricao: 'Conteúdo com muito potencial para bingo, usando seleção de múltiplos, divisores e divisibilidade.',
    status: 'planejado',
    motorTipo: 'equacao'
  },
  numeros_decimais: {
    titulo: 'Números decimais',
    descricao: 'Pode ampliar o bingo para leitura, comparação e operações com decimais.',
    status: 'planejado',
    motorTipo: 'equacao'
  },
  porcentagem: {
    titulo: 'Porcentagem',
    descricao: 'Permite relacionar porcentagem, fração e decimal em situações do cotidiano.',
    status: 'planejado',
    motorTipo: 'equacao'
  },
  geometria: {
    titulo: 'Geometria e medidas',
    descricao: 'Pode evoluir para bingo de área, perímetro, identificação de figuras e grandezas.',
    status: 'planejado',
    motorTipo: 'equacao'
  }
};
let conteudosSelecionados = ['operacoes_basicas'];

function getTipo() {
  return document.getElementById('tipo').value;
}

function getNivel() {
  return parseInt(document.getElementById('nivel').value, 10);
}

function getTempo() {
  return parseInt(document.getElementById('tempo').value, 10) || 30;
}

function getQuantidade() {
  return parseInt(document.getElementById('quantidade').value, 10) || 30;
}

function getConteudosDisponiveis() {
  return Object.entries(CATALOGO_CONTEUDOS)
    .filter(([, conteudo]) => conteudo.status === 'disponivel')
    .map(([chave]) => chave);
}

function getConteudosSelecionados() {
  return conteudosSelecionados.filter(chave => CATALOGO_CONTEUDOS[chave]);
}

function getConteudosSelecionadosDisponiveis() {
  return getConteudosSelecionados().filter(chave => CATALOGO_CONTEUDOS[chave].status === 'disponivel');
}

function salvarConteudosSelecionados() {
  localStorage.setItem(CHAVE_CONTEUDOS_SELECIONADOS, JSON.stringify(getConteudosSelecionados()));
}

function carregarConteudosSelecionados() {
  try {
    const salvo = localStorage.getItem(CHAVE_CONTEUDOS_SELECIONADOS);
    if (!salvo) return;

    const dados = JSON.parse(salvo);
    if (Array.isArray(dados) && dados.length > 0) {
      conteudosSelecionados = dados.filter(chave => CATALOGO_CONTEUDOS[chave]);
    }
  } catch (erro) {
    conteudosSelecionados = ['operacoes_basicas'];
  }
}

function normalizarSelecaoConteudos() {
  const disponiveis = getConteudosSelecionadosDisponiveis();
  if (disponiveis.length === 0) {
    conteudosSelecionados = ['operacoes_basicas'];
  }
}

function getDescricaoComplexidadePorConteudo(chave) {
  const descricoes = {
    operacoes_basicas: {
      1: 'Operações de uma etapa com números menores e leitura mais direta.',
      2: 'Operações de uma etapa com valores maiores e mais variedade entre soma, subtração, multiplicação e divisão.',
      3: 'Operações de uma etapa com contas mais exigentes, mas sem virar expressão numérica.'
    },
    expressoes_numericas: {
      1: 'Expressões curtas com duas etapas de resolução.',
      2: 'Expressões com duas ou três operações e combinações mais variadas.',
      3: 'Expressões mais elaboradas, com mais etapas e maior atenção à ordem de resolução.'
    },
    fracoes_equivalentes: {
      1: 'Frações equivalentes com denominadores menores e simplificação mais visível.',
      2: 'Frações equivalentes com números um pouco maiores e menos imediatos.',
      3: 'Frações equivalentes com simplificações menos óbvias e maior atenção aos fatores comuns.'
    },
    numeros_naturais: {
      1: 'Reconhecimento de números mais simples e rápidos de localizar na cartela.',
      2: 'Reconhecimento com maior variedade e menos previsibilidade no sorteio.',
      3: 'Reconhecimento com maior ritmo de jogo e atenção redobrada da turma.'
    }
  };

  return descricoes[chave] || {
    1: 'Versão básica do conteúdo.',
    2: 'Versão intermediária do conteúdo.',
    3: 'Versão avançada do conteúdo.'
  };
}

function atualizarPainelComplexidade() {
  const nivel = getNivel();
  const selecionados = getConteudosSelecionadosDisponiveis();
  const descricaoEl = document.getElementById('descricaoNivel');
  if (!descricaoEl) return;

  const descricoes = selecionados.map(chave => {
    const item = getDescricaoComplexidadePorConteudo(chave);
    return CATALOGO_CONTEUDOS[chave].titulo + ': ' + item[nivel];
  });

  descricaoEl.textContent = descricoes.join(' ');
}

function sincronizarTipoComSelecao() {
  const tipos = [...new Set(getConteudosSelecionadosDisponiveis().map(chave => CATALOGO_CONTEUDOS[chave].motorTipo))];
  let tipo = 'equacao';

  if (tipos.length === 1) {
    tipo = tipos[0];
  } else if (tipos.includes('fracao') && (tipos.includes('equacao') || tipos.includes('numero'))) {
    tipo = 'mista';
  } else if (tipos.includes('numero') && !tipos.includes('equacao')) {
    tipo = 'numero';
  } else if (tipos.includes('equacao')) {
    tipo = 'equacao';
  }

  document.getElementById('tipo').value = tipo;
}

function renderizarListaConteudos() {
  const lista = document.getElementById('listaConteudos');
  if (!lista) return;

  lista.innerHTML = '';

  Object.entries(CATALOGO_CONTEUDOS).forEach(([chave, conteudo]) => {
    const item = document.createElement('label');
    item.className = 'item-conteudo';
    if (conteudo.status !== 'disponivel') {
      item.classList.add('indisponivel');
    }

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = conteudosSelecionados.includes(chave);
    checkbox.disabled = conteudo.status !== 'disponivel';
    checkbox.addEventListener('change', () => {
      if (checkbox.checked) {
        if (!conteudosSelecionados.includes(chave)) {
          conteudosSelecionados.push(chave);
        }
      } else {
        conteudosSelecionados = conteudosSelecionados.filter(itemKey => itemKey !== chave);
      }

      normalizarSelecaoConteudos();
      salvarConteudosSelecionados();
      renderizarListaConteudos();
      atualizarConfiguracaoPedagogica();
    });

    const corpo = document.createElement('div');
    corpo.className = 'item-conteudo-corpo';

    const topo = document.createElement('div');
    topo.className = 'item-conteudo-topo';

    const titulo = document.createElement('span');
    titulo.className = 'item-conteudo-titulo';
    titulo.textContent = conteudo.titulo;

    const status = document.createElement('span');
    status.className = 'status-conteudo' + (conteudo.status !== 'disponivel' ? ' planejado' : '');
    status.textContent = conteudo.status === 'disponivel' ? 'Disponível agora' : 'Em planejamento';

    const descricao = document.createElement('div');
    descricao.className = 'item-conteudo-descricao';
    descricao.textContent = conteudo.descricao;

    topo.appendChild(titulo);
    topo.appendChild(status);
    corpo.appendChild(topo);
    corpo.appendChild(descricao);
    item.appendChild(checkbox);
    item.appendChild(corpo);
    lista.appendChild(item);
  });
}

function atualizarResumoConteudo() {
  const selecionados = getConteudosSelecionados();
  const disponiveis = getConteudosSelecionadosDisponiveis();
  const titulo = document.getElementById('resumoConteudoTitulo');
  const status = document.getElementById('statusConteudo');
  const descricao = document.getElementById('resumoConteudoDescricao');
  const meta = document.getElementById('resumoConteudoMeta');

  titulo.textContent = 'Conteúdos selecionados';
  status.textContent = disponiveis.length + ' disponível' + (disponiveis.length === 1 ? '' : 'is');
  status.classList.remove('planejado');

  descricao.textContent = 'Os sorteios serão montados com base nos assuntos marcados abaixo.';

  meta.innerHTML = '';

  const tags = document.createElement('div');
  tags.className = 'lista-selecionados';

  selecionados.forEach(chave => {
    const tag = document.createElement('span');
    tag.className = 'tag-conteudo';
    tag.textContent = CATALOGO_CONTEUDOS[chave].titulo;
    tags.appendChild(tag);
  });

  meta.appendChild(tags);
}

function atualizarDisponibilidadeConteudo() {
  const indisponivel = getConteudosSelecionadosDisponiveis().length === 0;
  const botoes = document.querySelectorAll('#telaConfig .buttons button');

  botoes.forEach(botao => {
    botao.disabled = indisponivel;
    botao.title = indisponivel
      ? 'Este conteúdo está listado para expansão futura e ainda não foi implementado no bingo.'
      : '';
  });
}

function atualizarConfiguracaoPedagogica() {
  sincronizarTipoComSelecao();
  atualizarResumoConteudo();
  atualizarPainelComplexidade();
  atualizarDisponibilidadeConteudo();
  atualizarTextoResolva();
}

function inicializarSeletorPedagogico() {
  carregarConteudosSelecionados();
  normalizarSelecaoConteudos();
  renderizarListaConteudos();
  atualizarConfiguracaoPedagogica();

  document.getElementById('btnAbrirConteudos').addEventListener('click', () => {
    document.getElementById('painelConteudos').classList.toggle('hidden');
  });

  document.getElementById('btnMarcarDisponiveis').addEventListener('click', () => {
    conteudosSelecionados = getConteudosDisponiveis();
    salvarConteudosSelecionados();
    renderizarListaConteudos();
    atualizarConfiguracaoPedagogica();
  });

  document.getElementById('btnLimparConteudos').addEventListener('click', () => {
    conteudosSelecionados = ['operacoes_basicas'];
    salvarConteudosSelecionados();
    renderizarListaConteudos();
    atualizarConfiguracaoPedagogica();
  });

  document.getElementById('nivel').addEventListener('change', () => {
    atualizarPainelComplexidade();
  });
}

function garantirBancoGerado() {
  if (!bancoGlobal.numeros.length || !bancoGlobal.fracoes.length) {
    gerarBanco();
  }
}

function criarItemListaBanco(titulo, linhas) {
  const item = document.createElement('div');
  item.className = 'item-banco';

  const tituloEl = document.createElement('strong');
  tituloEl.textContent = titulo;
  item.appendChild(tituloEl);

  const linhasEl = document.createElement('div');
  linhasEl.className = 'item-banco-linhas';

  linhas.forEach(linha => {
    const texto = document.createElement('span');
    texto.textContent = linha;
    linhasEl.appendChild(texto);
  });

  item.appendChild(linhasEl);
  return item;
}

function atualizarBancoDadosVisualizacao() {
  gerarBanco();

  const resumo = document.getElementById('resumoBancoDados');
  const listaFracoes = document.getElementById('listaFracoesBanco');
  const listaEquacoes = document.getElementById('listaEquacoesBanco');

  resumo.textContent =
    bancoGlobal.numeros.length + ' resultados numéricos e ' +
    bancoGlobal.fracoes.length + ' frações carregadas no banco atual.';

  listaFracoes.innerHTML = '';
  bancoGlobal.fracoes.forEach((fracao, indice) => {
    listaFracoes.appendChild(
      criarItemListaBanco(
        (indice + 1) + '. ' + fracao.valor,
        [
          'Faixa sugerida: Nível ' + fracao.nivel,
          'Nível 1: ' + fracao.equivalentes.nivel1.join(', '),
          'Nível 2: ' + fracao.equivalentes.nivel2.join(', '),
          'Nível 3: ' + fracao.equivalentes.nivel3.join(', ')
        ]
      )
    );
  });

  listaEquacoes.innerHTML = '';
  bancoGlobal.numeros.forEach(numero => {
    listaEquacoes.appendChild(
      criarItemListaBanco(
        'Resultado ' + numero.valor,
        [
          'Nível 1: ' + numero.expressoes.nivel1.join(', '),
          'Nível 2: ' + numero.expressoes.nivel2.join(', '),
          'Nível 3: ' + numero.expressoes.nivel3.join(', ')
        ]
      )
    );
  });
}

function alternarBancoDados() {
  garantirBancoGerado();

  const painel = document.getElementById('painelBancoDados');
  const vaiAbrir = painel.classList.contains('hidden');

  if (vaiAbrir) {
    atualizarBancoDadosVisualizacao();
  }

  painel.classList.toggle('hidden');
}

function atualizarTextoResolva() {
  const tipo = getTipo();
  const el = document.getElementById('resolvaTexto');
  if (tipo === 'numero') {
    el.textContent = 'Marque o número sorteado na cartela:';
  } else if (tipo === 'fracao') {
    el.textContent = 'Simplifique a fração e marque o resultado na cartela:';
  } else if (tipo === 'mista') {
    el.textContent = 'Resolva a expressão ou simplifique a fração e marque o resultado na cartela:';
  } else {
    el.textContent = 'Resolva a expressão e marque o resultado na cartela:';
  }
}

function atualizarPainelRevisao() {
  const historico = getHistorico();
  const painel = document.getElementById('painelRevisao');
  const rodadaEl = document.getElementById('rodadaAtual');
  const conteudoEl = document.getElementById('conteudoRevisao');
  const respostaEl = document.getElementById('respostaRevisao');
  const btnAnterior = document.getElementById('btnAnterior');
  const btnProximo = document.getElementById('btnProximo');
  const btnMostrarResposta = document.getElementById('btnMostrarResposta');

  if (historico.length === 0 || indiceHistoricoSelecionado < 0) {
    painel.classList.add('hidden');
    return;
  }

  const item = historico[indiceHistoricoSelecionado];
  painel.classList.remove('hidden');
  rodadaEl.textContent = 'Rodada ' + item.rodada;
  conteudoEl.textContent = item.display;
  respostaEl.textContent = 'Resposta: ' + item.resultado;
  respostaEl.classList.toggle('hidden', !respostaVisivel);
  btnMostrarResposta.textContent = respostaVisivel ? 'Ocultar resposta' : 'Mostrar resposta';
  btnAnterior.disabled = indiceHistoricoSelecionado === 0;
  btnProximo.disabled = indiceHistoricoSelecionado === historico.length - 1;

  document.querySelectorAll('#historico .bolinha').forEach((el, index) => {
    el.classList.toggle('ativa', index === indiceHistoricoSelecionado);
  });
}

function selecionarRodada(indice) {
  const historico = getHistorico();
  if (indice < 0 || indice >= historico.length) return;

  indiceHistoricoSelecionado = indice;
  respostaVisivel = false;
  atualizarPainelRevisao();
}

function navegarHistorico(direcao) {
  selecionarRodada(indiceHistoricoSelecionado + direcao);
}

function alternarResposta() {
  if (indiceHistoricoSelecionado < 0) return;
  respostaVisivel = !respostaVisivel;
  atualizarPainelRevisao();
}

function obterEstadoCartelasSalvas() {
  return {
    modo: getTipo(),
    nivel: getNivel(),
    quantidade: cartelasGeradas.length,
    geradoEm: new Date().toISOString(),
    cartelas: cartelasGeradas
  };
}

function salvarCartelasGeradas() {
  localStorage.setItem(CHAVE_CARTELAS_SALVAS, JSON.stringify(obterEstadoCartelasSalvas()));
}

function carregarCartelasSalvas() {
  try {
    const salvo = localStorage.getItem(CHAVE_CARTELAS_SALVAS);
    if (!salvo) return;

    const dados = JSON.parse(salvo);
    if (dados && Array.isArray(dados.cartelas)) {
      cartelasGeradas = dados.cartelas;
    }
  } catch (erro) {
    cartelasGeradas = [];
  }
}

function atualizarSeletorCartelas() {
  const seletor = document.getElementById('seletorCartela');
  if (!seletor) return;

  seletor.innerHTML = '<option value="">Preencher manualmente</option>';

  cartelasGeradas.forEach(cartela => {
    const option = document.createElement('option');
    option.value = String(cartela.numero);
    option.textContent = 'Cartela N° ' + cartela.numero;
    seletor.appendChild(option);
  });
}

function normalizarValorCartela(valor) {
  const texto = String(valor).trim();

  if (!texto) return '';

  if (texto.includes('/')) {
    const partes = texto.split('/').map(parte => parte.trim());
    if (partes.length === 2 && partes[0] && partes[1]) {
      return partes[0] + '/' + partes[1];
    }
  }

  if (/^\d+$/.test(texto)) {
    return String(parseInt(texto, 10));
  }

  return texto.replace(/\s+/g, ' ');
}

function criarGradeVerificacao() {
  if (gradeVerificacaoInicializada) return;

  const grade = document.getElementById('gradeVerificacao');
  grade.innerHTML = '';

  for (let linha = 0; linha < 5; linha++) {
    for (let coluna = 0; coluna < 5; coluna++) {
      const casa = document.createElement('div');
      casa.className = 'casa-verificacao';

      if (linha === 2 && coluna === 2) {
        casa.classList.add('centro');
        casa.textContent = 'π';
      } else {
        const input = document.createElement('input');
        input.type = 'text';
        input.placeholder = '';
        input.addEventListener('click', evento => evento.stopPropagation());
        input.addEventListener('input', () => {
          casa.classList.remove('correta', 'incorreta');
          atualizarResumoVerificacao('');
        });

        casa.appendChild(input);
        casa.addEventListener('click', () => {
          casa.classList.toggle('marcada');
          casa.classList.remove('correta', 'incorreta');
          atualizarResumoVerificacao('');
        });
      }

      grade.appendChild(casa);
    }
  }

  document.getElementById('seletorCartela').addEventListener('change', evento => {
    carregarCartelaNoVerificador(evento.target.value);
  });

  gradeVerificacaoInicializada = true;
}

function atualizarResumoVerificacao(texto) {
  document.getElementById('resultadoVerificacao').textContent = texto;
}

function alternarVerificador() {
  criarGradeVerificacao();
  atualizarSeletorCartelas();
  const painel = document.getElementById('verificadorCartela');
  painel.classList.toggle('hidden');
}

function limparVerificador() {
  criarGradeVerificacao();
  document.querySelectorAll('#gradeVerificacao .casa-verificacao').forEach(casa => {
    casa.classList.remove('marcada', 'correta', 'incorreta');
    const input = casa.querySelector('input');
    if (input) input.value = '';
  });
  document.getElementById('seletorCartela').value = '';
  atualizarResumoVerificacao('');
}

function carregarCartelaNoVerificador(numeroCartela) {
  if (!numeroCartela) {
    limparVerificador();
    return;
  }

  const cartela = cartelasGeradas.find(item => String(item.numero) === String(numeroCartela));
  if (!cartela) return;

  const casas = [...document.querySelectorAll('#gradeVerificacao .casa-verificacao')];
  let indiceValor = 0;

  casas.forEach(casa => {
    casa.classList.remove('marcada', 'correta', 'incorreta');

    if (casa.classList.contains('centro')) return;

    const input = casa.querySelector('input');
    if (input) {
      input.value = String(cartela.valores[indiceValor] ?? '');
    }
    indiceValor++;
  });

  atualizarResumoVerificacao('Cartela N° ' + cartela.numero + ' carregada para conferência.');
}

function verificarCartela() {
  const resultadosSorteados = new Set(getHistorico().map(item => normalizarValorCartela(item.resultado)));
  const casas = [...document.querySelectorAll('#gradeVerificacao .casa-verificacao')];

  let marcadas = 0;
  let corretas = 0;
  let incorretas = 0;

  casas.forEach(casa => {
    casa.classList.remove('correta', 'incorreta');

    if (casa.classList.contains('centro') || !casa.classList.contains('marcada')) {
      return;
    }

    const input = casa.querySelector('input');
    const valor = normalizarValorCartela(input ? input.value : '');
    marcadas++;

    if (valor && resultadosSorteados.has(valor)) {
      casa.classList.add('correta');
      corretas++;
    } else {
      casa.classList.add('incorreta');
      incorretas++;
    }
  });

  if (marcadas === 0) {
    atualizarResumoVerificacao('Marque as casas preenchidas pelo aluno para conferir a cartela.');
    return;
  }

  atualizarResumoVerificacao(
    'Marcadas: ' + marcadas +
    ' | Corretas: ' + corretas +
    ' | Incorretas: ' + incorretas
  );
}

function contarOperacoesExpressao(expressao) {
  const correspondencias = String(expressao).match(/[+\-×÷]/g);
  return correspondencias ? correspondencias.length : 0;
}

function escolherAleatorio(lista) {
  if (!lista || lista.length === 0) return null;
  return lista[Math.floor(Math.random() * lista.length)];
}

function escolherNumeroDisponivel() {
  const disponiveis = bancoGlobal.numeros.filter(n => !sorteados.has(n.valor));
  if (disponiveis.length === 0) return null;
  return escolherAleatorio(disponiveis);
}

function criarExpressaoOperacaoBasica(valor, nivel) {
  const candidatas = [];
  const limiteSomaSub = nivel === 1 ? 12 : nivel === 2 ? 30 : 60;
  const limiteDivisor = nivel === 1 ? 5 : nivel === 2 ? 8 : 12;

  for (let a = 1; a < valor; a++) {
    const b = valor - a;
    if (a <= limiteSomaSub && b <= limiteSomaSub) {
      candidatas.push(`${a} + ${b}`);
    }
  }

  for (let b = 1; b <= limiteSomaSub; b++) {
    const a = valor + b;
    if (a <= 99) {
      candidatas.push(`${a} - ${b}`);
    }
  }

  for (let divisor = 2; divisor <= Math.min(valor, limiteDivisor); divisor++) {
    if (valor % divisor === 0) {
      candidatas.push(`${divisor} × ${valor / divisor}`);
    }
  }

  for (let divisor = 2; divisor <= limiteDivisor; divisor++) {
    const dividendo = valor * divisor;
    if (dividendo <= 144) {
      candidatas.push(`${dividendo} ÷ ${divisor}`);
    }
  }

  return escolherAleatorio(embaralhar(candidatas)) || String(valor);
}

function criarExpressaoNumerica(valor, nivel) {
  const numero = bancoGlobal.numeros.find(item => item.valor === valor);
  if (!numero) return String(valor);

  if (nivel === 1) {
    const candidatas = [];

    for (let a = 1; a <= Math.min(12, valor - 2); a++) {
      for (let b = 1; b <= Math.min(12, valor - a - 1); b++) {
        const c = valor - a - b;
        if (c > 0 && c <= 12) {
          candidatas.push(`${a} + ${b} + ${c}`);
        }
      }
    }

    for (let mult = 2; mult <= 6; mult++) {
      const produto = mult * (Math.floor(valor / mult) || 1);
      const resto = valor - produto;
      if (produto > 0 && resto > 0) {
        candidatas.push(`${produto / mult} × ${mult} + ${resto}`);
      }
    }

    return escolherAleatorio(embaralhar(candidatas)) || criarExpressaoOperacaoBasica(valor, nivel);
  }

  const nivelKey = 'nivel' + nivel;
  const candidatas = (numero.expressoes[nivelKey] || []).filter(expr => contarOperacoesExpressao(expr) >= 2);

  if (candidatas.length > 0) {
    return escolherAleatorio(candidatas);
  }

  return escolherAleatorio(numero.expressoes[nivelKey] || numero.expressoes.nivel1) || criarExpressaoOperacaoBasica(valor, nivel);
}

function sortearConteudoNumerico(tipoConteudo, nivel) {
  const numero = escolherNumeroDisponivel();
  if (!numero) return null;

  let display = String(numero.valor);

  if (tipoConteudo === 'operacoes_basicas') {
    display = criarExpressaoOperacaoBasica(numero.valor, nivel);
  } else if (tipoConteudo === 'expressoes_numericas') {
    display = criarExpressaoNumerica(numero.valor, nivel);
  } else if (tipoConteudo === 'numeros_naturais') {
    display = String(numero.valor);
  } else {
    display = criarExpressaoNumerica(numero.valor, nivel);
  }

  sorteados.add(numero.valor);
  return { display, resultado: String(numero.valor) };
}

function sortearConteudoSelecionado(conteudoKey, nivel) {
  if (conteudoKey === 'fracoes_equivalentes') {
    return sortearItem('fracao', nivel);
  }

  if (conteudoKey === 'numeros_naturais' || conteudoKey === 'operacoes_basicas' || conteudoKey === 'expressoes_numericas') {
    return sortearConteudoNumerico(conteudoKey, nivel);
  }

  const conteudo = CATALOGO_CONTEUDOS[conteudoKey];
  if (!conteudo) return null;

  return sortearItem(conteudo.motorTipo, nivel);
}

function getTiposSelecionadosParaMotor() {
  return [...new Set(getConteudosSelecionadosDisponiveis().map(chave => CATALOGO_CONTEUDOS[chave].motorTipo))];
}

function obterValoresParaUmaCartelaPorConteudos(nivel) {
  const tipos = getTiposSelecionadosParaMotor();
  const incluiFracoes = tipos.includes('fracao');
  const incluiNumericos = tipos.includes('numero') || tipos.includes('equacao');

  if (incluiFracoes && incluiNumericos) {
    const numeros = embaralhar([...bancoGlobal.numeros.map(n => n.valor)]).slice(0, 16);
    const fracoes = embaralhar(obterFracoesDisponiveisPorNivel(nivel).map(f => f.valor)).slice(0, 8);
    return embaralhar([...numeros, ...fracoes]);
  }

  if (incluiFracoes) {
    return obterValoresParaUmaCartela('fracao', nivel);
  }

  if (tipos.includes('numero') && !tipos.includes('equacao')) {
    return obterValoresParaUmaCartela('numero', nivel);
  }

  return obterValoresParaUmaCartela('equacao', nivel);
}

function sortearItemPorConteudos(nivel) {
  const conteudos = embaralhar(getConteudosSelecionadosDisponiveis());

  for (const conteudo of conteudos) {
    const item = sortearConteudoSelecionado(conteudo, nivel);
    if (item) return item;
  }

  return null;
}

// ==========================
// GERAR CARTELAS PDF
// ==========================

function gerarCartelas() {
  normalizarSelecaoConteudos();
  gerarBanco();
  const quantidade = getQuantidade();
  cartelasGeradas = [];

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF('p', 'mm', 'a4');

  const cartelasPorPagina = 4;
  const larguraCartela = 88;
  const alturaCartela = 90;
  const margemX = 12;
  const margemY = 18;
  const espX = 10;
  const espY = 12;

  const azulEscuro = [26, 55, 112];
  const laranja = [230, 140, 30];

  for (let i = 0; i < quantidade; i++) {
    if (i > 0 && i % cartelasPorPagina === 0) doc.addPage();

    const pos = i % cartelasPorPagina;
    const col = pos % 2;
    const lin = Math.floor(pos / 2);

    const xBase = margemX + col * (larguraCartela + espX);
    const yBase = margemY + lin * (alturaCartela + espY);

    const numeroCartela = i + 1;
    const valoresCartela = obterValoresParaUmaCartelaPorConteudos(getNivel());

    cartelasGeradas.push({
      numero: numeroCartela,
      valores: valoresCartela
    });

    desenharCartela(doc, xBase, yBase, larguraCartela, alturaCartela, azulEscuro, laranja, valoresCartela, numeroCartela);
  }

  salvarCartelasGeradas();
  atualizarSeletorCartelas();
  doc.save('cartelas_bingo_matematico.pdf');
}

function desenharCartela(doc, xBase, yBase, largura, altura, azulEscuro, laranja, valoresCartela, numeroCartela) {
  let idx = 0;

  const larguraCelula = largura / 5;
  const alturaHeader = 10;
  const alturaGrade = altura - alturaHeader;

  doc.setFillColor(...azulEscuro);
  doc.rect(xBase, yBase, largura, alturaHeader, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.setFont(undefined, 'bold');
  doc.text('Bingo Matemático - N° ' + numeroCartela, xBase + largura / 2, yBase + 7, { align: 'center' });
  doc.setFont(undefined, 'normal');

  const yGrade = yBase + alturaHeader;
  const alturaCelula = alturaGrade / 5;

  for (let l = 0; l < 5; l++) {
    for (let c = 0; c < 5; c++) {
      const x = xBase + c * larguraCelula;
      const y = yGrade + l * alturaCelula;

      doc.setDrawColor(...azulEscuro);
      doc.setLineWidth(0.25);
      doc.rect(x + 0.2, y + 0.2, larguraCelula - 0.4, alturaCelula - 0.4, 'S');

      if (l === 2 && c === 2) {
        desenharSimboloPi(doc, x, y, larguraCelula, alturaCelula, laranja);
      } else {
        const val = String(valoresCartela[idx]);
        doc.setFontSize(val.length > 4 ? 8 : 10);
        doc.setTextColor(...azulEscuro);
        doc.text(val, x + larguraCelula / 2, y + alturaCelula / 2 + 1.5, { align: 'center' });
        idx++;
      }
    }
  }
}

function desenharSimboloPi(doc, x, y, larguraCelula, alturaCelula, cor) {
  const topoY = y + alturaCelula * 0.3;
  const barraEsqX = x + larguraCelula * 0.18;
  const barraDirX = x + larguraCelula * 0.8;

  const hasteEsqX = x + larguraCelula * 0.34;
  const hasteEsqBaseY = y + alturaCelula * 0.72;

  const hasteDirX = x + larguraCelula * 0.66;
  const hasteDirBaseY = y + alturaCelula * 0.76;

  doc.setDrawColor(...cor);
  doc.setLineWidth(1.1);

  doc.line(barraEsqX, topoY, barraDirX, topoY);

  doc.line(hasteEsqX, topoY, hasteEsqX - larguraCelula * 0.02, hasteEsqBaseY);
  doc.line(hasteDirX, topoY, hasteDirX - larguraCelula * 0.02, hasteDirBaseY);

  doc.setLineWidth(0.8);
  doc.line(barraEsqX, topoY, barraEsqX + larguraCelula * 0.05, topoY - alturaCelula * 0.05);
  doc.line(barraDirX - larguraCelula * 0.05, topoY, barraDirX, topoY - alturaCelula * 0.05);

  doc.lines(
    [
      [
        -larguraCelula * 0.08, alturaCelula * 0.04,
        -larguraCelula * 0.12, alturaCelula * 0.18,
        -larguraCelula * 0.06, alturaCelula * 0.3
      ]
    ],
    hasteEsqX,
    hasteEsqBaseY,
    [1, 1],
    'S',
    false
  );

  doc.lines(
    [
      [
        larguraCelula * 0.03, alturaCelula * 0.06,
        -larguraCelula * 0.01, alturaCelula * 0.18,
        -larguraCelula * 0.04, alturaCelula * 0.24
      ]
    ],
    hasteDirX - larguraCelula * 0.02,
    hasteDirBaseY,
    [1, 1],
    'S',
    false
  );
}

// ==========================
// INICIAR BINGO
// ==========================

function iniciarBingo() {
  normalizarSelecaoConteudos();
  carregarCartelasSalvas();
  gerarBanco();
  reiniciarSorteios();
  atualizarTextoResolva();
  criarGradeVerificacao();
  atualizarSeletorCartelas();

  document.getElementById('telaConfig').classList.add('hidden');
  document.getElementById('telaBingo').classList.remove('hidden');
  document.getElementById('historico').innerHTML = '';
  document.getElementById('numeroSorteado').textContent = '?';
  document.getElementById('contador').textContent = '';
  document.getElementById('btnSortear').disabled = false;
  document.getElementById('painelRevisao').classList.add('hidden');
  document.getElementById('verificadorCartela').classList.add('hidden');

  tempoRestante = 0;
  indiceHistoricoSelecionado = -1;
  respostaVisivel = false;
  limparVerificador();
  if (intervaloContador) clearInterval(intervaloContador);
}

// ==========================
// SORTEAR
// ==========================

function sortear() {
  const nivel = getNivel();
  const tempo = getTempo();

  const item = sortearItemPorConteudos(nivel);

  if (!item) {
    document.getElementById('numeroSorteado').textContent = 'Fim!';
    document.getElementById('btnSortear').disabled = true;
    return;
  }

  document.getElementById('numeroSorteado').textContent = item.display;
  adicionarAoHistorico({
    ...item,
    rodada: getHistorico().length + 1
  });

  const rodada = getHistorico()[getHistorico().length - 1];
  const bolinha = document.createElement('div');
  bolinha.className = 'bolinha';
  bolinha.innerHTML = '<span class="rotulo-rodada">Rodada ' + rodada.rodada + '</span>';
  bolinha.onclick = () => selecionarRodada(rodada.rodada - 1);
  document.getElementById('historico').appendChild(bolinha);

  selecionarRodada(rodada.rodada - 1);

  iniciarContador(tempo);
}

// ==========================
// CONTADOR DE TEMPO
// ==========================

function iniciarContador(segundos) {
  document.getElementById('btnSortear').disabled = true;

  if (intervaloContador) clearInterval(intervaloContador);
  tempoRestante = segundos;

  const elContador = document.getElementById('contador');

  intervaloContador = setInterval(() => {
    elContador.textContent = 'Tempo restante: ' + tempoRestante + 's';
    tempoRestante--;

    if (tempoRestante < 0) {
      clearInterval(intervaloContador);
      intervaloContador = null;
      document.getElementById('btnSortear').disabled = false;
      elContador.textContent = '';
    }
  }, 1000);
}

// ==========================
// VOLTAR
// ==========================

function voltar() {
  if (intervaloContador) {
    clearInterval(intervaloContador);
    intervaloContador = null;
  }

  document.getElementById('telaBingo').classList.add('hidden');
  document.getElementById('telaConfig').classList.remove('hidden');
}

carregarCartelasSalvas();
inicializarSeletorPedagogico();
