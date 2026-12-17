import {
  applyStaticTranslations,
  getLocale,
  getStrings,
  setLocale,
} from './i18n.js';
import { createPage, constructPage, fields, populateDemoSample } from './pageCreator.js';
import { MASK_PATTERNS, createMask } from './masks.js';

let toastTimer = null;

function showToast(message) {
  const toastEl = document.getElementById('appToast');
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add('is-visible');
  if (toastTimer !== null) {
    window.clearTimeout(toastTimer);
  }
  toastTimer = window.setTimeout(() => {
    toastEl.classList.remove('is-visible');
  }, 2200);
}

window.__blocoShowToast = showToast;

async function copyTextSafely(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below when sandboxed clipboard API is restricted
    }
  }
  try {
    const temp = document.createElement('textarea');
    temp.value = text;
    temp.style.position = 'fixed';
    temp.style.opacity = '0';
    document.body.appendChild(temp);
    temp.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(temp);
    return ok;
  } catch {
    return false;
  }
}

function buildAceiteScript({ vendedor, nome, cpf, endereco, numCasa, cep, numeroTelefone }) {
  const isEn = getLocale() === 'en';
  const logradouro = endereco.logradouro
    ? endereco.logradouro.toUpperCase()
    : isEn
      ? 'STREET'
      : 'RUA';
  const bairro = endereco.bairro
    ? endereco.bairro.toUpperCase()
    : isEn
      ? 'DISTRICT'
      : 'BAIRRO';
  const localidade = endereco.localidade
    ? endereco.localidade.toUpperCase()
    : isEn
      ? 'CITY'
      : 'CIDADE';
  const uf = endereco.uf ? endereco.uf.toUpperCase() : isEn ? 'STATE' : 'UF';

  if (isEn) {
    return (
      `Good afternoon, my name is ${vendedor.toUpperCase()}, authorized dealer sales representative (demo). How can I help you today? I will suggest the best plan for your needs.\n\n` +
      `To proceed with your request, please reply confirming your agreement with the summary below:\n\n` +
      `I, ${nome}, Tax ID (CPF): ${cpf}, residing at STREET: ${logradouro}, NO: ${numCasa}, DISTRICT: ${bairro}, ZIP: ${cep}, ${localidade}-${uf}\n\n` +
      `Confirm and authorize:\n` +
      `{PLAN DETAILS HERE}\n` +
      `LINE NUMBER: ${numeroTelefone}.\n\n` +
      `I declare that I am aware of and agree to the commercial terms and service contract clauses.\n\n` +
      `Thank you — glad to assist you today!`
    );
  }

  return (
    `Boa Tarde, meu nome é ${vendedor.toUpperCase()}, sou representante de vendas de revendedor autorizado (demonstração). Em que posso ajudá-lo? Irei ofertar o melhor plano de acordo com a sua necessidade.\n\n` +
    `Para prosseguir com sua solicitação, necessito que nos responda dando o seu "de acordo" para o resumo da venda, conforme script abaixo:\n\n` +
    `Eu, ${nome}, portador do CPF: ${cpf}, residente na RUA: ${logradouro}, N°: ${numCasa}, BAIRRO: ${bairro}, CEP: ${cep}, ${localidade}-${uf}\n\n` +
    `Confirmo e autorizo a \n` +
    `{AQUI OS DETALHES}\n` +
    `NUMERO LINHA: ${numeroTelefone}.\n\n` +
    `Declaro que estou ciente e concordo com as condições comerciais das cláusulas do contrato de serviços.\n\n` +
    `Fico muito feliz em poder ajudá-lo nesse momento!!`
  );
}

const SANITIZE_FIELD_NAMES = new Set([
  'CPF',
  'TAX ID',
  'NÚMERO',
  'PHONE',
  'DATA NASC',
  'DOB',
  'BIRTH DATE',
  'CEP',
  'ZIP',
]);

