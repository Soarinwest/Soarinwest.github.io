// Homepage motion: the hero artwork crossfade, the tree core, and the photograph viewer.
// Every duration comes from the --motion-* tokens in site.css, read when the motion starts.
(() => {
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const token = name => getComputedStyle(root).getPropertyValue(name).trim();
  const ms = name => calm.matches ? 0 : Math.max(0, parseFloat(token(name)) || 0);

  // Hero: swap the artwork only once it has decoded, then fade the new image in above the old one.
  const group = document.querySelector('.art-switch [role=group]');
  const inside = document.querySelector('.opening-inside');
  const artName = document.querySelector('.art-name');
  const buttons = [...group.querySelectorAll('button')];
  const decoded = {};
  const load = src => decoded[src] ||= (() => {
    const img = new Image();
    img.src = src;
    return img.decode().catch(error => { delete decoded[src]; throw error; });
  })();
  const press = shown => buttons.forEach(b => b.setAttribute('aria-pressed', b === shown));
  let shown = buttons.find(b => b.getAttribute('aria-pressed') === 'true');
  let latest = 0; // only the most recent click may change the image

  async function show(button, ticket, duration) {
    const top = document.querySelector('.opening-art').cloneNode();
    top.removeAttribute('id');
    top.removeAttribute('fetchpriority');
    top.src = button.dataset.src;
    top.alt = button.dataset.alt;
    await top.decode().catch(() => {});
    if (ticket !== latest) return;
    shown = button;
    artName.textContent = button.title;
    inside.before(top); // newest last, so it paints above every older image
    if (duration) await top.animate({ opacity: [0, 1] }, { duration, easing: token('--ease-fade') }).finished.catch(() => {});
    while (top.previousElementSibling?.classList.contains('opening-art')) top.previousElementSibling.remove();
    top.id = 'forest';
  }

  buttons.forEach(button => {
    // Decode ahead only while a pointer rests on a swatch: passing over them, or tabbing through, downloads nothing.
    let rest;
    button.addEventListener('pointerenter', () => { rest = setTimeout(() => load(button.dataset.src).catch(() => {}), 150); });
    button.addEventListener('pointerleave', () => clearTimeout(rest));
    button.addEventListener('click', async () => {
      const ticket = ++latest;
      press(button);
      if (button === shown) return;
      // A slow artwork keeps the old one painted and swaps without a fade; a failed one restores the old state.
      const first = await Promise.race([load(button.dataset.src), new Promise(r => setTimeout(r, 2500, 'slow'))]).catch(() => 'failed');
      if (ticket !== latest) return;
      if (first === 'failed') return press(shown);
      if (first === 'slow') {
        const late = await load(button.dataset.src).then(() => true, () => false);
        if (ticket !== latest) return;
        return late ? show(button, ticket, 0) : press(shown);
      }
      show(button, ticket, ms('--motion-visual'));
    });
  });
  group.classList.add('ready'); // the swatches keep their place from the first paint, but show only once they work

  // Tree core: grows once, pith to bark, when it is well into view; afterwards a pointer can read one year.
  const core = document.querySelector('.core');
  const sample = core.querySelector('.core-sample');
  const years = parseInt(core.style.getPropertyValue('--years'), 10);
  const roles = [...core.querySelectorAll('.roles li')];
  const yearLabels = [...core.querySelectorAll('.core-years li')];
  if ('IntersectionObserver' in window && !calm.matches) {
    core.classList.add('will-grow');
    // When the front has faded, drop the growth classes: the core is left in its plain finished state, as without JavaScript.
    core.querySelector('.core-front').addEventListener('animationend', e => {
      if (e.animationName === 'core-front-out') { core.classList.remove('will-grow', 'grown'); core.classList.add('readable'); }
    });
    // It grows once its top is above the bottom tenth of the screen. The zone also reaches a screen above the top: a core
    // that is already above the screen (a fast scroll past, or a restored scroll position) is drawn finished, unseen.
    new IntersectionObserver(([entry], observer) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (entry.boundingClientRect.bottom < 0) { core.classList.remove('will-grow'); core.classList.add('readable'); }
      else core.classList.add('grown');
    }, { rootMargin: '100% 0px -10% 0px' }).observe(sample);
  } else core.classList.add('readable');

  let reading = null;
  function read(i) {
    reading = i;
    core.classList.toggle('reading', i !== null);
    if (i !== null) core.style.setProperty('--reading', i);
    roles.forEach(li => {
      const from = +li.style.getPropertyValue('--from') - 1;
      const to = li.classList.contains('ongoing') ? years : +li.style.getPropertyValue('--to') - 1;
      li.classList.toggle('active', i !== null && i >= from && i < to);
    });
    yearLabels.forEach((li, k) => li.classList.toggle('active', k === i));
  }
  const yearAt = e => {
    const box = sample.getBoundingClientRect();
    return Math.min(years - 1, Math.max(0, Math.floor((e.clientX - box.left) / box.width * years)));
  };
  const ready = () => core.classList.contains('readable') || calm.matches;
  sample.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && ready()) read(yearAt(e)); });
  sample.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') read(null); });
  // A tap holds a year; tapping the same year again, or anywhere outside the core, lets it go.
  sample.addEventListener('pointerup', e => {
    if (e.pointerType === 'mouse' || !ready()) return;
    const i = yearAt(e);
    read(i === reading ? null : i);
  });
  document.addEventListener('pointerdown', e => { if (reading !== null && !sample.contains(e.target)) read(null); });

  // Viewer: the homepage photographs open whole, in one sequence. Without JavaScript, or without <dialog>, each link
  // opens the largest file.
  const links = [...document.querySelectorAll('a.photo-link')];
  if (!window.HTMLDialogElement?.prototype.showModal) return;
  let viewer, stage, count, desc, said, opener, index = 0;
  // The second tap of a double tap lands on whatever has just appeared or gone under the finger: the viewer's buttons
  // before they show, or the page while the viewer fades out. So for a moment after a click opens or closes the viewer,
  // another click on that spot is ignored, and each one ignored renews the moment, but never past a second after the
  // opening or closing click, so quick presses on a control that appeared there still work. The spot is where the press
  // went down, because touch adjustment moves a tap's click onto the nearest control. Keys and assistive technology
  // (which presses with detail 0) neither set nor meet this hold, and a click elsewhere goes through.
  // ponytail: 500 ms (Windows' default double-click time) and 48 px (a touch target); widen either if a sloppy double tap gets through.
  let hold = [0, 0, 0, 0], down = null, at = null;
  document.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; }, true);
  document.addEventListener('mousedown', e => { if (!e.detail) down = null; }, true);
  document.addEventListener('click', e => {
    at = e.detail ? down : null; down = null;
    if (at && performance.now() < hold[0] && Math.hypot(at[0] - hold[1], at[1] - hold[2]) < 48) { hold[0] = Math.min(performance.now() + 500, hold[3]); e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  const pause = () => { if (at) hold = [performance.now() + 500, ...at, performance.now() + 1000]; };
  function build() {
    viewer = document.createElement('dialog');
    viewer.className = 'viewer';
    viewer.setAttribute('aria-labelledby', 'viewer-label');
    viewer.setAttribute('aria-describedby', 'viewer-desc');
    // The dialog is named 'Photograph 3 of 7' and described by the photograph's alt text; each step announces both.
    // The description is hidden: aria-describedby still reads it, and browsing finds the alt text on the image alone.
    viewer.innerHTML = '<div class="viewer-stage"></div><div class="viewer-bar"><p class="viewer-label" id="viewer-label"><span class="viewer-kind">Photograph</span> <span class="viewer-count"></span></p><span class="sr-only" id="viewer-desc" hidden></span><span class="sr-only" aria-live="polite"></span><div class="viewer-controls"><button type="button" data-step="-1">Previous</button><button type="button" data-step="1">Next</button><button type="button" class="viewer-close" autofocus>Close</button></div></div>';
    stage = viewer.querySelector('.viewer-stage');
    count = viewer.querySelector('.viewer-count');
    [desc, said] = viewer.querySelectorAll('.viewer-bar > .sr-only');
    viewer.querySelectorAll('[data-step]').forEach(b => b.onclick = () => step(+b.dataset.step));
    viewer.querySelector('.viewer-close').onclick = () => { pause(); viewer.close(); };
    viewer.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1); }
    });
    let x0 = null, y0 = 0;
    stage.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; });
    stage.addEventListener('pointerup', e => {
      const dx = e.clientX - x0, dy = e.clientY - y0;
      if (x0 !== null && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
      x0 = null;
    });
    // The last photograph stays in place to fade out with the dialog; the next open replaces it before it paints.
    // Focus goes back to the photograph that opened the viewer, as in any dialog, so the page never jumps.
    viewer.addEventListener('close', () => opener.focus());
    addEventListener('resize', () => {
      const slide = stage.lastElementChild;
      if (viewer.open && slide) slide.lastElementChild.sizes = fit(slide) + 'px'; // after a rotation, a larger file if needed
    });
    document.body.append(viewer);
  }
  // The slide is sized in px to fit the stage, never wider than the largest file.
  function fit(slide) {
    const img = links[+slide.dataset.index].querySelector('img');
    const w = +img.getAttribute('width'), h = +img.getAttribute('height');
    const cs = getComputedStyle(stage);
    const cw = stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const ch = stage.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const width = Math.round(Math.min(cw, ch * w / h, w));
    slide.style.width = width + 'px';
    slide.style.aspectRatio = w + ' / ' + h;
    return width;
  }
  // First layer, only when the page has already loaded this photograph: that file, so something paints at once.
  // Second layer: the right size from the same srcset, faded in once decoded. A photograph the page has not loaded
  // yet gets the second layer alone, so it is downloaded once.
  function render(i, duration) {
    index = (i + links.length) % links.length;
    const img = links[index].querySelector('img');
    const slide = document.createElement('div');
    slide.className = 'viewer-slide';
    slide.dataset.index = index;
    slide.innerHTML = '<img class="viewer-base" alt="" aria-hidden="true"><img class="viewer-sharp">';
    const [base, sharp] = slide.children;
    if (img.currentSrc) base.src = img.currentSrc; else base.remove();
    sharp.alt = img.alt;
    stage.append(slide);
    sharp.sizes = fit(slide) + 'px';
    sharp.srcset = img.srcset;
    sharp.src = links[index].href;
    sharp.decode().then(() => sharp.animate({ opacity: [0, 1] }, { duration: ms('--motion-fast'), easing: token('--ease-out'), fill: 'both' })).catch(() => {});
    count.textContent = (index + 1) + ' of ' + links.length;
    desc.textContent = img.alt;
    const retire = () => { while (slide.previousElementSibling) slide.previousElementSibling.remove(); };
    if (duration && slide.previousElementSibling) {
      // The old photograph holds while the new one covers it, then fades, so a wider one's edges never vanish in one frame.
      // It fades from wherever it is, so a step that interrupts a step never snaps it back to full.
      const old = slide.previousElementSibling, from = +getComputedStyle(old).opacity;
      old.animate([{ opacity: from }, { opacity: from, offset: .4 }, { opacity: 0 }], { duration, fill: 'forwards' });
      slide.animate({ opacity: [0, 1] }, { duration, easing: token('--ease-out') }).finished.then(retire, retire);
    } else retire();
  }
  // The announcement is cleared once read, so browsing the dialog finds the alt text once, on the image.
  // ponytail: 7 s, react-aria's announcer default; a shorter wait needs testing with a real screen reader.
  let hush;
  const step = d => {
    render(index + d, ms('--motion-standard'));
    said.textContent = count.textContent + '. ' + desc.textContent;
    clearTimeout(hush);
    hush = setTimeout(() => { said.textContent = ''; }, 7000);
  };
  links.forEach(link => link.setAttribute('aria-haspopup', 'dialog'));
  links.forEach((link, i) => link.addEventListener('click', e => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (!viewer) build();
    opener = link;
    said.textContent = ''; // on open the dialog's own name and description say it; only steps are announced
    viewer.showModal();
    pause();
    render(i, 0);
  }));
})();
