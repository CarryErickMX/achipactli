/* Achipactli: smooth travel between the page's sections, the back-to-top arrow and the corner buttons.
   The travel is the browser's own smooth scroll, run in step with the screen; with reduced motion the
   links jump as before. */
(function () {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  function travel(y, after) {
    if (reduce.matches || Math.abs(window.scrollY - y) < 2) { window.scrollTo(0, y); after && after(); return; }
    let done = false;
    const finish = () => { if (done) return; done = true; window.removeEventListener('scrollend', finish); after && after(); };
    window.addEventListener('scrollend', finish);
    setTimeout(finish, 1500); /* browsers without scrollend */
    window.scrollTo({ top: y, behavior: 'smooth' });
  }

  function targetY(el) {
    return el.id === 'top' ? 0 : Math.round(el.getBoundingClientRect().top + window.scrollY);
  }

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = decodeURIComponent(a.getAttribute('href').slice(1));
    const el = id ? document.getElementById(id) : null;
    if (!el) return;
    e.preventDefault();
    /* the phone menu closes on the same click: wait a frame so the page is scrollable again */
    requestAnimationFrame(() => travel(targetY(el), () => {
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
      el.focus({ preventScroll: true });
    }));
    if (history.pushState) history.pushState(null, '', id === 'top' ? location.pathname + location.search : '#' + id);
  });

  /* the arrow shows once the first screen has gone by */
  const up = document.querySelector('.float__top');
  if (up) {
    root.classList.add('has-float-js');
    let shown = false;
    const check = () => {
      const s = window.scrollY > window.innerHeight * 0.8;
      if (s !== shown) { shown = s; up.classList.toggle('is-shown', s); up.tabIndex = s ? 0 : -1; }
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check, { passive: true });
  }
})();
