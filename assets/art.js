const viewer = document.querySelector('#viewer');
const works = [...document.querySelectorAll('.art-grid a')];
let index = 0;
function showWork(i) {
  index = (i + works.length) % works.length;
  const link = works[index];
  const img = viewer.querySelector('img');
  img.alt = link.querySelector('img').alt;
  img.src = viewer.querySelector('a').href = link.href;
  viewer.querySelector('span').textContent = link.dataset.label;
}
if (viewer.showModal) {
  works.forEach((a, i) => a.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showWork(i);
    viewer.showModal();
  }));
  viewer.querySelector('#closeArt').onclick = () => viewer.close();
  viewer.querySelector('#prev').onclick = () => showWork(index - 1);
  viewer.querySelector('#next').onclick = () => showWork(index + 1);
  viewer.onkeydown = event => {
    if (event.key === 'ArrowLeft') showWork(index - 1);
    if (event.key === 'ArrowRight') showWork(index + 1);
  };
}
