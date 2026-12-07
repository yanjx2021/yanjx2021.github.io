/* Explore offline maps, open a memory, or replay a journey at your own pace. */
(function () {
  var data = window.JUNXI_TRAVEL;
  var geometry = window.JUNXI_TRAVEL_GEOMETRY;
  var root = document.querySelector('[data-travel]');
  if (!data || !geometry || !root) return;
  var svg = root.querySelector('.map-viewport');
  var mapImage = svg.querySelector('image');
  var mapImageUrl = new URL(mapImage.getAttribute('href'), document.baseURI);
  var regions = root.querySelector('.map-regions');
  var areas = root.querySelector('.map-areas');
  var paths = root.querySelector('.map-routes');
  var pins = root.querySelector('.map-pins');
  var labels = root.querySelector('.map-labels');
  var select = root.querySelector('#trip-select');
  var detail = root.querySelector('.trip-detail');
  var peek = root.querySelector('.map-peek');
  var trace = root.querySelector('.route-trace');
  var traveler = root.querySelector('.route-traveler');
  var progressInput = root.querySelector('#route-progress');
  var playButton = root.querySelector('.journey-play');
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var year = 'all', tripId = '', country = 'china', selectedPlace = '', hoveredPlace = '';
  var view = { x: 0, y: 0, w: 820, h: 620 };
  var colors = { 2023: '#426d94', 2024: '#38796e', 2025: '#a97432' };
  var ns = 'http://www.w3.org/2000/svg';
  var drag = null, suppressClick = false, zoomFrame = 0, playFrame = 0;
  var playing = false, progress = 0, routeLength = 0, stopDistances = [], currentStop = -1;
  var peekState = null, notesOpen = false;

  function lang() { return document.documentElement.lang === 'zh-CN' ? 'zh' : 'en'; }
  function t(pair) { return pair[lang()]; }
  function say(en, zh) { return lang() === 'zh' ? zh : en; }
  function label(el, en, zh) { el.dataset.en = en; el.dataset.zh = zh; el.textContent = say(en, zh); }
  function node(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }
  function button(text, action, className) {
    var el = node('button', className, text); el.type = 'button';
    el.addEventListener('click', action); return el;
  }
  function shape(tag, attrs) {
    var el = document.createElementNS(ns, tag);
    Object.keys(attrs).forEach(function (key) { el.setAttribute(key, attrs[key]); });
    return el;
  }
  function activate(el, action) {
    el.addEventListener('click', function () { if (!suppressClick) action(); });
    el.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); action(); }
    });
  }
  function location(id) { return geometry[data.places[id].map].points[id]; }
  function filtered() { return data.trips.filter(function (trip) { return year === 'all' || String(trip.year) === year; }); }
  function activeTrip() { return data.trips.find(function (trip) { return trip.id === tripId; }); }
  function shownTrips() { var trip = activeTrip(); return (trip ? [trip] : filtered()).filter(function (item) { return item.map === country; }); }
  function hasConnections() { return year === 'all' && country === 'china'; }
  function footprintPlaces() {
    var result = new Map();
    filtered().filter(function (trip) { return trip.map === country; }).forEach(function (trip) {
      trip.route.forEach(function (id) { result.set(id, colors[trip.year]); });
    });
    if (hasConnections()) data.connections.forEach(function (group) {
      group.places.forEach(function (id) { if (!result.has(id)) result.set(id, '#725985'); });
    });
    return result;
  }
  function unitScale() {
    var rect = svg.getBoundingClientRect();
    return 1 / Math.max(0.01, Math.min(rect.width / view.w, rect.height / view.h));
  }
  function constrain(next) {
    return { x: Math.max(0, Math.min(820 - next.w, next.x)), y: Math.max(0, Math.min(620 - next.h, next.y)), w: next.w, h: next.h };
  }
  function applyView() {
    view = constrain(view);
    svg.setAttribute('viewBox', [view.x, view.y, view.w, view.h].join(' '));
    svg.style.touchAction = view.w < 819 ? 'none' : 'pan-y';
    var scale = unitScale();
    pins.querySelectorAll('.pin-core').forEach(function (el) { el.setAttribute('r', 4.6 * scale); });
    pins.querySelectorAll('.pin-hit').forEach(function (el) { el.setAttribute('r', 13 * scale); });
    pins.querySelectorAll('.pin-ring').forEach(function (el) { el.setAttribute('r', 8.5 * scale); });
    traveler.setAttribute('r', 6 * scale);
    trace.style.strokeWidth = String(3.5 * scale);
    root.querySelector('[data-zoom="in"]').disabled = view.w <= 103;
    root.querySelector('[data-zoom="out"]').disabled = view.w >= 819;
    drawLabel();
  }
  function moveView(next, animate) {
    cancelAnimationFrame(zoomFrame); next = constrain(next);
    if (!animate || reducedMotion.matches) { view = next; applyView(); return; }
    var start = Object.assign({}, view), time = performance.now();
    function frame(now) {
      var fraction = Math.min(1, (now - time) / 360), eased = 1 - Math.pow(1 - fraction, 3);
      ['x', 'y', 'w', 'h'].forEach(function (key) { view[key] = start[key] + (next[key] - start[key]) * eased; });
      applyView();
      if (fraction < 1) zoomFrame = requestAnimationFrame(frame);
    }
    zoomFrame = requestAnimationFrame(frame);
  }
  function resetView() { moveView({ x: 0, y: 0, w: 820, h: 620 }, true); }
  function zoom(factor) {
    var w = Math.max(102.5, Math.min(820, view.w * factor)), h = w * 620 / 820;
    moveView({ x: view.x + (view.w - w) / 2, y: view.y + (view.h - h) / 2, w: w, h: h }, true);
  }
  function fitBounds(minx, miny, maxx, maxy) {
    var w = Math.min(820, Math.max(120, maxx - minx + 60, (maxy - miny + 60) * 820 / 620));
    moveView({ x: (minx + maxx - w) / 2, y: (miny + maxy - w * 620 / 820) / 2, w: w, h: w * 620 / 820 }, true);
  }
  function focusRoute() {
    var trip = activeTrip(), ids = trip ? trip.route : Array.from(footprintPlaces().keys());
    if (!ids.length) return;
    var xs = ids.map(function (id) { return location(id).point[0]; });
    var ys = ids.map(function (id) { return location(id).point[1]; });
    fitBounds(Math.min.apply(null, xs), Math.min.apply(null, ys), Math.max.apply(null, xs), Math.max.apply(null, ys));
  }
  function drawLabel() {
    labels.replaceChildren();
    var id = hoveredPlace || selectedPlace, place = data.places[id];
    if (!place || place.map !== country) return;
    var point = location(id).point, scale = unitScale();
    var text = shape('text', { x: point[0], y: point[1] - 15 * scale, class: 'map-label', 'font-size': 13 * scale, 'stroke-width': 3 * scale });
    text.textContent = t(place); labels.appendChild(text);
    var bounds = text.getBBox(), margin = 8 * scale;
    if (bounds.x < view.x + margin) text.setAttribute('x', point[0] + view.x + margin - bounds.x);
    if (bounds.x + bounds.width > view.x + view.w - margin) text.setAttribute('x', point[0] + view.x + view.w - margin - bounds.x - bounds.width);
  }
  function announce(text) { root.querySelector('.map-selection').textContent = text; }
  function markPlace(id) {
    selectedPlace = id;
    pins.querySelectorAll('[data-place]').forEach(function (el) { el.setAttribute('aria-pressed', String(el.dataset.place === id)); });
    drawLabel();
  }
  function closePeek(returnFocus) {
    var oldState = peekState;
    peekState = null; peek.hidden = true;
    regions.querySelectorAll('path').forEach(function (el) { el.setAttribute('aria-pressed', 'false'); });
    if (returnFocus && oldState) {
      var target = root.querySelector(oldState.type === 'place' ? '.map-pin[data-place="' + oldState.id + '"]' : '[data-region="' + oldState.id + '"]');
      if (target) target.focus({ preventScroll: true });
    }
  }
  function renderPeek() {
    peek.replaceChildren(); peek.hidden = !peekState;
    if (!peekState) return;
    var close = button('×', function () { closePeek(true); }, 'peek-close');
    close.setAttribute('aria-label', say('Close place details', '关闭地点详情')); peek.appendChild(close);
    if (peekState.type === 'region') {
      var code = peekState.id;
      peek.appendChild(node('h3', '', t(data.regions[country][code])));
      var places = node('div', 'peek-places');
      footprintPlaces().forEach(function (color, id) {
        if (String(location(id).region) === code) places.appendChild(button(t(data.places[id]), function () { choosePlace(id); }));
      });
      peek.appendChild(places);
    } else {
      var id = peekState.id, place = data.places[id];
      peek.appendChild(node('h3', '', t(place)));
      if (place.note && year === 'all') peek.appendChild(node('p', 'peek-note', t(place.note)));
      filtered().filter(function (trip) { return trip.route.includes(id); }).forEach(function (trip) {
        peek.appendChild(button(trip.year + ' · ' + t(trip.title) + ' →', function () { chooseTrip(trip.id); }, 'peek-trip'));
      });
    }
  }
  function choosePlace(id) {
    pausePlayback(); hoveredPlace = ''; markPlace(id);
    peekState = { type: 'place', id: id }; renderPeek();
    announce(t(data.places[id]) + (data.places[id].note && year === 'all' ? ' · ' + t(data.places[id].note) : ''));
    var point = location(id).point;
    if (point[0] < view.x || point[0] > view.x + view.w || point[1] < view.y || point[1] > view.y + view.h) {
      moveView({ x: point[0] - view.w / 2, y: point[1] - view.h / 2, w: view.w, h: view.h }, true);
    }
  }
  function chooseRegion(code, path) {
    pausePlayback(); hoveredPlace = ''; markPlace('');
    peekState = { type: 'region', id: code }; renderPeek();
    regions.querySelectorAll('path').forEach(function (el) { el.setAttribute('aria-pressed', String(el.dataset.region === code)); });
    var bounds = path.getBBox(); fitBounds(bounds.x, bounds.y, bounds.x + bounds.width, bounds.y + bounds.height);
    announce(t(data.regions[country][code]));
  }
  function routePath(trip) { return trip.route.map(function (id, index) { return (index ? 'L' : 'M') + location(id).point.join(' '); }).join(' '); }
  function drawMap() {
    regions.replaceChildren(); areas.replaceChildren(); paths.replaceChildren(); pins.replaceChildren(); labels.replaceChildren();
    root.dataset.map = country;
    var mapFile = country === 'china' ? 'china.svg' : 'brazil-map.svg';
    mapImage.setAttribute('href', new URL(mapFile, mapImageUrl).href);
    var places = footprintPlaces(), regionIds = new Set(), areaIds = new Set(), trip = activeTrip();
    places.forEach(function (color, id) {
      var point = location(id);
      if (point.region) regionIds.add(String(point.region));
      if (point.area) areaIds.add(point.area);
    });
    regionIds.forEach(function (code) {
      var d = geometry[country].regions[code];
      if (!d) return;
      var path = shape('path', { d: d, 'data-region': code, tabindex: 0, role: 'button', 'aria-label': t(data.regions[country][code]), 'aria-pressed': String(!!peekState && peekState.type === 'region' && peekState.id === code) });
      activate(path, function () { chooseRegion(code, path); }); regions.appendChild(path);
    });
    areaIds.forEach(function (code) {
      var d = geometry[country].areas[code];
      if (d) areas.appendChild(shape('path', { d: d, 'data-area': code }));
    });
    shownTrips().forEach(function (item) {
      if (item.route.length < 2) return;
      var d = routePath(item);
      var group = shape('g', { class: 'map-journey', 'data-trip': item.id, tabindex: 0, role: 'button', 'aria-label': item.year + ' · ' + t(item.title) });
      group.appendChild(shape('path', { d: d, class: 'route-hit' }));
      group.appendChild(shape('path', { d: d, class: 'map-route', stroke: colors[item.year] }));
      activate(group, function () { chooseTrip(item.id); }); paths.appendChild(group);
    });
    places.forEach(function (color, id) {
      var point = location(id).point;
      var pin = shape('g', { transform: 'translate(' + point.join(' ') + ')', class: 'map-pin' + (trip && !trip.route.includes(id) ? ' is-context' : ''), tabindex: 0, role: 'button', 'aria-label': t(data.places[id]), 'aria-pressed': String(selectedPlace === id), 'data-place': id });
      pin.appendChild(shape('circle', { class: 'pin-hit', r: 13 }));
      pin.appendChild(shape('circle', { class: 'pin-ring', r: 8.5 }));
      pin.appendChild(shape('circle', { class: 'pin-core', r: 4.6, fill: color }));
      activate(pin, function () { choosePlace(id); });
      ['pointerenter', 'focus'].forEach(function (event) { pin.addEventListener(event, function () { hoveredPlace = id; drawLabel(); }); });
      ['pointerleave', 'blur'].forEach(function (event) { pin.addEventListener(event, function () { hoveredPlace = ''; drawLabel(); }); });
      pins.appendChild(pin);
    });
    trace.setAttribute('d', trip ? routePath(trip) : '');
    trace.setAttribute('pathLength', 100);
    routeLength = trip && trip.route.length > 1 ? trace.getTotalLength() : 0;
    stopDistances = [0];
    if (trip) trip.route.slice(1).forEach(function (id, i) {
      var a = location(trip.route[i]).point, b = location(id).point;
      stopDistances.push(stopDistances[i] + Math.hypot(b[0] - a[0], b[1] - a[1]));
    });
    applyView(); paintProgress();
  }
  function chooseTrip(id) {
    var previousCountry = country;
    pausePlayback(); cancelAnimationFrame(zoomFrame); closePeek();
    tripId = id; selectedPlace = ''; hoveredPlace = ''; progress = 0; currentStop = -1; notesOpen = false;
    var trip = activeTrip(); country = trip ? trip.map : 'china';
    if (country !== previousCountry || !trip) view = { x: 0, y: 0, w: 820, h: 620 };
    render();
    if (trip) { focusRoute(); announce(t(trip.title) + ' · ' + t(trip.date)); }
    if (country !== previousCountry && window.matchMedia('(max-width: 736px)').matches) {
      root.querySelector('.travel-map').scrollIntoView({ block: 'start', behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    }
  }
  function renderDetail() {
    detail.replaceChildren();
    var trip = activeTrip(); detail.hidden = !trip;
    if (!trip) return;
    var heading = node('div', 'trip-heading');
    heading.appendChild(node('h2', '', t(trip.title)));
    heading.appendChild(node('p', 'trip-date', t(trip.date))); detail.appendChild(heading);
    var stops = node('ol', 'route-stops');
    stops.setAttribute('aria-label', say('Stops along the way', '沿途的几站'));
    trip.route.forEach(function (id, index) {
      var li = node('li');
      var stop = button(t(data.places[id]), function () {
        pausePlayback(); closePeek(); hoveredPlace = '';
        progress = routeLength ? Math.min(1, stopDistances[index] / routeLength) : 1;
        paintProgress(); markPlace(id); announce(t(data.places[id]));
      });
      stop.dataset.stop = index; stop.dataset.place = id; li.appendChild(stop); stops.appendChild(li);
    });
    detail.appendChild(stops);
    var notes = node('details', 'trip-notes'); notes.open = notesOpen;
    notes.addEventListener('toggle', function () { if (notes.isConnected) notesOpen = notes.open; });
    notes.appendChild(node('summary', '', say('Journey notes', '这段旅程的小记')));
    notes.appendChild(node('p', '', t(trip.summary)));
    notes.appendChild(node('p', 'trip-highlights', trip.highlights.map(t).join(' · ')));
    detail.appendChild(notes);
  }
  function paintProgress() {
    var trip = activeTrip();
    root.querySelector('.route-scrubber').hidden = !trip;
    root.querySelector('.map-playback').style.display = trip ? '' : 'none';
    progressInput.value = Math.round(progress * 100);
    trace.style.strokeDashoffset = String(100 - progress * 100);
    traveler.toggleAttribute('hidden', !trip);
    if (trip) {
      var point = routeLength ? trace.getPointAtLength(routeLength * progress) : { x: location(trip.route[0]).point[0], y: location(trip.route[0]).point[1] };
      traveler.setAttribute('cx', point.x); traveler.setAttribute('cy', point.y);
      var distance = routeLength * progress, index = 0;
      stopDistances.forEach(function (value, i) { if (value <= distance + 0.01) index = i; });
      if (index !== currentStop) { currentStop = index; markPlace(trip.route[index]); }
      detail.querySelectorAll('[data-stop]').forEach(function (el) {
        if (Number(el.dataset.stop) === index) el.setAttribute('aria-current', 'step');
        else el.removeAttribute('aria-current');
      });
      root.querySelector('.route-play-status').textContent = index + 1 + ' / ' + trip.route.length + ' · ' + t(data.places[trip.route[index]]);
      progressInput.setAttribute('aria-valuetext', Math.round(progress * 100) + '% · ' + t(data.places[trip.route[index]]));
    } else root.querySelector('.route-play-status').textContent = '';
    playButton.setAttribute('aria-pressed', String(playing));
    label(playButton, playing ? 'Pause' : progress >= 1 ? 'Replay' : progress > 0 ? 'Resume' : 'Play a journey', playing ? '暂停' : progress >= 1 ? '再走一遍' : progress > 0 ? '继续' : '播放行程');
  }
  function pausePlayback() {
    cancelAnimationFrame(playFrame); playing = false;
    if (!root.querySelector('.travel-layout').hidden) paintProgress();
  }
  function playJourney() {
    if (playing) { pausePlayback(); return; }
    if (!activeTrip()) { var first = filtered().find(function (trip) { return trip.map === country; }); if (!first) return; chooseTrip(first.id); }
    closePeek(); hoveredPlace = '';
    var bounds = svg.getBoundingClientRect();
    if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) svg.scrollIntoView({ block: 'center', behavior: 'auto' });
    if (progress >= 1) progress = 0;
    var trip = activeTrip();
    if (reducedMotion.matches) { progress = 1; paintProgress(); announce(t(trip.title) + ' · ' + say('Journey complete', '已到达终点')); return; }
    playing = true; paintProgress();
    var duration = trip.route.length === 1 ? 1100 : Math.min(6000, 1800 + 850 * (trip.route.length - 1));
    var started = performance.now() - progress * duration;
    function frame(now) {
      if (!playing) return;
      progress = Math.min(1, (now - started) / duration); paintProgress();
      if (progress < 1) playFrame = requestAnimationFrame(frame);
      else { pausePlayback(); announce(t(trip.title) + ' · ' + say('Journey complete', '已到达终点')); }
    }
    playFrame = requestAnimationFrame(frame);
  }
  function stepJourney(direction) {
    var trips = filtered(), index = trips.findIndex(function (trip) { return trip.id === tripId; });
    if (index < 0) index = direction > 0 ? -1 : trips.length;
    var next = trips[index + direction]; if (next) chooseTrip(next.id);
  }
  function render() {
    select.replaceChildren(node('option', '', say('All journeys · choose a route', '全部行程 · 选一段旅程'))); select.firstChild.value = '';
    filtered().forEach(function (trip) {
      var option = node('option', '', trip.year + ' · ' + t(trip.title)); option.value = trip.id; select.appendChild(option);
    });
    select.value = tripId;
    var places = new Set(filtered().flatMap(function (trip) { return trip.route; }));
    if (year === 'all') data.connections.forEach(function (group) { group.places.forEach(function (id) { places.add(id); }); });
    root.querySelector('.travel-count').textContent = say(filtered().length + ' journeys · ' + places.size + ' places', filtered().length + ' 段行程 · ' + places.size + ' 个地点');
    root.querySelectorAll('[data-year]').forEach(function (el) { el.setAttribute('aria-pressed', String(el.dataset.year === year)); });
    root.querySelectorAll('.map-countries [data-map]').forEach(function (el) {
      el.setAttribute('aria-pressed', String(el.dataset.map === country));
      el.disabled = el.dataset.map === 'brazil' && !filtered().some(function (trip) { return trip.map === 'brazil'; });
    });
    var routeYears = new Set(shownTrips().map(function (trip) { return String(trip.year); }));
    root.querySelectorAll('[data-legend-year]').forEach(function (item) { item.hidden = !routeYears.has(item.dataset.legendYear); });
    root.querySelector('[data-legend-connections]').hidden = !hasConnections();
    label(root.querySelector('.map-heading'), country === 'china' ? 'ACROSS CHINA' : 'ACROSS BRAZIL', country === 'china' ? '中国足迹' : '巴西足迹');
    label(root.querySelector('#map-title'), country === 'china' ? 'Places in China' : 'Places in Brazil', country === 'china' ? '中国的旅行与生活地点' : '巴西的旅行地点');
    label(root.querySelector('.province-legend'), country === 'china' ? 'Visited provinces' : 'Visited states', country === 'china' ? '省级足迹' : '到过的州');
    root.querySelector('.area-legend').hidden = country !== 'china';
    var trips = filtered(), index = trips.findIndex(function (trip) { return trip.id === tripId; });
    root.querySelector('.journey-previous').disabled = index === 0;
    root.querySelector('.journey-next').disabled = index === trips.length - 1;
    renderDetail(); drawMap(); renderPeek();
  }
  root.querySelectorAll('[data-year]').forEach(function (el) { el.addEventListener('click', function () { year = el.dataset.year; chooseTrip(''); }); });
  root.querySelectorAll('.map-countries [data-map]').forEach(function (el) {
    el.addEventListener('click', function () {
      var trip = filtered().find(function (item) { return item.map === el.dataset.map; });
      if (el.dataset.map !== 'china' && !trip) return;
      chooseTrip(el.dataset.map === 'china' ? '' : trip.id);
    });
  });
  select.addEventListener('change', function () { chooseTrip(select.value); });
  root.querySelector('[data-zoom="in"]').addEventListener('click', function () { zoom(0.65); });
  root.querySelector('[data-zoom="out"]').addEventListener('click', function () { zoom(1 / 0.65); });
  root.querySelector('.map-reset').addEventListener('click', function () { closePeek(); resetView(); });
  root.querySelector('.map-focus').addEventListener('click', function () { closePeek(); focusRoute(); });
  root.querySelector('.journey-previous').addEventListener('click', function () { stepJourney(-1); });
  root.querySelector('.journey-next').addEventListener('click', function () { stepJourney(1); });
  playButton.addEventListener('click', playJourney);
  progressInput.addEventListener('input', function () {
    var next = Number(progressInput.value) / 100;
    pausePlayback(); closePeek(); hoveredPlace = ''; progress = next; paintProgress();
  });
  root.addEventListener('keydown', function (event) { if (event.key === 'Escape' && peekState) closePeek(true); });
  svg.addEventListener('keydown', function (event) {
    if (event.target !== svg) return;
    if (event.key === '+' || event.key === '=') { event.preventDefault(); zoom(0.65); }
    if (event.key === '-') { event.preventDefault(); zoom(1 / 0.65); }
    if (event.key === '0') { event.preventDefault(); resetView(); }
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
      event.preventDefault(); cancelAnimationFrame(zoomFrame);
      view.x += (event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0) * view.w * 0.1;
      view.y += (event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0) * view.h * 0.1;
      applyView();
    }
  });
  svg.addEventListener('pointerdown', function (event) {
    if (event.button !== 0 || event.target.closest('.map-pin') || view.w >= 819) return;
    cancelAnimationFrame(zoomFrame);
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, vx: view.x, vy: view.y, scale: unitScale(), moved: false };
  });
  svg.addEventListener('pointermove', function (event) {
    if (!drag || drag.id !== event.pointerId) return;
    var dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 4) return;
    drag.moved = true; svg.setPointerCapture(event.pointerId); svg.classList.add('is-dragging');
    view.x = drag.vx - dx * drag.scale; view.y = drag.vy - dy * drag.scale; applyView();
  });
  function endDrag() {
    if (drag && drag.moved) { suppressClick = true; setTimeout(function () { suppressClick = false; }, 0); }
    drag = null; svg.classList.remove('is-dragging');
  }
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (event) { svg.addEventListener(event, endDrag); });
  document.addEventListener('site:languagechange', render);
  window.addEventListener('resize', applyView);
  document.addEventListener('visibilitychange', function () { if (document.hidden) pausePlayback(); });
  reducedMotion.addEventListener('change', function () { pausePlayback(); cancelAnimationFrame(zoomFrame); applyView(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (entries) {
    if (!entries[0].isIntersecting) pausePlayback();
  }, { threshold: 0 }).observe(svg);
  root.querySelector('.travel-filters').hidden = false;
  root.querySelector('.travel-layout').hidden = false;
  paths.removeAttribute('aria-hidden');
  render();
})();
