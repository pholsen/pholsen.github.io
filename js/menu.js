/* Ust menude o an bakilan bolumun tusunu doldurur. */
(() => {
  const links = [...document.querySelectorAll('.menu a[href^="#"]')];
  const parts = links.map(a => document.querySelector(a.hash));
  let queued = false;
  const mark = () => {
    queued = false;
    const end = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    let on = 0;
    parts.forEach((p, i) => { if (p.getBoundingClientRect().top < innerHeight * .35) on = i; });
    if (end) on = parts.length - 1;
    links.forEach((a, i) => i === on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(mark); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  mark();
})();
