/* Kartlardaki resimleri sirayla gosterir. Hareketi azalt ayari aciksa hic baslamaz. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const HOLD = 5600, FADE = 1200;
  const seen = new WeakSet();
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));

  document.querySelectorAll('.pic span[data-more]').forEach((box, i) => {
    const urls = box.dataset.more.split(' ');
    let at = 0, busy = false;
    io.observe(box);

    const next = async () => {
      if (busy || document.hidden || !seen.has(box)) return;
      busy = true;
      try {
        // resimler ancak sirasi gelince iner
        if (urls.length && at === box.children.length - 1) {
          const img = new Image();
          img.alt = '';
          img.className = 'slide';
          img.src = urls.shift();
          try { await img.decode(); box.append(img); img.offsetWidth; } catch { /* inmeyen resmi atla */ }
        }
        const s = box.children;
        if (s.length < 2) return;
        const old = s[at];
        at = (at + 1) % s.length;
        s[at].classList.add('on');
        old.classList.replace('on', 'was');
        setTimeout(() => old.classList.remove('was'), FADE + 50);
      } finally { busy = false; }
    };
    // kartlar ayni anda degismesin
    setTimeout(() => { next(); setInterval(next, HOLD); }, 2600 + i * 1000);
  });
})();