function readFieldValue(pane, canonicalKey, fallbackNames, defaultText) {
  const byKey = pane.find(`[data-field-key="${canonicalKey}"] input`).first();
  if (byKey.length && String(byKey.val() || '').trim()) {
    return String(byKey.val()).trim();
  }
  for (const name of fallbackNames) {
    const byName = pane.find(`input[name='${name}']`).first();
    if (byName.length && String(byName.val() || '').trim()) {
      return String(byName.val()).trim();
    }
  }
  return defaultText;
}

$(document).ready(function () {
  constructPage($('#tabContainer'), ['#tabTwo', '#tabThree', '#tabFour', '#tabFive', '#tabSix']);
  applyStaticTranslations();

  function validate() {
    const imeiInputs = $(".tab-pane.active input[name='IMEI']");
    const iccidInputs = $(".tab-pane.active input[name='ICCID']");
    const eidInputs = $(".tab-pane.active input[name='EID']");

    imeiInputs.each(function () {
      const input = $(this);
      const digits = String(input.val() || '').replace(/\D/g, '');
      input.toggleClass('is-valid', digits.length === 15);
    });

    iccidInputs.each(function () {
      const input = $(this);
      const digits = String(input.val() || '').replace(/\D/g, '');
      input.toggleClass('is-valid', digits.length === 20);
    });

    eidInputs.each(function () {
      const input = $(this);
      const digits = String(input.val() || '').replace(/\D/g, '');
      input.toggleClass('is-valid', digits.length === 32);
    });
  }

  function activateTab(tabId) {
    const targetPane = $(`#${tabId}`);
    if (!targetPane.length) return;
    targetPane.addClass('active').siblings('.tab-pane').removeClass('active');
    $(`button[data-bs-target="#${tabId}"]`)
      .addClass('active')
      .siblings('button')
      .removeClass('active');
    validate();
  }

  function resetToSampleData() {
    populateDemoSample();
    activateTab('tabTwo');
    createMask();
    validate();
    showToast(getStrings().toastSampleLoaded);
  }

  // Aceita comandos seguros da moldura do portfólio (mesma origem e janela pai)
  window.addEventListener('message', (event) => {
    if (window.location.origin === 'null' || event.origin !== window.location.origin) return;
    if (event.source !== window.parent) return;
    if (!event.data || typeof event.data !== 'object') return;
    if (event.data.type === 'bloco-demo:reset-sample') {
      resetToSampleData();
    } else if (event.data.type === 'bloco-demo:set-lang' && event.data.lang) {
      if (setLocale(event.data.lang)) {
        applyStaticTranslations();
        createMask();
        validate();
      }
    }
  });

  // Revalidar ao trocar de aba
  $('button[data-bs-toggle="tab"]').on('shown.bs.tab click', function () {
    window.setTimeout(validate, 0);
  });

  // Atalho de teclado Alt+1..Alt+6 para trocar de aba sem sequestrar a tecla Tab nativa
  const tabIds = ['tabOne', 'tabTwo', 'tabThree', 'tabFour', 'tabFive', 'tabSix'];
  $(document).on('keydown', function (e) {
    if (e.altKey && !e.ctrlKey && !e.metaKey) {
      const num = Number(e.key);
      if (num >= 1 && num <= 6) {
        e.preventDefault();
        activateTab(tabIds[num - 1]);
      }
    }
  });

  $('#restorePage').on('click', () => {
    $('#restorePageModal').modal('show');
    $('#confirmRestorePage')
      .off('click')
      .on('click', function () {
        const activeTab = $('div.tab-pane.active');
        if (activeTab.attr('id') === 'tabOne') {
          $('#restorePageModal').modal('hide');
          return;
        }
        activeTab.find('.delete').remove();
        fields.forEach((field) => {
          activeTab.append(createPage(field));
        });
        createMask();
        validate();
        $('#restorePageModal').modal('hide');
        showToast(getStrings().toastFieldsRestored);
      });
  });

  $('#cleanAllFieldsButton').on('click', () => {
    $('#cleanInputs').modal('show');
    $('#cleanInputs')
      .find('.btn-danger')
      .off('click')
      .on('click', function () {
        $('div.tab-pane.active')
          .find('input, textarea')
          .each((_, input) => {
            $(input).val('');
          });
        validate();
        $('#cleanInputs').modal('hide');
        showToast(getStrings().toastTabCleaned);
      });
  });

  $('#addFieldButton').on('click', function () {
    $('div.tab-pane.active').append(createPage('CUSTOM'));
    createMask();
    validate();
  });

  // Pular para o próximo campo ao pressionar Enter
  $('#form').on('keydown', 'input', function (e) {
    if (e.key === 'Enter') {
      const inputs = $('#form input:visible');
      const nextInput = inputs.eq(inputs.index(this) + 1);
      if (nextInput.length) {
        e.preventDefault();
        nextInput.focus();
      }
    }
  });

  // Delegação de eventos dos botões de cada linha (remover, copiar sanitizado, limpar)
  $('#form')
    .on('click', '.btn-danger', function () {
      if ($('#form .tab-pane.active .delete').length > 1) {
        $(this).closest('.delete').remove();
      }
    })
    .on('click', '.btn-success', async function () {
      const s = getStrings();
      const line = $(this).closest('.line');
      let input = line.find('input');
      if (input.length === 0) {
        input = line.find('textarea');
      }
      const fieldName = String(input.attr('name') || '');
      const inputValue = String(input.val() || '');
      let sanitizedValue = inputValue;
      if (SANITIZE_FIELD_NAMES.has(fieldName.toUpperCase())) {
        sanitizedValue = inputValue.replace(/[^a-zA-Z0-9]/g, '');
      }
      const copied = await copyTextSafely(sanitizedValue);
      showToast(
        copied
          ? sanitizedValue
            ? s.toastCopied(fieldName, sanitizedValue)
            : s.toastEmptyField(fieldName)
          : s.toastCopyFailed,
      );
    })
    .on('click', '.btn-warning', function () {
      const line = $(this).closest('.line');
      let input = line.find('input');
      if (input.length === 0) {
        input = line.find('textarea');
      }
      input.val('');
      validate();
    });

  $('#form').on(
    'keyup input',
    "input[name='IMEI'], input[name='ICCID'], input[name='EID']",
    function () {
      validate();
    },
  );

  // Renomeação de label (clique ou Enter/Espaço por teclado)
  function openRenameModal($label) {
    const inputField = $label.siblings('input, textarea').first();
    if (inputField.length === 0) return;

    const modal = $('#changeLabelValueModal');
    const inputLabelNewName = $('#inputLabelNewName');
    const changeCurrentLabel = $('#changeCurrentLabel');

    inputLabelNewName.val('');
    modal.modal('show');
    modal.off('shown.bs.modal').on('shown.bs.modal', function () {
      inputLabelNewName.trigger('focus');
    });

    changeCurrentLabel.off('click').on('click', async function () {
      const s = getStrings();
      const isEn = getLocale() === 'en';
      const newLabelName = String(inputLabelNewName.val() || '').trim().toUpperCase();
      if (!newLabelName) {
        showToast(s.toastEnterFieldName);
        return;
      }

      const oldName = String(inputField.attr('name') || '');
      const $line = $label.closest('.line');
      $label.text(newLabelName);
      $line.removeAttr('data-field-key');
      $line.find('.btn-success').attr('aria-label', s.copyAria(newLabelName));
      $line.find('.btn-warning').attr('aria-label', s.clearAria(newLabelName));
      $line.find('.btn-danger').attr('aria-label', s.removeAria(newLabelName));
      modal.modal('hide');

      if (newLabelName === 'NOTAS' || newLabelName === 'NOTES') {
        const textArea = $('<textarea>', {
          class: 'form-control me-2',
          name: newLabelName,
          'aria-label': newLabelName,
        }).val(String(inputField.val() || ''));
        inputField.replaceWith(textArea);
      } else if (newLabelName === 'ACEITE' || newLabelName === 'ACCEPT') {
        const activePane = $('div.tab-pane.active');
        const aceiteNome = readFieldValue(
          activePane,
          'NAME',
          ['NOME', 'NAME'],
          isEn ? 'CUSTOMER NAME' : 'NOME',
        );
        const nomeVendedor = readFieldValue(
          $('#tabOne'),
          'AGENT',
          ['VENDEDOR', 'AGENT'],
          isEn ? 'DEMO AGENT' : 'CONSULTOR DEMO',
        );
        const aceiteCpf = readFieldValue(activePane, 'CPF', ['CPF', 'TAX ID'], 'CPF');
        const aceiteCep = readFieldValue(activePane, 'ZIP', ['CEP', 'ZIP'], '');
        const aceiteNumCasa = readFieldValue(
          activePane,
          'HOUSE_NO',
          ['NUM CASA', 'HOUSE NO'],
          isEn ? 'HOUSE NO' : 'NÚMERO CASA',
        );
        const aceiteNumeroTelefone = readFieldValue(
          activePane,
          'PHONE',
          ['NÚMERO', 'PHONE'],
          isEn ? 'PHONE' : 'NÚMERO',
        );

        let endereco = {
          logradouro: isEn ? 'STREET' : 'RUA',
          bairro: isEn ? 'DISTRICT' : 'BAIRRO',
          localidade: isEn ? 'CITY' : 'CIDADE',
          uf: isEn ? 'STATE' : 'UF',
        };

        try {
          const cepNumerico = aceiteCep.replace(/\D/g, '');
          if (cepNumerico.length === 8) {
            const response = await fetch(`https://viacep.com.br/ws/${cepNumerico}/json/`);
            if (response.ok) {
              const data = await response.json();
              if (!data.erro) {
                endereco = data;
              }
            }
          }
        } catch {
          // Mantém valores padrão caso ViaCEP esteja indisponível/offline
        }

        const scriptText = buildAceiteScript({
          vendedor: nomeVendedor,
          nome: aceiteNome,
          cpf: aceiteCpf,
          endereco,
          numCasa: aceiteNumCasa,
          cep: aceiteCep || (isEn ? 'ZIP' : 'CEP'),
          numeroTelefone: aceiteNumeroTelefone,
        });

        const textArea = $('<textarea>', {
          class: 'form-control me-2',
          name: newLabelName,
          'aria-label': newLabelName,
        }).val(scriptText);
        inputField.replaceWith(textArea);
        showToast(s.toastAcceptGenerated);
      } else if (inputField.is('textarea')) {
        const inputElement = $('<input>', {
          type: 'text',
          class: 'text-center form-control me-2',
          name: newLabelName,
          'aria-label': newLabelName,
        }).val(String(inputField.val() || ''));
        inputField.replaceWith(inputElement);
        createMask();
      } else {
        inputField.attr('name', newLabelName).attr('aria-label', newLabelName);
        if (Object.prototype.hasOwnProperty.call(MASK_PATTERNS, oldName)) {
          try {
            if (typeof inputField.unmask === 'function') {
              inputField.unmask();
            }
            inputField.removeClass('is-valid');
          } catch {
            // Ignora falha de unmask se o plugin não estiver ativo
          }
        }
        createMask();
      }

      validate();
    });

    inputLabelNewName.off('keydown').on('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        changeCurrentLabel.trigger('click');
      } else if (e.key === 'Escape') {
        modal.modal('hide');
      }
    });
  }

  $('#form').on('click', 'label', function () {
    openRenameModal($(this));
  });

  $('#form').on('keydown', 'label', function (e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openRenameModal($(this));
    }
  });

  createMask();
  validate();
});
