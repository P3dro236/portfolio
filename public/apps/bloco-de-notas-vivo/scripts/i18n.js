const LOCALE_STORAGE_KEY = 'portfolio:locale';

function normalizeLocale(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (/^pt(?:[-_]|$)/i.test(trimmed)) return 'pt';
  if (/^en(?:[-_]|$)/i.test(trimmed)) return 'en';
  return null;
}

export function resolveInitialBlocoLocale() {
  try {
    const params = new URLSearchParams(window.location.search);
    const queryLocale = normalizeLocale(params.get('lang'));
    if (queryLocale) return queryLocale;
  } catch {
    // ignore invalid URLSearchParams
  }

  try {
    const storedLocale = normalizeLocale(window.localStorage.getItem(LOCALE_STORAGE_KEY));
    if (storedLocale) return storedLocale;
  } catch {
    // ignore restricted storage
  }

  if (typeof navigator !== 'undefined') {
    const list =
      Array.isArray(navigator.languages) && navigator.languages.length > 0
        ? navigator.languages
        : navigator.language
          ? [navigator.language]
          : [];
    const primary = list[0];
    if (primary) {
      return /^pt(?:[-_]|$)/i.test(primary.trim()) ? 'pt' : 'en';
    }
  }

  return 'pt';
}

let currentLocale = resolveInitialBlocoLocale();

export const FIELD_KEYS = [
  'NAME',
  'CPF',
  'PHONE',
  'DOB',
  'RG',
  'ISSUER',
  'ZIP',
  'HOUSE_NO',
  'IMEI',
  'ICCID',
  '360',
  'GED',
];

const FIELD_LABELS = {
  pt: {
    AGENT: 'VENDEDOR',
    NAME: 'NOME',
    CPF: 'CPF',
    PHONE: 'NÚMERO',
    DOB: 'DATA NASC',
    RG: 'RG',
    ISSUER: 'EXPEDITOR',
    ZIP: 'CEP',
    HOUSE_NO: 'NUM CASA',
    IMEI: 'IMEI',
    ICCID: 'ICCID',
    '360': '360',
    GED: 'GED',
    CUSTOM: 'CAMPO',
  },
  en: {
    AGENT: 'AGENT',
    NAME: 'NAME',
    CPF: 'CPF',
    PHONE: 'PHONE',
    DOB: 'DOB',
    RG: 'ID (RG)',
    ISSUER: 'ISSUER',
    ZIP: 'ZIP',
    HOUSE_NO: 'HOUSE NO',
    IMEI: 'IMEI',
    ICCID: 'ICCID',
    '360': '360',
    GED: 'GED',
    CUSTOM: 'FIELD',
  },
};

const SAMPLE_DATA = {
  pt: {
    AGENT: 'Consultor Demo',
    NAME: 'Maria Clara Souza (Fictício)',
    CPF: '123.456.789-00',
    PHONE: '(34)9 9123-4567',
    DOB: '15/08/1996',
    RG: 'MG-12.345.678',
    ISSUER: 'SSP-MG',
    ZIP: '38010-000',
    HOUSE_NO: '240',
    IMEI: '354829104726195',
    ICCID: '89550610293847561029',
    '360': '2026041500012345',
    GED: '9876543210123456',
  },
  en: {
    AGENT: 'Demo Agent',
    NAME: 'Maria Clara Souza (Sample)',
    CPF: '123.456.789-00',
    PHONE: '(34)9 9123-4567',
    DOB: '15/08/1996',
    RG: 'MG-12.345.678',
    ISSUER: 'SSP-MG',
    ZIP: '38010-000',
    HOUSE_NO: '240',
    IMEI: '354829104726195',
    ICCID: '89550610293847561029',
    '360': '2026041500012345',
    GED: '9876543210123456',
  },
};

