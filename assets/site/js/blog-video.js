(function () {
  var widgetsRequest;

  function loadWidgets() {
    if (!widgetsRequest) {
      widgetsRequest = new Promise(function (resolve, reject) {
        var script = document.createElement('script');
        script.src = 'https://platform.x.com/widgets.js';
        script.onload = function () {
          if (!window.twttr || typeof window.twttr.ready !== 'function') {
            reject(new Error('X video player is unavailable.'));
            return;
          }
          window.twttr.ready(function (api) { resolve(api.widgets); });
        };
        script.onerror = reject;
        document.head.appendChild(script);
      });
    }
    return widgetsRequest;
  }

  function label(text, en, zh) {
    text.dataset.en = en;
    text.dataset.zh = zh;
    text.textContent = document.documentElement.lang === 'zh-CN' ? zh : en;
  }

  document.querySelectorAll('[data-x-video]').forEach(function (container) {
    var poster = container.querySelector('.blog-x-video-poster');
    var player = container.querySelector('.blog-x-video-player');
    var text = poster.querySelector('[data-en]');

    poster.addEventListener('click', async function (event) {
      if (poster.dataset.openOnX || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (container.getAttribute('aria-busy') === 'true') return;

      container.setAttribute('aria-busy', 'true');
      label(text, 'Loading video…', '正在加载短片…');
      try {
        var widgets = await loadWidgets();
        var frame = await widgets.createVideo(container.dataset.xVideo, player, {
          align: 'center',
          dnt: true,
          status: 'hidden'
        });
        if (!frame) throw new Error('X did not render the video.');
        container.closest('figure').classList.add('is-open');
        poster.hidden = true;
        frame.focus();
      } catch (error) {
        poster.dataset.openOnX = 'true';
        label(text, 'Watch on X', '在 X 上观看');
      } finally {
        container.removeAttribute('aria-busy');
      }
    });
  });
})();
