/**
 * lang.js — Bilingual (EN/ZH) toggle for Junxi Yan's homepage
 *
 * Usage: Add data-en="..." data-zh="..." to any element.
 * The script will set textContent on toggle.
 * For elements with mixed HTML content, use data-en-html / data-zh-html.
 */

(function () {
  var LANG_KEY = 'preferred-lang';

  function resolveLocalLinks() {
    if (window.location.protocol !== 'file:') return;

    document.querySelectorAll('a[href]').forEach(function (link) {
      if (link.protocol === 'file:' && link.pathname.endsWith('/')) {
        link.pathname += 'index.html';
      }
    });
  }

  function setLang(lang) {
    lang = lang === 'zh' ? 'zh' : 'en';
    // Plain-text nodes
    document.querySelectorAll('[data-en]').forEach(function (el) {
      el.textContent = (lang === 'zh') ? (el.dataset.zh || el.dataset.en) : el.dataset.en;
    });

    // HTML nodes (for links inside text, author lists, etc.)
    document.querySelectorAll('[data-en-html]').forEach(function (el) {
      el.innerHTML = (lang === 'zh') ? (el.dataset.zhHtml || el.dataset.enHtml) : el.dataset.enHtml;
    });
    resolveLocalLinks();

    // Keep the visible and accessible state of every language button in sync.
    document.querySelectorAll('.lang-btn-en, .lang-btn-zh').forEach(function (btn) {
      var active = btn.classList.contains('lang-btn-' + lang);
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    // Persist preference
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch (e) {}

    // Store on document for other scripts
    document.documentElement.setAttribute('lang', lang === 'zh' ? 'zh-CN' : 'en');
    document.dispatchEvent(new CustomEvent('site:languagechange', { detail: { lang: lang } }));
  }

  function initLang() {
    var saved;
    try {
      saved = localStorage.getItem(LANG_KEY);
    } catch (e) {}
    var lang = saved === 'zh' ? 'zh' : 'en';
    setLang(lang);

    // Wire up buttons
    document.querySelectorAll('.lang-btn-en').forEach(function (btn) {
      btn.addEventListener('click', function () { setLang('en'); });
    });
    document.querySelectorAll('.lang-btn-zh').forEach(function (btn) {
      btn.addEventListener('click', function () { setLang('zh'); });
    });
  }

  // Run after DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLang);
  } else {
    initLang();
  }
})();

/**
 * Scroll reveal — adds .visible class when elements enter viewport
 */
(function () {
  function initReveal() {
    var els = document.querySelectorAll('.reveal');
    if (!els.length) return;

    var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if ('IntersectionObserver' in window && !reducedMotion) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.02 });

      els.forEach(function (el) {
        el.classList.add('reveal-pending');
        observer.observe(el);
      });
    } else {
      // Fallback: show all immediately
      els.forEach(function (el) { el.classList.add('visible'); });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initReveal);
  } else {
    initReveal();
  }
})();
