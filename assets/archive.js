'use strict';
const get = id => document.getElementById(id);
const entries = [...document.querySelectorAll('.records article')];
const tabs = [...document.querySelectorAll('[data-kind]')];
let group = 'All';
function filter() {
  const terms = get('term').value.toLowerCase().trim().split(/\s+/);
  let n = 0;
  for (const el of entries) {
    const content = el.textContent.toLowerCase();
    el.hidden = !((group === 'All' || group === el.dataset.group)
      && (!get('year').value || get('year').value === el.dataset.year)
      && terms.every(t => content.includes(t)));
    if (!el.hidden) n++;
  }
  tabs.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.kind === group)));
  get('count').textContent = n ? n + ' of ' + entries.length + ' records' : 'No matches. Try a different year or reset the filters.';
}
tabs.forEach(b => b.onclick = () => { group = b.dataset.kind; filter(); });
get('term').oninput = get('year').onchange = filter;
get('reset').onclick = () => {
  group = 'All';
  get('year').value = get('term').value = '';
  filter();
};
filter();
get('controls').hidden = false;
