const fhaData = {"2024": {"NY": [[82359.4, 5636], [72091.6, 1363], [21265.6, 414]], "VT": [[31403.6, 1654], [6686.6, 266], [2092, 60]], "NH": [[23993.7, 1929], [21462, 782], [11394, 302]], "ME": [[85186.1, 7853], [130727.6, 3774], [95944.1, 1268]], "MA": [[7740.6, 835], [9376.5, 366], [3641.5, 165]], "CT": [[2986.5, 360], [2777.9, 153], [1667.3, 71]], "RI": [[875.5, 104], [1109.9, 55], [911, 33]]}, "2025": {"NY": [[73640.2, 6921], [63458.5, 1879], [20677.8, 595]], "VT": [[14700.2, 1384], [8272.1, 362], [2195.4, 71]], "NH": [[24131.3, 2264], [31298.7, 993], [15219.8, 365]], "ME": [[96052.9, 8609], [167346.6, 4317], [133957.8, 1599]], "MA": [[17942.5, 1662], [13582.8, 462], [5480.6, 231]], "CT": [[7368.2, 757], [5690.9, 263], [2461.4, 98]], "RI": [[1265.8, 136], [1023.8, 49], [1109.5, 43]]}, "2026": {"NY": [[64436.1, 6299], [65891.6, 2169], [28638, 816]], "VT": [[12036.7, 1131], [7774.6, 344], [2248.7, 80]], "NH": [[43560.4, 3156], [36615.8, 1095], [18256.9, 426]], "ME": [[158855.1, 12289], [216932.1, 5143], [196341.7, 2180]], "MA": [[11413.7, 1217], [12220.5, 462], [6443.4, 271]], "CT": [[3808.4, 441], [3832.1, 213], [2432.9, 101]], "RI": [[965.5, 108], [990.7, 63], [1309, 53]]}};
const fhaCenters = {"NY": [-75.6, 42.95], "VT": [-72.75, 44.05], "NH": [-71.57, 43.55], "ME": [-69, 45.5], "MA": [-71.95, 42.29], "CT": [-72.78, 41.55], "RI": [-71.55, 41.66]};
const examples = {"2024": {"": ["NY", 2186.57, 19.9, -74.67347, 41.40665], "VT": ["VT", 178.38, 20.6, -71.66506, 44.9319], "ME": ["ME", 651.37, 24.3, -67.49506, 45.52797], "CT": ["CT", 121, 28.6, -72.25133, 41.91971], "MA": ["MA", 291.06, 25.2, -72.01645, 42.42235], "NY": ["NY", 2186.57, 19.9, -74.67347, 41.40665], "RI": ["RI", 184.39, 33.7, -71.5579, 41.55204], "NH": ["NH", 357.6, 19.8, -71.30384, 44.74896]}, "2025": {"": ["ME", 1125.66, 34.8, -68.27402, 46.28494], "VT": ["VT", 138.5, 25.4, -72.71254, 42.8675], "ME": ["ME", 1125.66, 34.8, -68.27402, 46.28494], "CT": ["CT", 321.43, 26.1, -72.25322, 41.91662], "MA": ["MA", 192.4, 35.5, -70.06123, 41.94826], "NY": ["NY", 469.9, 16.1, -74.64747, 41.59705], "RI": ["RI", 181.02, 33.4, -71.55795, 41.55204], "NH": ["NH", 254.83, 24, -71.03271, 43.77952]}, "2026": {"": ["ME", 2119.92, 16.9, -69.58491, 46.8867], "VT": ["VT", 240.3, 28.4, -71.81964, 44.86785], "ME": ["ME", 2119.92, 16.9, -69.58491, 46.8867], "CT": ["CT", 266.67, 22.6, -72.23927, 41.8826], "MA": ["MA", 269.29, 22.9, -70.67024, 41.82122], "NY": ["NY", 614.17, 23.1, -74.97877, 44.3201], "RI": ["RI", 184.96, 29.4, -71.55777, 41.55204], "NH": ["NH", 859.6, 15.8, -71.1121, 44.59783]}};
(() => {
  const panel = document.querySelector('#fha-panel');
  const area = panel.querySelector('select');
  const map = panel.querySelector('#fha-overview');
  const live = panel.querySelector('#fha-live');
  const toggle = panel.querySelector('#fha-switch');
  const link = document.querySelector('#fha-link');
  const base = link.href.split('?')[0];
  const fmt = value => Math.round(value).toLocaleString('en-US');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const token = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const ms = name => calm.matches ? 0 : Math.max(0, parseFloat(token(name)) || 0);
  const svg = map.querySelector('svg');
  const states = [...svg.querySelectorAll('[data-state]')];
  const labels = svg.querySelector('.fha-labels');
  const pin = svg.querySelector('#fha-pin');
  const legend = [...panel.querySelectorAll('.fha-key span')];
  const level = acres => [10000,50000,100000,250000].filter(v => acres >= v).length;
  const total = (y, s) => fhaData[y][s].reduce((a, [ac]) => a + ac, 0);
  let year = '2026', drawn = false;

  // Overlays above every state, so no neighbouring border cuts a line. None takes pointer events (.fha-map g, paths below).
  const NS = 'http://www.w3.org/2000/svg';
  const add = (tag, cls) => { const el = document.createElementNS(NS, tag); if (cls) el.setAttribute('class', cls); el.setAttribute('aria-hidden', 'true'); labels.before(el); return el; };
  const clip = add('clipPath'); clip.id = 'fha-was-clip'; clip.innerHTML = '<rect height="430"/>';
  const clipRect = clip.firstChild;
  const was = add('g', 'fha-was'); was.setAttribute('clip-path', 'url(#fha-was-clip)');
  const [matchHalo, match, outlineHalo, outline] = ['fha-match halo', 'fha-match', 'fha-outline halo', 'fha-outline'].map(c => { const p = add('path', c); p.style.pointerEvents = 'none'; return p; });
  const cursor = add('g', 'fha-cursor');
  cursor.innerHTML = '<line class="halo" y2="430"/><line y2="430"/><text x="-6" y="14" text-anchor="end"></text><text x="6" y="14"></text>';
  const [earlier, later] = cursor.querySelectorAll('text');
  labels.after(pin);
  const tip = document.createElement('p');
  tip.className = 'fha-tip';
  tip.setAttribute('aria-hidden', 'true');
  svg.after(tip);
  // The tip can be pointed at without closing, and a click on it selects the state it describes (WCAG 1.4.13).
  tip.addEventListener('pointerleave', e => { if (e.relatedTarget !== hovered) { hovered = null; emphasise(); } });
  tip.addEventListener('click', () => (focused || hovered)?.onclick());
  tip.addEventListener('mousedown', e => e.preventDefault()); // pressing it leaves keyboard focus on the state it names
  const outlineOf = d => { matchHalo.setAttribute('d', d); match.setAttribute('d', d); };

  // Year change: the earlier year always stays left of the line and the later year right of it, so the line sweeps
  // toward the earlier side. It runs only when a state changes class; nothing is interpolated.
  let sweep = 0, pinWait = null;
  function swipe(from, to) {
    cancelAnimationFrame(sweep);
    const duration = ms('--motion-visual');
    if (!duration) return was.replaceChildren();
    const toLater = to > from, W = 556, start = performance.now();
    earlier.textContent = toLater ? from : to;
    later.textContent = toLater ? to : from;
    const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; // --ease-in-out
    cursor.classList.add('on');
    // A year label fades out before the map's edge would cut it; it never crosses to the wrong side of the line.
    const wE = earlier.getComputedTextLength(), wL = later.getComputedTextLength();
    const room = space => Math.min(1, Math.max(0, space / 12));
    // The new year's example dot appears once the line has crossed the whole map.
    const fast = ms('--motion-fast');
    pinWait = pin.animate([{ opacity: 0 }, { opacity: 0, offset: duration / (duration + fast), easing: token('--ease-out') }, { opacity: 1 }], duration + fast);
    const frame = now => {
      const t = Math.min(1, (now - start) / duration), x = (toLater ? 1 - ease(t) : ease(t)) * W;
      clipRect.setAttribute('x', toLater ? 0 : x);
      clipRect.setAttribute('width', toLater ? x : W - x);
      cursor.setAttribute('transform', `translate(${x} 0)`);
      earlier.style.opacity = room(x - 6 - wE);
      later.style.opacity = room(W - x - 6 - wL);
      if (t < 1) sweep = requestAnimationFrame(frame);
      else { was.replaceChildren(); cursor.classList.remove('on'); }
    };
    frame(start);
  }

  // The selected state's outline is traced once, in screen pixels, because the stroke does not scale.
  function trace() {
    const path = states.find(p => p.dataset.state === area.value);
    const d = path ? path.getAttribute('d') : '';
    outline.setAttribute('d', d); outlineHalo.setAttribute('d', d);
    const duration = ms('--motion-visual');
    if (!path || !duration) return;
    const len = outline.getTotalLength() * svg.getScreenCTM().a;
    for (const p of [outlineHalo, outline]) p.animate({ strokeDasharray: [`${len} ${len}`, `${len} ${len}`], strokeDashoffset: [len, 0] }, { duration, easing: token('--ease-out') });
  }

  // Hover and keyboard focus are kept apart, so moving the mouse away never clears the focused state's outline.
  let hovered = null, focused = null, away = null; // away: the state whose tip Escape put away, until the tip would name another
  function emphasise() {
    const path = focused || hovered;
    if (path !== away) away = null;
    outlineOf(path ? path.getAttribute('d') : '');
    match.classList.toggle('kbd', !!focused);
    legend.forEach(s => s.classList.remove('on'));
    tip.classList.toggle('on', !!path && !away);
    if (!path) return;
    const s = path.dataset.state, acres = total(year, s);
    legend[level(acres)].classList.add('on');
    tip.textContent = `${area.querySelector(`option[value="${s}"]`).text}, ${year}: ${fmt(acres)} acres in disturbance patches`;
    const label = [...labels.querySelectorAll('text')].find(t => t.textContent === s);
    const at = new DOMPoint(+label.getAttribute('x'), +label.getAttribute('y') - 20).matrixTransform(svg.getScreenCTM());
    const box = tip.parentElement.getBoundingClientRect(), half = tip.offsetWidth / 2;
    tip.style.left = Math.min(Math.max(at.x - box.left, half), box.width - half) + 'px';
    tip.style.top = (at.y - box.top) + 'px';
  }
  // Pointing at a legend class outlines every state in it.
  legend.forEach((span, i) => {
    span.addEventListener('pointerenter', () => { legend.forEach(s => s.classList.toggle('on', s === span)); match.classList.remove('kbd'); outlineOf(states.filter(p => level(total(year, p.dataset.state)) === i).map(p => p.getAttribute('d')).join(' ')); });
    span.addEventListener('pointerleave', emphasise);
  });

  const note = document.createElement('p');
  note.className = 'fha-live-note';
  note.innerHTML = '<span></span> If it does not appear, <a class="link" target="_blank" rel="noopener">open it in a new tab</a>.';
  // Screen readers announce a status region only if it was already on the page when its text changes.
  const status = document.createElement('span');
  status.className = 'sr-only';
  status.setAttribute('role', 'status');
  toggle.after(status);

  function draw(patch = false) {
    const state = area.value;
    panel.querySelector("#area-name").textContent = area.selectedOptions[0].text;
    const rows = fhaData[year];
    const totals = [0,0,0];
    let count = 0;
    panel.querySelectorAll('[data-year]').forEach(b => b.setAttribute('aria-pressed', b.dataset.year === year));
    states.forEach(path => {
      const key = path.dataset.state;
      const acres = rows[key].reduce((acc,[ac,n],i) => {
        if (!state || state === key) { totals[i] += ac; count += n; }
        return acc + ac;
      },0);
      path.setAttribute('class','level' + level(acres));
      path.setAttribute('aria-pressed',key === state);
    });
    const sum = totals.reduce((a,b) => a+b);
    const bars = totals.map((v,i) => `<div class="fha-row"><span>${['Moderate','High','Very high'][i]}</span><b>${fmt(v)} ac</b><meter min="0" max="${sum}" value="${v}" aria-label="${['Moderate','High','Very high'][i]} tier share"></meter></div>`).join('');
    const result = panel.querySelector('#fha-result');
    result.innerHTML = `<p class="fha-scope">${area.selectedOptions[0].text}, ${year}</p><h3>${fmt(sum)} acres</h3><p>in ${fmt(count)} disturbance patches</p>${bars}`;
    const [x,y] = fhaCenters[state] || [-73.355,44.295];
    const zoom = {NY:5.8,ME:6,VT:7,NH:7,MA:7,CT:7.5,RI:8};
    link.href = base + '?year=' + year + (state ? '&area='+state : '') + '#map=' + (zoom[state] || 5.94) + '/' + y + '/' + x;
    const [code,acres,deficit,lon,lat] = examples[year][state];
    pin.setAttribute('cx',(lon+80.45)*40);
    pin.setAttribute('cy',(47.9-lat)*55);
    map.querySelector('#fha-example b').textContent = 'Example patch in ' + area.querySelector(`option[value="${code}"]`).text + ': ' + fmt(acres) + ' acres';
    map.querySelector('#fha-example p').textContent = 'Average greenness was '+deficit.toFixed(1)+'% below normal.';
    if (patch) link.hash = 'map=11/'+lat+'/'+lon;
    // New figures replace the old by a short fade, never a count-up; the example dot fades in where it lands.
    if (drawn && !map.hidden) {
      result.animate({ opacity: [.3, 1] }, { duration: ms('--motion-standard'), easing: token('--ease-out') });
      if (!cursor.classList.contains('on')) { pinWait?.cancel(); pin.animate({ opacity: [0, 1] }, { duration: ms('--motion-fast'), easing: token('--ease-out') }); } // mid-sweep, the sweep shows it
    }
    if (!live.hidden) {
      const frame = document.createElement('iframe');
      frame.title = 'FEMC Forest Health Atlas remote sensing map';
      frame.src = link.href;
      frame.allowFullscreen = true;
      const loading = note.firstChild;
      note.lastElementChild.href = link.href;
      live.replaceChildren(note, frame);
      loading.textContent = status.textContent = 'Loading the live Atlas from uvm.edu…';
      frame.addEventListener('load', () => { loading.textContent = status.textContent = ''; }, { once: true });
    }
    drawn = true;
    emphasise();
  }
  area.onchange = () => { draw(); trace(); };
  panel.querySelectorAll('[data-year]').forEach(b => b.onclick = () => {
    if (year === b.dataset.year) return;
    const from = year, to = b.dataset.year;
    const changed = !map.hidden && states.some(p => p.getAttribute('class') !== 'level' + level(total(to, p.dataset.state)));
    cancelAnimationFrame(sweep);
    pinWait?.cancel();
    cursor.classList.remove('on');
    // The previous year's map, kept on one side of the line while it sweeps.
    was.replaceChildren(...(changed ? states.map(p => { const c = document.createElementNS(NS, 'path'); c.setAttribute('d', p.getAttribute('d')); c.setAttribute('class', p.getAttribute('class')); return c; }) : []));
    year = to;
    draw();
    if (changed) swipe(from, to);
  });
  states.forEach(path => {
    path.onclick = () => { area.value = area.value === path.dataset.state ? '' : path.dataset.state; draw(); trace(); };
    path.onkeydown = e => {
      if (focused !== path && path.matches(':focus-visible')) { focused = path; emphasise(); } // a key after a click or tap
      if (['Enter',' '].includes(e.key)) { e.preventDefault(); path.onclick(); }
    };
    // A tap already updates the figures beside the map, so only a mouse or keyboard focus gets the tooltip. It waits for
    // a real move: the pointerenter a browser sends when the page scrolls under a resting mouse is not enough.
    path.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && hovered !== path) { hovered = path; emphasise(); } });
    path.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && e.relatedTarget !== tip) { hovered = null; emphasise(); } });
    path.addEventListener('focus', () => { if (path.matches(':focus-visible')) { focused = path; emphasise(); } });
    path.addEventListener('blur', () => { focused = null; emphasise(); });
  });
  map.querySelector('#fha-example button').onclick = () => {
    openView(true);
    toggle.focus({preventScroll:true});
    panel.scrollIntoView({block:'start'});
  };
  toggle.onclick = () => openView(false);
  // Escape puts the tip away until it would name another state (WCAG 1.4.13); the outline and the keyboard focus stay.
  addEventListener('keydown', e => { if (e.key === 'Escape' && tip.classList.contains('on')) { away = focused || hovered; emphasise(); } });
  function openView(patch) {
    live.hidden = !live.hidden;
    map.hidden = !live.hidden;
    toggle.textContent = live.hidden ? 'Load live Atlas' : 'Back to overview';
    live.replaceChildren();
    status.textContent = '';
    draw(patch);
  };
  draw();
  panel.hidden = false;
})();
