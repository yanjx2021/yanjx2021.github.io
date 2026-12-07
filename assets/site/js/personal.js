/** Small illustrations of a few off-screen interests. No scores are stored. */
(function () {
  function translate(element) {
    element.textContent = document.documentElement.lang === 'zh-CN' ? element.dataset.zh : element.dataset.en;
  }

  function label(element, en, zh) {
    element.dataset.en = en;
    element.dataset.zh = zh;
    translate(element);
  }

  document.querySelectorAll('[data-playground]').forEach(function (host, instance) {
    var prefix = 'pastime-' + instance + '-';
    host.classList.add('playground');
    host.innerHTML = `
      <div class="play-tabs" role="tablist" aria-label="Hobbies / 爱好">
        <button type="button" role="tab" data-choice="basketball" aria-selected="true" data-en="Basketball" data-zh="篮球">Basketball</button>
        <button type="button" role="tab" data-choice="games" aria-selected="false" tabindex="-1" data-en="Video games" data-zh="电子游戏">Video games</button>
        <button type="button" role="tab" data-choice="fitness" aria-selected="false" tabindex="-1" data-en="Fitness" data-zh="健身中">Fitness</button>
        <button type="button" role="tab" data-choice="hiking" aria-selected="false" tabindex="-1" data-en="Hiking" data-zh="徒步">Hiking</button>
      </div>
      <div class="play-panel" role="tabpanel" data-panel="basketball" tabindex="0">
        <svg class="play-scene" viewBox="0 0 400 200" role="img" aria-label="A basketball court / 小小篮球场">
          <path class="court-line" d="M26 171H374M202 171A74 28 0 0 1 350 171M271 171V146H359V171" />
          <path class="shot-guide" d="M84 146Q177 -38 300 82" />
          <rect class="backboard" x="320" y="29" width="7" height="63" rx="2" />
          <path class="scene-line" d="M326 92V171" />
          <g class="hoop-net" data-net><path d="M282 82L289 108H311L318 82M289 84L300 108L310 84M285 95H315" /></g>
          <g class="basketball" data-ball transform="translate(84 146)"><circle r="12" /><path d="M-12 0H12M0-12V12M-8-9Q4 0-8 9M8-9Q-4 0 8 9" /></g>
          <ellipse class="hoop-rim" cx="300" cy="82" rx="18" ry="4" />
        </svg>
        <p class="play-caption" data-en="There is always time for one more shot." data-zh="再投一个，就再投一个。">There is always time for one more shot.</p>
      </div>
      <div class="play-panel" role="tabpanel" data-panel="games" tabindex="0" hidden>
        <svg class="play-scene" viewBox="0 0 400 200" role="img" aria-label="A little pixel platformer / 像素游戏小场景">
          <path class="pixel-ground" d="M24 164H176V178H24ZM229 148H375V162H229Z" />
          <path class="scene-line" d="M35 183H162M242 170H363M89 49H122M103 42V56M311 59H339" />
          <g class="pixel-coin" data-coin><rect x="219" y="89" width="14" height="18" rx="3" /><path d="M226 93V103" /></g>
          <g class="pixel-person" data-player transform="translate(76 164)" shape-rendering="crispEdges">
            <path d="M-8-30H8V-24H-8ZM-8-15H8V-4H-8ZM-12-15H-8V-7H-12ZM8-15H12V-7H8ZM-8-4H-2V0H-10V-4ZM2-4H8V0H2Z" />
            <path class="pixel-face" d="M-7-24H7V-15H-7Z" /><rect x="2" y="-22" width="3" height="3" fill="#253b49" />
          </g>
        </svg>
        <p class="play-caption" data-en="A new world is sometimes just one jump away." data-zh="有时候，新的世界只差一次起跳。">A new world is sometimes just one jump away.</p>
      </div>
      <div class="play-panel" role="tabpanel" data-panel="fitness" tabindex="0" hidden>
        <svg class="play-scene" viewBox="0 0 400 200" role="img" aria-label="A dumbbell illustration / 健身小插画">
          <path class="scene-line" d="M78 172H322M118 180H283" />
          <g data-weight>
            <path class="weight-bar" d="M124 128H276" />
            <g class="weight"><rect x="113" y="102" width="17" height="52" rx="4" /><rect x="132" y="91" width="23" height="74" rx="4" /><rect x="245" y="91" width="23" height="74" rx="4" /><rect x="270" y="102" width="17" height="52" rx="4" /></g>
            <path class="weight-marks" d="M142 101V155M257 101V155" />
          </g>
        </svg>
        <p class="play-caption" data-en="Trying a new rhythm, one rep at a time." data-zh="慢慢来，试着找到新的节奏。">Trying a new rhythm, one rep at a time.</p>
      </div>
      <div class="play-panel play-panel-hiking" role="tabpanel" data-panel="hiking" tabindex="0" hidden>
        <svg class="play-scene" viewBox="0 0 400 200" role="img" aria-label="A little mountain trail / 一条小小的山径">
          <g transform="translate(20 20)">
            <circle class="hike-sun" cx="282" cy="30" r="12" />
            <path class="hike-ridge-back" d="M0 112Q30 100 58 67T105 89Q142 58 167 34Q177 20 190 37L237 91Q262 50 282 67T360 105V160H0Z" />
            <path class="hike-ridge-front" d="M0 133Q39 107 76 117Q108 128 140 99Q171 73 210 100Q236 121 266 103Q310 80 360 120V160H0Z" />
            <path class="scene-line" d="M2 149Q55 119 104 137T204 128T358 142" />
            <path class="hike-route" data-hike-route d="M26 137C48 120 69 141 96 119S120 86 148 98S173 128 196 98S201 66 224 55S245 78 270 61S292 53 312 42" />
            <path class="hike-traveled" data-hike-traveled pathLength="100" />
            <path class="hike-flag" d="M312 42V23M312 23L325 27L312 31" />
            <g class="hike-walker" data-hiker transform="translate(26 137)">
              <ellipse class="hike-shadow" cy="2" rx="7" ry="2" />
              <circle cy="-16" r="3.5" />
              <path d="M0-11L-1-5M-1-5L-5 0M-1-5L4 0M0-10L5-7L8-9M0-10L-5-7" />
            </g>
          </g>
        </svg>
        <p class="play-caption" data-en="A little further, one step at a time." data-zh="一步一步，再走远一点。">A little further, one step at a time.</p>
      </div>
      <div class="play-controls">
        <button type="button" class="play-action" data-en="Take a shot" data-zh="投一个">Take a shot</button>
        <span class="play-feedback" role="status" aria-live="polite"></span>
      </div>`;
    var hikeRoute = host.querySelector('[data-hike-route]');
    host.querySelector('[data-hike-traveled]').setAttribute('d', hikeRoute.getAttribute('d'));

    var tabs = Array.from(host.querySelectorAll('[role="tab"]'));
    var panels = Array.from(host.querySelectorAll('[role="tabpanel"]'));
    var action = host.querySelector('.play-action');
    var feedback = host.querySelector('.play-feedback');
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    var current = 'basketball';
    var animations = [];
    var generation = 0;
    var actions = {
      basketball: ['Take a shot', '投一个'],
      games: ['Jump!', '跳一下'],
      fitness: ['One more rep', '举一下'],
      hiking: ['Take a walk', '走走看']
    };

    function reset() {
      generation += 1;
      animations.forEach(function (animation) { animation.cancel(); });
      animations = [];
      action.disabled = false;
      panels.forEach(function (panel) { panel.removeAttribute('aria-busy'); });
      label(feedback, '', '');
    }

    function select(tab) {
      reset();
      current = tab.dataset.choice;
      tabs.forEach(function (item) {
        var active = item === tab;
        item.setAttribute('aria-selected', String(active));
        item.tabIndex = active ? 0 : -1;
      });
      panels.forEach(function (panel) { panel.hidden = panel.dataset.panel !== current; });
      if (actions[current]) label(action, actions[current][0], actions[current][1]);
    }

    tabs.forEach(function (tab, i) {
      tab.id = prefix + tab.dataset.choice + '-tab';
      tab.setAttribute('aria-controls', prefix + tab.dataset.choice);
      panels[i].id = prefix + tab.dataset.choice;
      panels[i].setAttribute('aria-labelledby', tab.id);
      tab.addEventListener('click', function () { select(tab); });
      tab.addEventListener('keydown', function (event) {
        var target;
        if (event.key === 'ArrowRight') target = tabs[(i + 1) % tabs.length];
        if (event.key === 'ArrowLeft') target = tabs[(i + tabs.length - 1) % tabs.length];
        if (event.key === 'Home') target = tabs[0];
        if (event.key === 'End') target = tabs[tabs.length - 1];
        if (target) { event.preventDefault(); target.focus(); select(target); }
      });
    });

    function animate(selector, keyframes, options) {
      var animation = host.querySelector(selector).animate(keyframes, options);
      animations.push(animation);
    }

    action.addEventListener('click', function () {
      reset();
      var thisRun = generation;
      action.disabled = true;
      var panel = panels.find(function (item) { return !item.hidden; });
      panel.setAttribute('aria-busy', 'true');

      function finish() {
        if (generation !== thisRun) return;
        action.disabled = false;
        panel.removeAttribute('aria-busy');
        var message = {
          basketball: ['Nice shot!', '好球！'],
          games: ['Coin collected!', '收获一枚金币！'],
          fitness: ['One more small step.', '又往前了一小步。'],
          hiking: ['A little further.', '又走远了一点。']
        }[current];
        label(feedback, message[0], message[1]);
      }

      if (reducedMotion.matches || !Element.prototype.animate) { finish(); return; }
      if (current === 'basketball') {
        var frames = [];
        for (var i = 0; i <= 24; i += 1) {
          var t = i / 24;
          var x = (1-t)*(1-t)*84 + 2*(1-t)*t*177 + t*t*300;
          var y = (1-t)*(1-t)*146 + 2*(1-t)*t*(-38) + t*t*82;
          frames.push({transform: 'translate('+x+'px,'+y+'px) rotate('+(t*270)+'deg)', offset: t*0.65});
        }
        frames.push({transform:'translate(306px,158px) rotate(310deg)',offset:0.83}, {transform:'translate(329px,137px) rotate(345deg)',offset:0.92}, {transform:'translate(350px,158px) rotate(380deg)',offset:1});
        animate('[data-ball]', frames, {duration:1500, fill:'forwards', easing:'linear'});
        animate('[data-net]', [{transform:'translateY(0)'},{transform:'translateY(5px)'},{transform:'translateY(0)'}], {duration:350, delay:940, easing:'ease-out'});
      } else if (current === 'games') {
        animate('[data-player]', [{transform:'translate(76px,164px)',offset:0},{transform:'translate(139px,90px)',offset:0.35},{transform:'translate(226px,105px)',offset:0.67},{transform:'translate(285px,148px)',offset:1}], {duration:1000,fill:'forwards',easing:'linear'});
        animate('[data-coin]', [{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-12px)'}], {duration:250,delay:620,fill:'forwards',easing:'ease-out'});
      } else if (current === 'fitness') {
        animate('[data-weight]', [{transform:'translateY(0)'},{transform:'translateY(-45px)'},{transform:'translateY(-45px)'},{transform:'translateY(0)'}], {duration:1200,easing:'ease-in-out'});
      } else if (current === 'hiking') {
        var length = hikeRoute.getTotalLength();
        var steps = [];
        for (var step = 0; step <= 60; step += 1) {
          var point = hikeRoute.getPointAtLength(length * step / 60);
          steps.push({transform:'translate('+point.x+'px,'+point.y+'px)',offset:step/60});
        }
        animate('[data-hiker]', steps, {duration:2400,fill:'forwards',easing:'linear'});
        animate('[data-hike-traveled]', [{strokeDashoffset:100},{strokeDashoffset:0}], {duration:2400,fill:'forwards',easing:'linear'});
      }
      Promise.all(animations.map(function (animation) { return animation.finished.catch(function () {}); })).then(finish);
    });

    host.querySelectorAll('[data-en]').forEach(translate);
    document.addEventListener('site:languagechange', function () { host.querySelectorAll('[data-en]').forEach(translate); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) reset(); });
    if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', reset);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (entries) { if (!entries[0].isIntersecting) reset(); }).observe(host);
  });
})();
