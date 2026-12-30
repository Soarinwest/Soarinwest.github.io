'use strict';

const filterbar = document.querySelector('.filterbar');
const results = document.querySelector('.filter-result');
const cases = [...document.querySelectorAll('.case[data-categories]')];

if (filterbar && results && cases.length) {
  filterbar.hidden = false;
  const buttons = [...filterbar.querySelectorAll('button[data-filter]')];
  function selectFilter(filter) {
    let visible = 0;
    for (const project of cases) {
      project.hidden = filter !== 'all' && !project.dataset.categories.split(' ').includes(filter);
      if (!project.hidden) visible++;
    }
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
    results.textContent = `${visible} project${visible === 1 ? '' : 's'} shown.`;
  }
  for (const button of buttons) button.addEventListener('click', () => selectFilter(button.dataset.filter));
  // Keep a directly linked case visible even after filtering.
  window.addEventListener('hashchange', () => {
    const target = document.getElementById(location.hash.slice(1));
    if (target && target.hidden && cases.includes(target)) {
      selectFilter('all');
      target.scrollIntoView();
    }
  });
}
