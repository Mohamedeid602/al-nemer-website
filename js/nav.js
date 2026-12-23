/* Menus in the nav bar: open on hover, click or keyboard. */
(() => {
  'use strict';
  const all = [...document.querySelectorAll('.dd')], closers = [];
  const here = location.pathname.split('/').pop() || 'index.html';
  all.forEach(dd => {
    const btn = dd.querySelector('button'), links = [...dd.querySelectorAll('a')];
    let pinned = false, timer;
    const set = open => {
      clearTimeout(timer);
      if (open) closers.forEach(c => c !== close && c()); else pinned = false;
      dd.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open);
    };
    const isOpen = () => dd.classList.contains('open'), close = () => isOpen() && set(false);
    closers.push(close);
    dd.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') set(true); });
    dd.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !pinned) timer = setTimeout(close, 220); });
    btn.addEventListener('click', () => { if (isOpen() && pinned) set(false); else { set(true); pinned = true; } });
    document.addEventListener('pointerdown', e => { if (!dd.contains(e.target)) close(); });
    dd.addEventListener('focusout', e => { if (e.relatedTarget && !dd.contains(e.relatedTarget)) close(); });
    links.forEach(a => a.addEventListener('click', close));
    dd.addEventListener('keydown', e => {
      if (e.key === 'Escape' && isOpen()) { set(false); btn.focus(); }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); set(true); pinned = true;
        const i = links.indexOf(document.activeElement), n = links.length;
        links[e.key === 'ArrowDown' ? (i + 1) % n : (i < 0 ? n - 1 : (i - 1 + n) % n)].focus();
      }
    });
    /* mark the page being viewed */
    const mark = () => {
      const t = new URLSearchParams(location.search).get('type') || 'estqdam';
      links.forEach(a => {
        const file = a.pathname.split('/').pop(), on = !a.hash && (/^worker/.test(here) ? a.search === '?type=' + t : file === here);
        on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
      });
    };
    dd.addEventListener('pointerenter', mark); btn.addEventListener('focus', mark); mark();
  });
  let y0 = scrollY;
  addEventListener('scroll', () => { if (Math.abs(scrollY - y0) > 120) { y0 = scrollY; closers.forEach(c => c()); } }, { passive: true });
})();
