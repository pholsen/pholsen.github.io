/* Sosyal medya videolari: serit yavasca akar ve basa sarar, fareyle tutulup suruklenir. Uzerine gelince, dokununca ya da odaklaninca durur; tiklayinca video sesli acilir. */
(() => {
  const strip = document.querySelector('.vids');
  const reel = document.querySelector('.reel');
  const box = document.querySelector('.player');
  if (!strip || !box) return;
  const SPEED = 45; // saniyede piksel; eksi yaparsan ters yone akar
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cards = [...strip.children];
  const film = box.querySelector('video');

  // serit kesintisiz donsun diye kartlarin bir kopyasi sona eklenir
  cards.forEach(c => {
    const k = c.cloneNode(true);
    k.tabIndex = -1;
    k.setAttribute('aria-hidden', 'true');
    strip.append(k);
  });
  const all = [...strip.children];
  const lap = () => all[cards.length].offsetLeft - all[0].offsetLeft;

  // yalniz ekranda gorunen kartlar oynar
  const live = new Set();
  const sync = () => all.forEach(c => {
    const v = c.querySelector('video');
    if (live.has(c) && !calm && !box.open && !document.hidden) { if (v.paused) v.play().catch(() => {}); }
    else if (!v.paused) v.pause();
  });
  const io = new IntersectionObserver(es => {
    es.forEach(e => e.isIntersecting ? live.add(e.target) : live.delete(e.target));
    sync();
  }, { threshold: .05 });
  all.forEach(c => io.observe(c));
  document.addEventListener('visibilitychange', sync);

  let drag = null, glide = 0, moved = false, hover = false, focus = false, wait = 0, pos = null, last = 0;
  const pause = ms => { wait = Math.max(wait, performance.now() + ms); };
  const step = now => {
    const dt = Math.min(now - last, 50) / 1000;
    last = now;
    if (glide && !drag && !box.open) {
      // birakinca hiziyla biraz daha kayar
      const w = lap();
      pos = ((pos ?? strip.scrollLeft) + glide * dt + w) % w;
      strip.scrollLeft = pos;
      glide *= Math.exp(-dt * 3.5);
      if (Math.abs(glide) < 20) glide = 0;
    } else if (calm || drag || hover || focus || box.open || !live.size || now < wait) pos = null;
    else {
      const w = lap();
      // serit baska bir yolla kaydiysa oradan devam et
      if (pos !== null && Math.abs(strip.scrollLeft - pos) > 2) pos = null;
      pos = ((pos ?? strip.scrollLeft) + SPEED * dt + w) % w;
      strip.scrollLeft = pos;
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);

  reel.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true; });
  reel.addEventListener('pointerleave', () => { hover = false; });

  // fareyle surukleme; parmakla kaydirma tarayicinin kendisinde var
  strip.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button) return;
    drag = { x: e.clientX, from: strip.scrollLeft, lastX: e.clientX, t: e.timeStamp, v: 0 };
    moved = false;
    glide = 0;
  });
  addEventListener('pointermove', e => {
    if (!drag) return;
    if (!moved && Math.abs(e.clientX - drag.x) < 6) return;
    moved = true;
    strip.classList.add('drag');
    const w = lap(), ms = e.timeStamp - drag.t;
    strip.scrollLeft = (((drag.from - (e.clientX - drag.x)) % w) + w) % w;
    if (ms > 0) drag.v = drag.v * .6 + (drag.lastX - e.clientX) / ms * 1000 * .4;
    drag.lastX = e.clientX;
    drag.t = e.timeStamp;
  });
  const drop = e => {
    if (!drag) return;
    if (moved && !calm && e.timeStamp - drag.t < 80) glide = Math.max(-2500, Math.min(2500, drag.v));
    pos = null;
    drag = null;
    strip.classList.remove('drag');
  };
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);
  strip.addEventListener('dragstart', e => e.preventDefault());
  // surukleme bitince video acilmasin
  strip.addEventListener('click', e => { if (moved && e.detail) { e.stopPropagation(); moved = false; } }, true);
  strip.addEventListener('focusin', e => { focus = e.target.matches(':focus-visible'); });
  strip.addEventListener('focusout', () => { focus = false; });
  strip.addEventListener('touchstart', () => pause(60000), { passive: true });
  ['touchend', 'touchcancel'].forEach(t => strip.addEventListener(t, () => { wait = performance.now() + 2500; }));
  strip.addEventListener('wheel', () => pause(1200), { passive: true });

  document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => {
    const dir = +b.dataset.go, w = lap(), one = all[1].offsetLeft - all[0].offsetLeft;
    const by = Math.max(1, Math.floor(strip.clientWidth / one) - 1) * one;
    pause(4000);
    glide = 0;
    if (dir < 0 && strip.scrollLeft < by) strip.scrollLeft += w;
    if (dir > 0 && strip.scrollLeft >= w) strip.scrollLeft -= w;
    strip.scrollBy({ left: dir * by, behavior: calm ? 'auto' : 'smooth' });
  }));

  let at = 0;
  function open(i) {
    at = i;
    film.poster = cards[i].querySelector('video').poster;
    film.src = cards[i].dataset.video;
    box.setAttribute('aria-label', cards[i].querySelector('.t').textContent);
    if (!box.open) box.showModal();
    sync();
    film.play().catch(() => {});
  }
  all.forEach((c, i) => c.addEventListener('click', () => open(i % cards.length)));
  box.querySelector('[data-next]').onclick = () => open((at + 1) % cards.length);
  box.querySelector('[data-close]').onclick = () => box.close();
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  box.addEventListener('close', () => { film.pause(); film.removeAttribute('src'); film.load(); hover = false; sync(); });
})();
