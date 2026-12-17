import { FIELD_KEYS, getFieldLabel, getSampleValue, getStrings } from './i18n.js';

export const fields = FIELD_KEYS;

const tabs = ['tabTwo', 'tabThree', 'tabFour', 'tabFive', 'tabSix'];

/**
 * Cria uma linha de campo usando API DOM segura (sem interpolação crua de HTML).
 */
export function createPage(fieldKeyOrLabel) {
  const s = getStrings();
  const isKnownKey = FIELD_KEYS.includes(fieldKeyOrLabel) || fieldKeyOrLabel === 'CUSTOM';
  const displayLabel = isKnownKey ? getFieldLabel(fieldKeyOrLabel) : fieldKeyOrLabel;

  const row = $('<div>', {
    class: 'd-flex justify-content-center align-items-center w-100 mb-2 delete',
  });

  const lineAttrs = {
    class: 'line d-flex justify-content-center align-items-center w-100',
  };
  if (isKnownKey) {
    lineAttrs['data-field-key'] = fieldKeyOrLabel;
  }
  const line = $('<div>', lineAttrs);

  const label = $('<label>', {
    role: 'button',
    tabindex: '0',
    class: 'fw-bold fs-5 text-white me-2 text-center',
    title: s.labelRenameTitle,
  }).text(displayLabel);

  const input = $('<input>', {
    type: 'text',
    class: 'contentToSave form-control me-2 text-center',
    name: displayLabel,
    'aria-label': displayLabel,
  });

  const copyBtn = $('<button>', {
    type: 'button',
    class: 'btn btn-success me-2',
    'aria-label': s.copyAria(displayLabel),
    title: s.copyBtnTitle,
  }).append($('<i>', { class: 'bi bi-clipboard' }));

  const clearBtn = $('<button>', {
    type: 'button',
    class: 'btn btn-warning me-2',
    'aria-label': s.clearAria(displayLabel),
    title: s.clearBtnTitle,
  }).append($('<i>', { class: 'bi bi-x-circle' }));

  const removeBtn = $('<button>', {
    type: 'button',
    class: 'btn btn-danger',
    'aria-label': s.removeAria(displayLabel),
    title: s.removeBtnTitle,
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
  const agentInput = $('#tabOne [data-field-key="AGENT"] input');
  agentInput.val(getSampleValue('AGENT'));

  const tabTwo = $('#tabTwo');
  tabTwo.find('.delete').remove();
  FIELD_KEYS.forEach((fieldKey) => {
    const row = createPage(fieldKey);
    const sampleValue = getSampleValue(fieldKey);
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
    FIELD_KEYS.forEach((fieldKey) => {
      $(fieldLocal[index]).append(createPage(fieldKey));
    });
  });

  populateDemoSample();
  $('.tab-pane').removeClass('active');
  $('#tabTwo').addClass('active');
}
