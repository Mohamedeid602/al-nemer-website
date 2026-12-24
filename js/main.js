(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;

  /* ---- The logo line: every line on the page draws itself ---- */
  const lines = $$('[data-draw]').map(svg => {
    const paths = $$('.g,.b', svg).sort((a, b) => (a.dataset.o || 0) - (b.dataset.o || 0)).map(el => ({ el, len: el.getTotalLength() }));
    const total = paths.reduce((s, p) => s + p.len, 0);
    let from = 0;
    paths.forEach(p => {
      if ('par' in svg.dataset) { p.a = 0; p.z = 1; }
      else { p.a = from / total; from += p.len; p.z = from / total; }
      if (!still) p.el.style.strokeDasharray = `${p.len} ${p.len + 80}`;
    });
    return { svg, paths, now: 0, mode: svg.dataset.draw, dur: +svg.dataset.dur, marks: $$('[data-at]', svg.parentNode) };
  });
  const draw = (line, t) => line.paths.forEach(p => {
    const k = clamp((t - p.a) / (p.z - p.a));
    p.el.style.visibility = k > 0 ? 'visible' : 'hidden';
    p.el.style.strokeDashoffset = p.len * (1 - k);
  });
  const play = line => {
    const t0 = performance.now();
    (function step(now) {
      const t = clamp((now - t0) / line.dur);
      draw(line, ease(t));
      if (t < 1) requestAnimationFrame(step);
    })(t0);
  };

  /* ---- Text: split into words (never letters, Arabic must stay joined) ---- */
  const wrap = (el, cls, parts) => {
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [];
    while (walk.nextNode()) nodes.push(walk.currentNode);
    let n = 0;
    nodes.forEach(node => {
      const out = document.createDocumentFragment();
      node.data.split(parts).forEach(s => {
        if (!s) return;
        if (!s.trim()) return out.append(s);
        const w = document.createElement('span');
        w.className = cls; w.textContent = s; w.style.setProperty('--n', n++);
        out.append(w);
      });
      node.replaceWith(out);
    });
  };
  if (!still) {
    $$('.steps li h3,.stairs li h3').forEach(h => { const s = document.createElement('span'); s.append(h.lastChild); h.append(s); });
    $$('h1,h2[data-in],.lead,.sub,.hero-text>p,.card-text strong,.card-text>span,.steps li h3>span,.steps li p,.a p,.door-t h3,.door-t p,.stairs li h3>span,.stairs li p')
      .forEach(el => { wrap(el, 'w', /(\s+)/); el.classList.add('sp'); });
    $$('.big bdi,.callcard bdi').forEach(el => { el.parentNode.setAttribute('aria-label', el.textContent); wrap(el, 'dg', ''); });
  }
  $$('.q').forEach((q, i) => q.style.setProperty('--n', i));
  $$('.nav nav>*').forEach((a, i) => a.style.setProperty('--n', i));

  /* ---- Reveal once, when scrolled into view ---- */
  const see = (els, fn, opt) => {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); }
    }), opt);
    els.forEach(e => io.observe(e));
  };
  const show = el => el.classList.add('in');
  $$('.country').forEach((c, i) => c.style.setProperty('--i', i));
  see($$('[data-in],[data-card],.steps li,.qs'), show, { rootMargin: matchMedia('(max-width:1079px)').matches ? '0px 0px -3% 0px' : '0px 0px -14% 0px' });

  see($$('[data-door]'), show, { threshold: .4 });

  const start = () => { $('.hero').classList.add('ready'); if (!still) play(lines[0]); };
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
  Promise.race([fonts, new Promise(r => setTimeout(r, 450))]).then(() => requestAnimationFrame(start));
  // Tall drawings start when their top enters the lower part of the window.
  const top = [...lines.filter(l => l.mode === 'in')];
  const startLines = vh => {
    for (let i = top.length; i--;) {
      const r = top[i].svg.getBoundingClientRect(), off = top[i].svg.classList.contains('finale') ? .12 : top[i].svg.classList.contains('rope') ? .1 : .3;
      if (r.top + r.height * off < vh * .85) { show(top[i].svg); if (top[i].svg.classList.contains('rope')) $$('.country').forEach(show); if (!still) play(top[i]); top.splice(i, 1); }
    }
  };

  /* ---- Scroll-linked motion ---- */
  const nav = $('#nav'), objs = $$('[data-obj]'), wins = $$('.win img'), scrub = lines.filter(l => l.mode === 'scrub');
  const spies = $$('[data-spy]'), links = $$('.nav nav>a'), menus = $$('.dd');
  let lastY = scrollY, busy = false, mx = 0, my = 0, cx = 0, cy = 0;

  const phone = matchMedia('(max-width:1079px)');
  const frame = () => {
    const vh = innerHeight, y = scrollY;
    let moving = false;
    nav.classList.toggle('solid', y > 60);
    if (Math.abs(y - lastY) > 6) { nav.classList.toggle('hide', y > lastY && y > 500); lastY = y; }
    let cur = spies[0];
    spies.forEach(s => { if (s.getBoundingClientRect().top < vh * .45) cur = s; });
    links.forEach(a => {
      const on = (a.dataset.for || a.hash.slice(1)) === cur.id;
      a.classList.toggle('on', on);
      on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
    });
    menus.forEach(d => d.classList.toggle('on', d.dataset.for.split(' ').includes(cur.id)));
    startLines(vh);
    if (!still) {
      scrub.forEach(l => {
        const r = l.svg.getBoundingClientRect();
        const wave = l.svg.closest('.steps'), { from, span } = l.svg.dataset;
        const goal = from ? clamp((vh * from - r.top) / (vh * span)) : wave && phone.matches ? clamp((vh * .85 - r.top + r.height * .354) / (r.height * 2)) : wave ? clamp((vh * .7 - r.top - r.height * .2) / (r.height * .5)) : clamp((vh * .82 - r.top) / (r.height * .92));
        l.now += (goal - l.now) * .14;
        if (Math.abs(goal - l.now) > .0008) moving = true; else l.now = goal;
        draw(l, l.now);
        l.marks.forEach(m => { if (l.now >= m.dataset.at - .004) show(m); });
      });
      cx += (mx - cx) * .08; cy += (my - cy) * .08;
      if (Math.abs(mx - cx) + Math.abs(my - cy) > .004) moving = true;
      objs.forEach((o, i) => {
        const r = o.parentNode.getBoundingClientRect();
        const goal = clamp((vh * 1.45 - i * vh * .1 - r.top) / (vh * .75));
        o.p = (o.p || 0) + (goal - (o.p || 0)) * .12;
        if (Math.abs(goal - o.p) > .001) moving = true;
        const e = 1 - (1 - o.p) ** 3, k = 1 - e;
        o.style.setProperty('--p', clamp((o.p - .45) / .5));
        o.style.transform = `translate3d(0,${k * 32 + cy * -1.2}rem,0) rotate(${k * [24, -16, 30][i]}deg) rotateY(${cx * 14}deg) rotateX(${cy * -9}deg)`;
        o.style.opacity = clamp(o.p * 4);
      });
      wins.forEach(w => {
        const r = w.parentNode.getBoundingClientRect();
        if (r.bottom > 0 && r.top < vh) w.style.transform = `translate3d(0,${clamp((r.top - vh * .3) / vh, -1, 1) * -5}rem,0)`;
      });
    }
    busy = moving;
    if (moving) requestAnimationFrame(frame);
  };
  const kick = () => { if (!busy) { busy = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', kick);
  const table = $('.steps');
  if (table) table.addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; kick(); });
  if (table) table.addEventListener('pointerleave', () => { mx = my = 0; kick(); });
  kick();

  /* ---- Flags: real cloth movement, drawn row by row ---- */
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const W = 290, H = 620, PAD = 16, D = Math.min(2, Math.max(1, devicePixelRatio || 1));
  load('assets/img/silk.webp').then(silk => {
    $$('.flag').forEach(async (cv, n) => {
      const art = await load(cv.dataset.flag);
      const base = document.createElement('canvas'); base.width = W * D; base.height = H * D;
      const b = base.getContext('2d'); b.scale(D, D);
      b.drawImage(art, 0, 0, W, H);
      b.globalCompositeOperation = 'multiply';
      const sh = silk.height, sw = sh * W / H;
      b.drawImage(silk, (silk.width - sw) * (n / 3), 0, sw, sh, 0, 0, W, H);
      cv.width = (W + PAD * 2) * D; cv.height = H * D;
      const g = cv.getContext('2d');
      let wind = 1, want = 1, on = false, prev = 0, clock = n * 1.7;
      const paint = now => {
        const dt = Math.min(50, now - prev) / 1000; prev = now;
        wind += (want - wind) * .05; clock += dt * (1 + (wind - 1) * .45);
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over';
        g.clearRect(0, 0, cv.width, cv.height);
        const S = 2 * D;
        for (let y = 0; y < H * D; y += S) {
          const v = y / (H * D), amp = 7 * Math.sin(Math.min(1, v / .92) * Math.PI) ** 1.2 * wind;
          const dx = Math.sin(v * 7 - clock * 2.1) * amp + Math.sin(v * 13 - clock * 3.3) * amp * .28;
          g.drawImage(base, 0, y, base.width, S, (PAD + dx) * D, y, base.width, S);
        }
        g.globalCompositeOperation = 'source-atop';
        const L = g.createLinearGradient(0, 0, cv.width * .35, cv.height);
        for (let i = 0; i <= 12; i++) {
          const s = Math.cos(i / 12 * 7 - clock * 2.1) * .13 * Math.min(1, i / 4) * wind;
          L.addColorStop(i / 12, s > 0 ? `rgba(255,255,255,${s * .75})` : `rgba(2,30,50,${-s})`);
        }
        g.fillStyle = L; g.fillRect(0, 0, cv.width, cv.height);
        if (on && !still) requestAnimationFrame(paint);
      };
      paint(performance.now());
      new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was && !still) { prev = performance.now(); requestAnimationFrame(paint); } }).observe(cv);
      const li = cv.parentNode;
      li.addEventListener('pointerenter', () => want = 2);
      li.addEventListener('pointerleave', () => want = 1);
    });
  });

  /* ---- Questions ---- */
  $$('.q button').forEach(btn => btn.addEventListener('click', () => {
    const open = !btn.closest('.q').classList.contains('open');
    $$('.q').forEach(q => { const o = open && q.contains(btn); q.classList.toggle('open', o); $('button', q).setAttribute('aria-expanded', o); });
  }));
  $('a[href="#q5"]')?.addEventListener('click', e => { e.preventDefault(); const b = $('#q5'); if (b.getAttribute('aria-expanded') !== 'true') b.click(); $('#faq').scrollIntoView(); });

  /* ---- Choices made higher on the page arrive in the request form ---- */
  const req = $('#req'), finder = $('#finder');
  const goForm = () => { $('#contact').scrollIntoView(); setTimeout(() => req.elements.name.focus({ preventScroll: true }), still ? 0 : 900); };
  const jobs = { 'عاملة منزلية': ['الفلبين', 'إثيوبيا'], 'سائق خاص': ['الفلبين', 'إثيوبيا'], 'عمالة رجالية': ['الهند', 'باكستان'] };
  const { job, country, exp } = finder.elements;
  const match = () => {
    const ok = jobs[job.value];
    [...country.options].forEach(o => { o.hidden = o.disabled = !ok.includes(o.value); });
    if (!ok.includes(country.value)) country.value = ok[0];
  };
  job.addEventListener('change', match); match();
  finder.addEventListener('submit', e => {
    e.preventDefault();
    if (finder.dataset.go) {
      const u = new URLSearchParams({ type: 'estqdam', job: { 'عاملة منزلية': 1, 'سائق خاص': 5, 'عمالة رجالية': 7 }[job.value], nationality_id: { 'الفلبين': 174, 'إثيوبيا': 300, 'الهند': 100, 'باكستان': 299 }[country.value] });
      if (exp.selectedIndex) u.set('experience_status', exp.selectedIndex === 1 ? 'has_experience' : 'no_experience');
      location.href = finder.dataset.go + '?' + u;
      return;
    }
    req.elements.service.value = 'استقدام عمالة';
    req.elements.country.value = country.value;
    req.elements.msg.value = `أرغب في السير الذاتية: ${job.value}، ${country.value}، ${exp.value}.`;
    goForm();
  });
  $$('[data-ask]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    req.elements.service.value = 'استقدام عمالة';
    req.elements.country.value = a.dataset.ask;
    goForm();
  }));
  $$('[data-service]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); req.elements.service.value = a.dataset.service; goForm(); }));

  /* ---- Request form: opens the visitor's email app, nothing is stored ---- */
  const latin = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\s-]/g, '');
  const rules = {
    name: v => v.trim().length > 1 ? '' : 'اكتب اسمك',
    phone: v => /^(05\d{8}|(\+|00)?9665\d{8})$/.test(latin(v)) ? '' : 'مثال: 05xxxxxxxx'
  };
  const check = k => {
    const f = req.elements[k], m = rules[k](f.value), box = f.closest('.field');
    box.classList.toggle('bad', !!m); $('em', box).textContent = m; f.setAttribute('aria-invalid', !!m);
    return !m;
  };
  Object.keys(rules).forEach(k => {
    req.elements[k].addEventListener('blur', () => req.elements[k].value && check(k));
    req.elements[k].addEventListener('input', () => req.elements[k].closest('.field').classList.contains('bad') && check(k));
  });
  req.addEventListener('submit', e => {
    e.preventDefault();
    const bad = Object.keys(rules).filter(k => !check(k));
    if (bad.length) return req.elements[bad[0]].focus();
    const v = k => req.elements[k].value.trim();
    const body = `الاسم: ${v('name')}\nالجوال: ${latin(v('phone'))}\nالخدمة: ${v('service')}\nالدولة: ${v('country')}\n\n${v('msg')}`;
    location.href = `mailto:info@mncr.sa?subject=${encodeURIComponent('طلب ' + v('service'))}&body=${encodeURIComponent(body)}`;
    $('.done', req).textContent = 'جهّزنا رسالتك في تطبيق البريد لديك. اضغط إرسال لإتمام الطلب، أو اتصل بنا على 920019563.';
  });
})();
