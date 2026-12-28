(() => {
  const group = document.querySelector('.art-switch [role=group]');
  const image = document.querySelector('#forest');
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const labels = [
    'Glowing threads weave between the trunks of a dark forest',
    'A stream winds above translucent layers of blue water in a forest',
    'A cutaway shows tree roots extending deep into the forest soil'
  ];
  const buttons = [...group.querySelectorAll('button')];
  let latest = 0; // only the most recent click may change the image
  buttons.forEach((button, i) => {
    button.addEventListener('click', async () => {
      const ticket = ++latest;
      buttons.forEach(b => b.setAttribute('aria-pressed', b === button));
      const src = 'assets/art/art3-' + (i + 1) + '.jpg';
      const swap = () => { if (ticket === latest) { image.src = src; image.alt = labels[i]; } };
      if (!document.startViewTransition || calm.matches || image.getAttribute('src') === src) return swap();
      // Decode first so the crossfade lands on the new artwork, not a blank frame.
      const next = new Image();
      next.src = src;
      await next.decode().catch(() => {});
      if (ticket !== latest) return;
      root.classList.add('art-swap');
      document.startViewTransition(swap).finished.finally(() => {
        if (ticket === latest) root.classList.remove('art-swap');
      });
    });
  });
  group.hidden = false;

  // The tree-core timeline grows once, when it first comes a quarter of the way into view.
  const core = document.querySelector('.core');
  if (core && 'IntersectionObserver' in window && !calm.matches) {
    core.classList.add('will-grow');
    new IntersectionObserver((entries, observer) => {
      if (!entries[0].isIntersecting) return;
      core.classList.add('grown');
      observer.disconnect();
    }, { rootMargin: '0px 0px -25% 0px' }).observe(core);
  }
})();
