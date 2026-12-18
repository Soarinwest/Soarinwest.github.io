(() => {
  const group = document.querySelector('.art-switch [role=group]');
  const image = document.querySelector('#forest');
  const labels = [
    'Glowing threads weave between the trunks of a dark forest',
    'A stream winds above translucent layers of blue water in a forest',
    'A cutaway shows tree roots extending deep into the forest soil'
  ];
  const buttons = [...group.querySelectorAll('button')];
  buttons.forEach((button, i) => {
    button.addEventListener('click', () => {
      image.src = 'assets/art/art3-' + (i+1) + '.jpg';
      image.alt = labels[i];
      buttons.forEach(b => b.setAttribute('aria-pressed', b === button));
    });
  });
  group.hidden = false;
})();
