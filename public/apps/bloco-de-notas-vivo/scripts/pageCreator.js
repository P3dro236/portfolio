// Campos padrão de atendimento
export const fields = [
  'NOME',
  'CPF',
  'NÚMERO',
  'DATA NASC',
  'RG',
  'EXPEDITOR',
  'CEP',
  'NUM CASA',
  'IMEI',
  'ICCID',
  '360',
  'GED',
];

const tabs = ['tabTwo', 'tabThree', 'tabFour', 'tabFive', 'tabSix'];

// Dados 100% fictícios para demonstração imediata na Aba 2
export const DEMO_SAMPLE_DATA = {
  VENDEDOR: 'Consultor Demo',
  NOME: 'Maria Clara Souza (Fictício)',
  CPF: '123.456.789-00',
  'NÚMERO': '(34)9 9123-4567',
  'DATA NASC': '15/08/1996',
  RG: 'MG-12.345.678',
  EXPEDITOR: 'SSP-MG',
  CEP: '38010-000',
  'NUM CASA': '240',
  IMEI: '354829104726195',
  ICCID: '89550610293847561029',
  '360': '2026041500012345',
  GED: '9876543210123456',
};

/**
 * Cria uma linha de campo usando API DOM segura (sem interpolação crua de HTML).
 */
export function createPage(item) {
  const row = $('<div>', {
    class: 'd-flex justify-content-center align-items-center w-100 mb-2 delete',
  });

  const line = $('<div>', {
    class: 'line d-flex justify-content-center align-items-center w-100',
  });

  const label = $('<label>', {
    role: 'button',
    tabindex: '0',
    class: 'fw-bold fs-5 text-white me-2 text-center',
    title: 'Clique para renomear o campo',
  }).text(item);

  const input = $('<input>', {
    type: 'text',
    class: 'contentToSave form-control me-2 text-center',
    name: item,
    'aria-label': item,
  });

  const copyBtn = $('<button>', {
    type: 'button',
    class: 'btn btn-success me-2',
    'aria-label': `Copiar campo ${item}`,
    title: 'Copiar valor',
  }).append($('<i>', { class: 'bi bi-clipboard' }));

  const clearBtn = $('<button>', {
    type: 'button',
    class: 'btn btn-warning me-2',
    'aria-label': `Limpar campo ${item}`,
    title: 'Limpar valor',
  }).append($('<i>', { class: 'bi bi-x-circle' }));

  const removeBtn = $('<button>', {
    type: 'button',
    class: 'btn btn-danger',
    'aria-label': `Remover campo ${item}`,
    title: 'Remover linha',
  }).append($('<i>', { class: 'bi bi-trash' }));

  line.append(label, input, copyBtn, clearBtn, removeBtn);
  row.append(line);
  return row;
}

/**
 * Preenche a aba de atendimento inicial (#tabTwo) e o nome do consultor (#tabOne)
 * com dados estritamente fictícios de demonstração.
 */
export function populateDemoSample() {
  $('#tabOne input[name="VENDEDOR"]').val(DEMO_SAMPLE_DATA.VENDEDOR);

  const tabTwo = $('#tabTwo');
  tabTwo.find('.delete').remove();
  fields.forEach((field) => {
    const row = createPage(field);
    const sampleValue = DEMO_SAMPLE_DATA[field];
    if (sampleValue) {
      row.find('input').val(sampleValue);
    }
    tabTwo.append(row);
  });
}

// Constrói as abas e o conteúdo inicial (iniciando na Aba 2 já preenchida com exemplo fictício)
export function constructPage(tabLocal, fieldLocal) {
  tabs.forEach((tab, index) => {
    tabLocal.append($('<div>', { class: `tab-pane saveContent${index}`, id: tab }));
    fields.forEach((field) => {
      $(fieldLocal[index]).append(createPage(field));
    });
  });

  populateDemoSample();
  $('.tab-pane').removeClass('active');
  $('#tabTwo').addClass('active');
}
