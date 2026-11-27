/* ==========================================================================
   Bry Software — translations
   Fetches locales/<lang>.json, swaps text, placeholders and alt/aria labels.
   Default language is always Spanish, regardless of browser settings.
   ========================================================================== */

(function () {
  'use strict';

  var DEFAULT_LANG = 'es';
  var SUPPORTED = ['es', 'en'];
  var STORAGE_KEY = 'bry-lang';
  var cache = {};
  var pending = {};
  var current = DEFAULT_LANG;
  var dict = {};
  var requestToken = 0;

  function normalize(value) {
    return SUPPORTED.indexOf(value) !== -1 ? value : DEFAULT_LANG;
  }

  function storedLang() {
    try {
      return normalize(localStorage.getItem(STORAGE_KEY));
    } catch (error) {
      return DEFAULT_LANG;
    }
  }

  function persist(lang) {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (error) {
      /* Storage can be unavailable in private mode. */
    }
  }

  function getValue(source, path) {
    return path.split('.').reduce(function (value, key) {
      return value == null ? undefined : value[key];
    }, source);
  }

  function interpolate(template, vars) {
    return String(template).replace(/\{(\w+)\}/g, function (match, key) {
      return vars[key] != null ? vars[key] : match;
    });
  }

  function format(value) {
    return interpolate(value, { year: new Date().getFullYear() });
  }

  function t(key, vars, fallback) {
    var value = getValue(dict, key);
    if (typeof value !== 'string') {
      value = getValue(cache[DEFAULT_LANG] || {}, key);
    }
    if (typeof value !== 'string') {
      return fallback == null ? '' : fallback;
    }
    return interpolate(value, vars || {});
  }

  function applyTranslations(scope) {
    var root = scope || document;

    root.querySelectorAll('[data-i18n]').forEach(function (el) {
      var value = getValue(dict, el.getAttribute('data-i18n'));
      if (typeof value !== 'string') return;

      if (el.tagName === 'IMG') {
        el.setAttribute('alt', format(value));
      } else {
        el.textContent = format(value);
      }
    });

    root.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      var value = getValue(dict, el.getAttribute('data-i18n-placeholder'));
      if (typeof value === 'string') el.setAttribute('placeholder', format(value));
    });

    root.querySelectorAll('[data-i18n-aria-label]').forEach(function (el) {
      var value = getValue(dict, el.getAttribute('data-i18n-aria-label'));
      if (typeof value === 'string') el.setAttribute('aria-label', format(value));
    });

    root.querySelectorAll('[data-i18n-aria-roledescription]').forEach(function (el) {
      var value = getValue(dict, el.getAttribute('data-i18n-aria-roledescription'));
      if (typeof value === 'string') el.setAttribute('aria-roledescription', format(value));
    });
  }

  function setMeta(selector, attribute, value) {
    if (typeof value !== 'string' || !value) return;
    var el = document.querySelector(selector);
    if (el) el.setAttribute(attribute, value);
  }

  function applyMeta(lang) {
    var title = t('meta.title');
    var description = t('meta.description');

    if (title) document.title = title;

    setMeta('meta[name="description"]', 'content', description);
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[name="twitter:title"]', 'content', title);
    setMeta('meta[name="twitter:description"]', 'content', description);

    if (lang === 'es') {
      setMeta('meta[property="og:locale"]', 'content', 'es_AR');
      setMeta('meta[property="og:locale:alternate"]', 'content', 'en_US');
    } else {
      setMeta('meta[property="og:locale"]', 'content', 'en_US');
      setMeta('meta[property="og:locale:alternate"]', 'content', 'es_AR');
    }
  }

  function updateSwitcher(lang) {
    document.querySelectorAll('[data-lang]').forEach(function (button) {
      var isActive = button.getAttribute('data-lang') === lang;
      button.setAttribute('aria-pressed', String(isActive));
      button.classList.toggle('is-active', isActive);
    });
  }

  function apply(lang, save) {
    current = normalize(lang);
    dict = cache[current] || {};
    document.documentElement.lang = current;

    applyTranslations(document);
    applyMeta(current);
    updateSwitcher(current);
    document.documentElement.classList.remove('i18n-loading');

    if (save) persist(current);

    document.dispatchEvent(
      new CustomEvent('bry:languagechange', { detail: { lang: current } })
    );
  }

  function load(lang) {
    if (cache[lang]) return Promise.resolve(cache[lang]);
    if (pending[lang]) return pending[lang];

    pending[lang] = fetch('locales/' + lang + '.json', { cache: 'no-cache' })
      .then(function (response) {
        if (!response.ok) {
          throw new Error('Could not load locales/' + lang + '.json (' + response.status + ')');
        }
        return response.json();
      })
      .then(function (data) {
        cache[lang] = data;
        delete pending[lang];
        return data;
      })
      .catch(function (error) {
        delete pending[lang];
        throw error;
      });

    return pending[lang];
  }

  function setLang(lang) {
    var next = normalize(lang);
    var token = ++requestToken;

    if (next === current && dict === cache[next]) {
      persist(current);
      return Promise.resolve(current);
    }

    return load(next)
      .then(function () {
        if (token !== requestToken) return current;
        apply(next, true);
        return next;
      })
      .catch(function (error) {
        if (token !== requestToken) return current;
        document.documentElement.classList.remove('i18n-loading');
        if (window.console && console.warn) {
          console.warn('Bry i18n:', error.message);
        }
        return current;
      });
  }

  function prefetchOther(lang) {
    var other = lang === 'es' ? 'en' : 'es';
    window.setTimeout(function () {
      load(other).catch(function () {
        /* Optional: the switch will retry on demand. */
      });
    }, 900);
  }

  var initialLang = storedLang();
  var initToken = requestToken;

  var ready = load(initialLang)
    .then(function () {
      if (requestToken === initToken) apply(initialLang, false);
      prefetchOther(initialLang);
      return initialLang;
    })
    .catch(function (error) {
      /* The HTML already contains Spanish copy, so keep it as the fallback. */
      if (requestToken !== initToken) return current;
      current = DEFAULT_LANG;
      document.documentElement.lang = DEFAULT_LANG;
      document.documentElement.classList.remove('i18n-loading');
      updateSwitcher(DEFAULT_LANG);
      if (window.console && console.warn) {
        console.warn('Bry i18n:', error.message);
      }
      return DEFAULT_LANG;
    });

  document.querySelectorAll('[data-lang]').forEach(function (button) {
    button.addEventListener('click', function () {
      setLang(button.getAttribute('data-lang'));
    });
  });

  window.addEventListener('storage', function (event) {
    if (event.key === STORAGE_KEY && SUPPORTED.indexOf(event.newValue) !== -1) {
      setLang(event.newValue);
    }
  });

  window.BryI18n = {
    ready: ready,
    setLang: setLang,
    getLang: function () {
      return current;
    },
    getDict: function () {
      return dict;
    },
    t: t
  };
})();
