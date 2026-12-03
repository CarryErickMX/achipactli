/* Achipactli: scroll reveals, asked for by the client.
   No animation library: the script only adds a class when a block comes into view, and the movement
   itself is a CSS transition of transform and opacity, which the browser runs on the graphics card in
   step with the scroll. The hero photograph's drift and the words that light up in the statement are
   CSS scroll-driven animations (site.css), so nothing is recomputed in JavaScript while scrolling.
   Without script, without IntersectionObserver, or with reduced motion, everything shows as is. */
(function () {
  const root = document.documentElement;
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  /* the parts of a block that come in one after another */
  const PARTS = 'h2, h3, p, ul, ol, .btn, .faq__emblem';
  const groups = [];

  document.querySelectorAll('[data-reveal]').forEach((el) => {
    let parts = [...el.querySelectorAll(PARTS)].filter((n) => !n.parentElement.closest(PARTS));
    if (!parts.length) parts = [el];
    groups.push({ el, parts });
  });
  document.querySelectorAll('[data-reveal-stagger]').forEach((el) => groups.push({ el, parts: [...el.children] }));
  document.querySelectorAll('[data-reveal-img]').forEach((el) => groups.push({ el, parts: [el], img: true }));

  groups.forEach(({ el, parts, img }) => {
    parts.forEach((p, i) => { p.classList.add(img ? 'rv-img' : 'rv'); p.style.setProperty('--rv-i', i); });
    el.__rvParts = parts;
  });

  /* once in place the classes go, so buttons and cards get their own hover transitions back */
  const show = (el) => {
    const parts = el.__rvParts || [];
    parts.forEach((p) => p.classList.add('is-in'));
    setTimeout(() => parts.forEach((p) => { p.classList.remove('rv', 'rv-img', 'is-in'); p.style.removeProperty('--rv-i'); }), 1600);
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  groups.forEach(({ el }) => io.observe(el));

  /* turned on last, so a block already on screen never flashes */
  root.classList.add('has-rv');

  /* the statement: each word becomes its own span so CSS can light it as it crosses the screen */
  const statement = document.querySelector('#agua .mo-wh__text');
  if (statement && CSS.supports && CSS.supports('animation-timeline: view()')) {
    statement.setAttribute('aria-label', statement.textContent.replace(/\s+/g, ' ').trim());
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(' '); return; }
            const w = document.createElement('span');
            w.className = 'wh-w'; w.setAttribute('aria-hidden', 'true'); w.textContent = part;
            frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(statement);
    statement.classList.add('wh-live');
  }
})();