const STRINGS = {
  pt: {
    htmlLang: 'pt-BR',
    docTitle: 'Bloco de Notas Vivo — Demonstração Interativa',
    tabsAria: 'Abas de atendimento',
    tabTitles: [
      'Dados do consultor (Alt+1)',
      'Atendimento 1 (Alt+2)',
      'Atendimento 2 (Alt+3)',
      'Atendimento 3 (Alt+4)',
      'Atendimento 4 (Alt+5)',
      'Atendimento 5 (Alt+6)',
    ],
    tabExportNames: {
      tabOne: 'Primeira Aba',
      tabTwo: 'Segunda Aba',
      tabThree: 'Terceira Aba',
      tabFour: 'Quarta Aba',
      tabFive: 'Quinta Aba',
      tabSix: 'Sexta Aba',
    },
    localOnlyPlaceholder: 'Somente uso local',
    labelRenameTitle: 'Clique para renomear o campo',
    copyBtnTitle: 'Copiar valor',
    clearBtnTitle: 'Limpar valor',
    removeBtnTitle: 'Remover linha',
    copyAria: (name) => `Copiar campo ${name}`,
    clearAria: (name) => `Limpar campo ${name}`,
    removeAria: (name) => `Remover campo ${name}`,
    renameModalTitle: 'Alterar nome do campo',
    renamePlaceholder: 'Ex.: ACEITE, NOTAS, EID, NUM PORT',
    renameHintParts: [
      { text: 'Dica: digite ' },
      { strong: 'ACEITE' },
      { text: ' para gerar o resumo com consulta ViaCEP, ' },
      { strong: 'NOTAS' },
      { text: ' para área de texto ou ' },
      { strong: 'EID' },
      { text: ' para validar 32 dígitos.' },
    ],
    close: 'Fechar',
    save: 'Salvar',
    cancel: 'Cancelar',
    confirm: 'Confirmar',
    cleanModalTitle: 'Confirmação de limpeza',
    cleanModalBody:
      'Deseja mesmo limpar toda a aba? Isso irá apagar todo o conteúdo da página atual.',
    restoreModalTitle: 'Confirmação de restauração',
    restoreModalBody:
      'Deseja mesmo restaurar essa aba? Isso irá restaurar os campos padrão da página.',
    addFieldTitle: 'Adicionar novo campo',
    cleanTabBtn: 'Limpar aba',
    restoreTabBtn: 'Restaurar aba',
    exportBtn: 'EXPORTAR',
    exportAllBtn: 'EXPORTAR TUDO',
    toastSampleLoaded: 'Dados fictícios de demonstração carregados na Aba 2.',
    toastFieldsRestored: 'Campos padrão restaurados.',
    toastTabCleaned: 'Aba atual limpa.',
    toastCopied: (fieldName, value) =>
      `Copiado (${fieldName}): ${value.slice(0, 28)}${value.length > 28 ? '…' : ''}`,
    toastEmptyField: (fieldName) => `Campo ${fieldName} vazio.`,
    toastCopyFailed: 'Não foi possível copiar neste navegador.',
    toastEnterFieldName: 'Digite um nome para o campo.',
    toastAcceptGenerated: 'Script ACEITE gerado automaticamente.',
    toastExported: (fileName) => `Arquivo "${fileName}" exportado!`,
    toastSelectTabToExport: 'Selecione uma aba de atendimento (2 a 6) para exportar.',
    exportAllHeader: 'DADOS COLETADOS (DEMONSTRAÇÃO):\n\n',
    exportActiveHeader: 'DADOS DA ABA ATUAL (DEMONSTRAÇÃO):\n\n',
    exportAllFilename: 'dados_coletados.txt',
    exportActiveFilename: (tabSlug) => `dados_${tabSlug}.txt`,
  },
  en: {
    htmlLang: 'en',
    docTitle: 'Bloco de Notas Vivo — Interactive Demo',
    tabsAria: 'Service tabs',
    tabTitles: [
      'Agent details (Alt+1)',
      'Session 1 (Alt+2)',
      'Session 2 (Alt+3)',
      'Session 3 (Alt+4)',
      'Session 4 (Alt+5)',
      'Session 5 (Alt+6)',
    ],
    tabExportNames: {
      tabOne: 'First Tab',
      tabTwo: 'Second Tab',
      tabThree: 'Third Tab',
      tabFour: 'Fourth Tab',
      tabFive: 'Fifth Tab',
      tabSix: 'Sixth Tab',
    },
    localOnlyPlaceholder: 'Local use only',
    labelRenameTitle: 'Click to rename field',
    copyBtnTitle: 'Copy value',
    clearBtnTitle: 'Clear value',
    removeBtnTitle: 'Remove row',
    copyAria: (name) => `Copy ${name} field`,
    clearAria: (name) => `Clear ${name} field`,
    removeAria: (name) => `Remove ${name} field`,
    renameModalTitle: 'Rename field',
    renamePlaceholder: 'E.g. ACCEPT, NOTES, EID, PORT NUM',
    renameHintParts: [
      { text: 'Tip: type ' },
      { strong: 'ACCEPT' },
      { text: ' to generate the consent summary with ViaCEP lookup, ' },
      { strong: 'NOTES' },
      { text: ' for a multiline box, or ' },
      { strong: 'EID' },
      { text: ' to validate 32 digits.' },
    ],
    close: 'Close',
    save: 'Save',
    cancel: 'Cancel',
    confirm: 'Confirm',
    cleanModalTitle: 'Clear tab confirmation',
    cleanModalBody: 'Clear this entire tab? This will erase all values on the current page.',
    restoreModalTitle: 'Restore tab confirmation',
    restoreModalBody: 'Restore this tab? This resets the current page to its default fields.',
    addFieldTitle: 'Add new field',
    cleanTabBtn: 'Clear tab',
    restoreTabBtn: 'Restore tab',
    exportBtn: 'EXPORT',
    exportAllBtn: 'EXPORT ALL',
    toastSampleLoaded: 'Fictional sample data loaded into Tab 2.',
    toastFieldsRestored: 'Default fields restored.',
    toastTabCleaned: 'Current tab cleared.',
    toastCopied: (fieldName, value) =>
      `Copied (${fieldName}): ${value.slice(0, 28)}${value.length > 28 ? '…' : ''}`,
    toastEmptyField: (fieldName) => `Field ${fieldName} is empty.`,
    toastCopyFailed: 'Could not copy to clipboard in this browser.',
    toastEnterFieldName: 'Enter a name for the field.',
    toastAcceptGenerated: 'Consent script generated automatically.',
    toastExported: (fileName) => `File "${fileName}" exported!`,
    toastSelectTabToExport: 'Select a service tab (2 to 6) to export.',
    exportAllHeader: 'COLLECTED DATA (DEMO):\n\n',
    exportActiveHeader: 'ACTIVE TAB DATA (DEMO):\n\n',
    exportAllFilename: 'collected_data.txt',
    exportActiveFilename: (tabSlug) => `data_${tabSlug}.txt`,
  },
};

