const abaNomes = {
  tabOne: 'Primeira Aba',
  tabTwo: 'Segunda Aba',
  tabThree: 'Terceira Aba',
  tabFour: 'Quarta Aba',
  tabFive: 'Quinta Aba',
  tabSix: 'Sexta Aba',
};

function obterNomeAba(abaId) {
  return abaNomes[abaId] || abaId;
}

function notifyToast(message) {
  if (typeof window.__blocoShowToast === 'function') {
    window.__blocoShowToast(message);
  }
}

function coletarCamposDaAba($aba) {
  const campos = [];
  $aba.find('.line').each(function () {
    const label = $(this).find('label').text().trim();
    let input = $(this).find('input');
    if (input.length === 0) {
      input = $(this).find('textarea');
    }
    if (input.length > 0) {
      campos.push({
        campo: label,
        valor: String(input.val() || ''),
      });
    }
  });
  return campos;
}

function coletarTodosOsValores() {
  const todosOsDados = {};

  $('.tab-pane').each(function () {
    const abaId = $(this).attr('id');
    if (abaId === 'tabOne') {
      return true;
    }

    todosOsDados[abaId] = coletarCamposDaAba($(this));
  });

  return todosOsDados;
}

function coletarValoresAbaAtiva() {
  const abaAtiva = $('.tab-pane.active');
  const abaId = abaAtiva.attr('id');

  if (!abaId || abaId === 'tabOne') {
    return {};
  }

  return {
    [abaId]: coletarCamposDaAba(abaAtiva),
  };
}

function dispararDownloadTxt(conteudoTxt, nomeArquivo) {
  const elemento = document.createElement('a');
  elemento.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(conteudoTxt));
  elemento.setAttribute('download', nomeArquivo);
  elemento.style.display = 'none';
  document.body.appendChild(elemento);
  elemento.click();
  document.body.removeChild(elemento);
  notifyToast(`Arquivo "${nomeArquivo}" exportado!`);
}

function exportarDadosParaTxt() {
  const dados = coletarTodosOsValores();
  let conteudoTxt = 'DADOS COLETADOS (DEMONSTRAÇÃO):\n\n';

  Object.keys(dados).forEach((aba) => {
    const nomeAba = obterNomeAba(aba);
    conteudoTxt += `=== ${nomeAba} ===\n`;
    dados[aba].forEach((item) => {
      conteudoTxt += `${item.campo}: ${item.valor}\n`;
    });
    conteudoTxt += '\n';
  });

  dispararDownloadTxt(conteudoTxt, 'dados_coletados.txt');
}

function exportarAbaAtivaParaTxt() {
  const dados = coletarValoresAbaAtiva();
  if (Object.keys(dados).length === 0) {
    notifyToast('Selecione uma aba de atendimento (2 a 6) para exportar.');
    return;
  }

  let conteudoTxt = 'DADOS DA ABA ATUAL (DEMONSTRAÇÃO):\n\n';
  Object.keys(dados).forEach((aba) => {
    const nomeAba = obterNomeAba(aba);
    conteudoTxt += `=== ${nomeAba} ===\n`;
    dados[aba].forEach((item) => {
      conteudoTxt += `${item.campo}: ${item.valor}\n`;
    });
  });

  const abaId = $('.tab-pane.active').attr('id') || 'aba';
  const nomeAba = obterNomeAba(abaId).replace(/\s+/g, '_').toLowerCase();
  dispararDownloadTxt(conteudoTxt, `dados_${nomeAba}.txt`);
}

$(document).ready(function () {
  $('#exportIntoAllFiles').on('click', exportarDadosParaTxt);
  $('#exportIntoFile').on('click', exportarAbaAtivaParaTxt);
});
