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
  let year = '2026';
  function draw(patch = false) {
    const state = area.value;
    panel.querySelector("#area-name").textContent = area.selectedOptions[0].text;
    const rows = fhaData[year];
    const totals = [0,0,0];
    let count = 0;
    panel.querySelectorAll('[data-year]').forEach(b => b.setAttribute('aria-pressed', b.dataset.year === year));
    map.querySelectorAll('[data-state]').forEach(path => {
      const key = path.dataset.state;
      const acres = rows[key].reduce((acc,[ac,n],i) => {
        if (!state || state === key) { totals[i] += ac; count += n; }
        return acc + ac;
      },0);
      path.setAttribute('class','level' + [10000,50000,100000,250000].filter(v => acres >= v).length);
      path.setAttribute('aria-pressed',key === state);
    });
    const sum = totals.reduce((a,b) => a+b);
    const bars = totals.map((v,i) => `<div class="fha-row"><span>${['Moderate','High','Very high'][i]}</span><b>${fmt(v)} ac</b><meter min="0" max="${sum}" value="${v}" aria-label="${['Moderate','High','Very high'][i]} tier share"></meter></div>`).join('');
    panel.querySelector('#fha-result').innerHTML = `<p class="fha-scope">${area.selectedOptions[0].text}, ${year}</p><h3>${fmt(sum)} acres</h3><p>in ${fmt(count)} disturbance patches</p>${bars}`;
    const [x,y] = fhaCenters[state] || [-73.355,44.295];
    const zoom = {NY:5.8,ME:6,VT:7,NH:7,MA:7,CT:7.5,RI:8};
    link.href = base + '?year=' + year + (state ? '&area='+state : '') + '#map=' + (zoom[state] || 5.94) + '/' + y + '/' + x;
    const [code,acres,deficit,lon,lat] = examples[year][state];
    const pin = map.querySelector('#fha-pin');
    pin.setAttribute('cx',(lon+80.45)*40);
    pin.setAttribute('cy',(47.9-lat)*55);
    map.querySelector('#fha-example b').textContent = 'Example patch in ' + area.querySelector(`option[value="${code}"]`).text + ': ' + fmt(acres) + ' acres';
    map.querySelector('#fha-example p').textContent = 'Average greenness was '+deficit.toFixed(1)+'% below normal.';
    if (patch) link.hash = 'map=11/'+lat+'/'+lon;
    if (!live.hidden) {
      const frame = document.createElement('iframe');
      frame.title = 'FEMC Forest Health Atlas remote sensing map';
      frame.src = link.href;
      frame.allowFullscreen = true;
      live.replaceChildren(frame);
    }
  }
  area.onchange = () => draw();
  panel.querySelectorAll('[data-year]').forEach(b => b.onclick = () => {
    if (year !== b.dataset.year) { year = b.dataset.year; draw(); }
  });
  map.querySelectorAll('[data-state]').forEach(path => {
    path.onclick = () => { area.value = area.value === path.dataset.state ? '' : path.dataset.state; draw(); };
    path.onkeydown = e => { if (['Enter',' '].includes(e.key)) { e.preventDefault(); path.onclick(); } };
  });
  map.querySelector('#fha-example button').onclick = () => {
    openView(true);
    toggle.focus({preventScroll:true});
    panel.scrollIntoView({block:'start'});
  };
  toggle.onclick = () => openView(false);
  function openView(patch) {
    live.hidden = !live.hidden;
    map.hidden = !live.hidden;
    toggle.textContent = live.hidden ? 'Load live Atlas' : 'Back to overview';
    live.replaceChildren();
    draw(patch);
  };
  draw();
  panel.hidden = false;
})();
