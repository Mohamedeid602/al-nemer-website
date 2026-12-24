/* Menus in the nav bar: open on hover, click or keyboard. */
(() => {
  'use strict';
  const all = [...document.querySelectorAll('.dd')], closers = [];
  const small = matchMedia('(max-width:1079px)');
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
    dd.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !small.matches) set(true); });
    dd.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !pinned && !small.matches) timer = setTimeout(close, 220); });
    btn.addEventListener('click', () => { if (isOpen() && (pinned || small.matches)) set(false); else { set(true); pinned = true; } });
    document.addEventListener('pointerdown', e => { if (!small.matches && !dd.contains(e.target)) close(); });
    dd.addEventListener('focusout', e => { if (!small.matches && e.relatedTarget && !dd.contains(e.relatedTarget)) close(); });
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
  /* phones and tablets: the whole menu opens under the bar */
  const bar = document.querySelector('.nav'), burger = document.querySelector('.burger');
  if (burger) {
    const menu = document.querySelector('#menu');
    [...menu.children].forEach((x, i) => x.style.setProperty('--n', i));
    const show = o => {
      bar.classList.toggle('menu-on', o); document.documentElement.classList.toggle('menu-lock', o);
      burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? 'إغلاق القائمة' : 'القائمة');
      if (o) { menu.scrollTop = 0; const b = all[0].querySelector('button'); if (!all[0].classList.contains('open')) b.click(); }
    };
    const on = () => bar.classList.contains('menu-on');
    burger.addEventListener('click', () => show(!on()));
    menu.addEventListener('click', e => { if (on() && e.target.closest('a')) show(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && on()) { show(false); burger.focus(); } });
    bar.addEventListener('focusout', e => { if (on() && e.relatedTarget && !bar.contains(e.relatedTarget)) show(false); });
    small.addEventListener('change', () => { show(false); closers.forEach(c => c()); });
  }
  let y0 = scrollY;
  addEventListener('scroll', () => { if (Math.abs(scrollY - y0) > 120) { y0 = scrollY; closers.forEach(c => c()); } }, { passive: true });
})();