export function getLocale() {
  return currentLocale;
}

export function setLocale(next) {
  const normalized = normalizeLocale(next);
  if (!normalized) return false;
  if (normalized === currentLocale) return false;
  currentLocale = normalized;
  return true;
}

export function getStrings() {
  return STRINGS[currentLocale];
}

export function getFieldLabel(key) {
  return FIELD_LABELS[currentLocale][key] || key;
}

export function getSampleValue(key) {
  return SAMPLE_DATA[currentLocale][key] || '';
}

export function getTabExportName(tabId) {
  return STRINGS[currentLocale].tabExportNames[tabId] || tabId;
}

export function applyStaticTranslations() {
  const s = getStrings();
  document.documentElement.lang = s.htmlLang;
  document.title = s.docTitle;

  const tabGroup = document.getElementById('tabNavGroup');
  if (tabGroup) {
    tabGroup.setAttribute('aria-label', s.tabsAria);
    const buttons = tabGroup.querySelectorAll('button[data-bs-toggle="tab"]');
    buttons.forEach((btn, idx) => {
      if (s.tabTitles[idx]) {
        btn.setAttribute('title', s.tabTitles[idx]);
      }
    });
  }

  // Update Tab 1 agent label & placeholders
  const agentRow = document.querySelector('#tabOne [data-field-key="AGENT"]');
  if (agentRow) {
    const labelText = getFieldLabel('AGENT');
    const lbl = agentRow.querySelector('label');
    const inp = agentRow.querySelector('input');
    if (lbl) {
      lbl.textContent = labelText;
      lbl.setAttribute('title', s.labelRenameTitle);
    }
    if (inp) {
      inp.setAttribute('name', labelText);
      inp.setAttribute('aria-label', labelText);
      if (inp.value === SAMPLE_DATA.pt.AGENT || inp.value === SAMPLE_DATA.en.AGENT) {
        inp.value = getSampleValue('AGENT');
      }
    }
  }

  document.querySelectorAll('#tabOne input[data-local-placeholder="true"]').forEach((inp) => {
    inp.setAttribute('placeholder', s.localOnlyPlaceholder);
  });

  // Update existing canonical rows across tabs 2..6 (preserving custom user edits)
  document.querySelectorAll('.tab-pane [data-field-key]').forEach((line) => {
    const key = line.getAttribute('data-field-key');
    if (!key || key === 'AGENT') return;
    const labelText = getFieldLabel(key);
    const lbl = line.querySelector('label');
    const field = line.querySelector('input, textarea');
    const isDefaultLabel =
      lbl &&
      (lbl.textContent.trim() === FIELD_LABELS.pt[key] ||
        lbl.textContent.trim() === FIELD_LABELS.en[key]);

    if (lbl && isDefaultLabel) {
      lbl.textContent = labelText;
      if (field) {
        field.setAttribute('name', labelText);
        field.setAttribute('aria-label', labelText);
        if (
          key === 'NAME' &&
          (field.value === SAMPLE_DATA.pt.NAME || field.value === SAMPLE_DATA.en.NAME)
        ) {
          field.value = getSampleValue('NAME');
        }
      }
    }
  });

  // Update tooltips and aria-labels across ALL rows in all tabs (including Tab 1 & renamed rows)
  document.querySelectorAll('.tab-pane .line').forEach((line) => {
    const lbl = line.querySelector('label');
    if (lbl) {
      lbl.setAttribute('title', s.labelRenameTitle);
    }
    const activeName = lbl ? lbl.textContent.trim() : '';
    const copyBtn = line.querySelector('.btn-success');
    const clearBtn = line.querySelector('.btn-warning');
    const removeBtn = line.querySelector('.btn-danger');
    if (copyBtn) {
      copyBtn.setAttribute('title', s.copyBtnTitle);
      if (activeName) copyBtn.setAttribute('aria-label', s.copyAria(activeName));
    }
    if (clearBtn) {
      clearBtn.setAttribute('title', s.clearBtnTitle);
      if (activeName) clearBtn.setAttribute('aria-label', s.clearAria(activeName));
    }
    if (removeBtn) {
      removeBtn.setAttribute('title', s.removeBtnTitle);
      if (activeName) removeBtn.setAttribute('aria-label', s.removeAria(activeName));
    }
  });

  // Modals
  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  setText('changeLabelTitle', s.renameModalTitle);
  setText('changeLabelCloseBtn', s.close);
  setText('changeCurrentLabel', s.save);
  setText('cleanInputsLabel', s.cleanModalTitle);
  setText('cleanInputsBody', s.cleanModalBody);
  setText('cleanInputsCancelBtn', s.cancel);
  setText('confirmCleanInputs', s.confirm);
  setText('restorePageLabel', s.restoreModalTitle);
  setText('restorePageBody', s.restoreModalBody);
  setText('restorePageCancelBtn', s.cancel);
  setText('confirmRestorePage', s.confirm);

  const renameInput = document.getElementById('inputLabelNewName');
  if (renameInput) renameInput.setAttribute('placeholder', s.renamePlaceholder);

  const renameHint = document.getElementById('changeLabelHint');
  if (renameHint) {
    const nodes = s.renameHintParts.map((part) => {
      if ('strong' in part) {
        const strongEl = document.createElement('strong');
        strongEl.textContent = part.strong;
        return strongEl;
      }
      return document.createTextNode(part.text);
    });
    renameHint.replaceChildren(...nodes);
  }

  document.querySelectorAll('.modal .btn-close').forEach((btn) => {
    btn.setAttribute('aria-label', s.close);
  });

  // Action buttons
  const addBtn = document.getElementById('addFieldButton');
  if (addBtn) addBtn.setAttribute('title', s.addFieldTitle);
  setText('cleanAllFieldsButton', s.cleanTabBtn);
  setText('restorePage', s.restoreTabBtn);
  setText('exportIntoFile', s.exportBtn);
  setText('exportIntoAllFiles', s.exportAllBtn);
}
