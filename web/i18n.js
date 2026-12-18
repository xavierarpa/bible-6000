/**
 * Localización de la interfaz (es / en). Cada página registra sus textos con I18n.register
 * y marca el HTML estático con data-i18n (texto), data-i18n-html (texto con marcado) o
 * data-i18n-attr="placeholder:clave;title:clave" (atributos).
 * El idioma se guarda en localStorage ('lang'); cambiarlo recarga la página.
 */
(function () {
  const STORAGE_KEY = 'lang';
  const LANGS = { es: 'Español', en: 'English' };
  const dict = { es: {}, en: {} };

  const common = {
    es: {
      'common.toggle': 'EN',
      'common.toggleTitle': 'Switch to English',
      'common.home': 'Panel principal',
      'common.loading': 'Cargando…',
      'common.error': 'Error',
    },
    en: {
      'common.toggle': 'ES',
      'common.toggleTitle': 'Cambiar a español',
      'common.home': 'Main panel',
      'common.loading': 'Loading…',
      'common.error': 'Error',
    },
  };

  function lang() {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved in LANGS ? saved : 'es';
  }

  function t(key, vars) {
    const current = lang();
    let text = dict[current][key] ?? dict.es[key] ?? key;
    if (vars) for (const [name, value] of Object.entries(vars)) text = text.replaceAll(`{${name}}`, String(value));
    return text;
  }

  function locale() {
    return lang() === 'en' ? 'en-US' : 'es-ES';
  }

  function register(messages) {
    for (const code of Object.keys(dict)) Object.assign(dict[code], messages[code] ?? {});
  }

  function apply(root = document) {
    document.documentElement.lang = lang();
    for (const el of root.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
    for (const el of root.querySelectorAll('[data-i18n-html]')) el.innerHTML = t(el.dataset.i18nHtml);
    for (const el of root.querySelectorAll('[data-i18n-attr]')) {
      for (const pair of el.dataset.i18nAttr.split(';')) {
        const [attr, key] = pair.split(':').map((s) => s.trim());
        if (attr && key) el.setAttribute(attr, t(key));
      }
    }
    const title = document.querySelector('title[data-i18n]');
    if (title) document.title = t(title.dataset.i18n);
  }

  function setLang(code) {
    if (!(code in LANGS)) return;
    localStorage.setItem(STORAGE_KEY, code);
    location.reload();
  }

  const FLAGS = {
    es: '<svg viewBox="0 0 60 40" width="24" height="16" aria-hidden="true"><rect width="60" height="40" fill="#c60b1e"/><rect y="10" width="60" height="20" fill="#ffc400"/></svg>',
    en: '<svg viewBox="0 0 60 30" width="24" height="12" aria-hidden="true"><rect width="60" height="30" fill="#012169"/><path d="M0 0L60 30M60 0L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0L60 30M60 0L0 30" stroke="#c8102e" stroke-width="2"/><path d="M30 0V30M0 15H60" stroke="#fff" stroke-width="10"/><path d="M30 0V30M0 15H60" stroke="#c8102e" stroke-width="6"/></svg>'
  };

  function injectToggle() {
    const btn = document.createElement('button');
    const target = lang() === 'es' ? 'en' : 'es';
    btn.id = 'lang-toggle';
    btn.type = 'button';
    btn.className = 'lang-toggle';
    btn.innerHTML = FLAGS[target];
    btn.title = t('common.toggleTitle');
    btn.setAttribute('aria-label', t('common.toggleTitle'));
    btn.addEventListener('click', () => setLang(target));
    document.body.append(btn);
  }

  const style = document.createElement('style');
  style.textContent = `
    .lang-toggle { position: fixed; right: 1rem; bottom: 1rem; z-index: 1000; font-size: .85rem; font-weight: 600;
      padding: .4rem .6rem; line-height: 0; background: #161b22; border: 1px solid #30363d; border-radius: 8px; cursor: pointer; }
    .lang-toggle svg { display: block; border-radius: 2px; }
    .lang-toggle:hover { border-color: #58a6ff; }
  `;
  document.head.append(style);

  register(common);

  const EDITION_LABELS = { bsb: 'BSB (EN)', rv1909: 'RV1909 (ES)' };
  const editionLabel = (code) => EDITION_LABELS[code] || code;
  window.I18n = { lang, t, locale, register, apply, setLang, LANGS, editionLabel };

  document.addEventListener('DOMContentLoaded', () => {
    apply();
    injectToggle();
  });
})();
