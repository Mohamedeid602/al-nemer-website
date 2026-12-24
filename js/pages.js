/* Inner pages: the CV list, the CV page and the booking steps. */
(() => {
  'use strict';
  const D = window.NEMER, $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, PRICE = '<bdi>0,000</bdi> ريال';
  const q = new URLSearchParams(location.search);
  const typeOf = () => D.types[q.get('type')] ? q.get('type') : 'estqdam';

  /* ---- Logo lines and reveals ---- */
  const draw = svg => {
    svg.classList.add('in');
    if (still) return;
    const paths = $$('.g,.b,.l', svg), dur = +svg.dataset.dur || 1400, par = 'par' in svg.dataset;
    let wait = 0;
    const total = paths.reduce((s, p) => s + p.getTotalLength(), 0);
    paths.forEach(p => {
      const len = p.getTotalLength(), t = par ? dur : dur * len / total;
      p.style.visibility = 'visible';
      p.animate([{ strokeDasharray: `0 ${len + 90}` }, { strokeDasharray: `${len} ${len + 90}` }], { duration: t, delay: wait, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'backwards' });
      if (!par) wait += t;
    });
  };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    e.target.matches('[data-draw]') ? draw(e.target) : e.target.classList.add('in');
  }), { rootMargin: '0px 0px -8% 0px' });
  const watch = (c = document) => $$('[data-draw],[data-in]', c).forEach(e => io.observe(e));
  const nav = $('#nav');
  let last = scrollY;
  addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - last) > 6) { nav.classList.toggle('hide', y > last && y > 500); last = y; } }, { passive: true });

  /* ---- Shared pieces ---- */
  const face = w => `<img src="assets/img/${w.pic[0]}.webp" alt="" width="1024" height="1536" style="width:${w.pic[1]}%;left:${w.pic[2]}%;top:${w.pic[3]}%">`;
  const flag = n => `<i class="fl" style="background-image:url(assets/flags/${D.nations[n][1]}.svg)"></i>`;
  const expText = w => w.exp ? 'سبق له العمل' : 'بدون خبرة';
  const link = (w, t) => `worker.html?id=${w.id}&type=${t}`;
  const card = (w, t, i) => `<li class="wk" data-in style="--i:${i % 3}">
    <div class="wk-pic">${face(w)}</div>
    <div class="wk-t"><div class="wk-in">
      <div class="wk-h"><h3><a href="${link(w, t)}">${w.name}</a></h3><bdi>${w.cv}</bdi></div>
      <p class="wk-n">${flag(w.nation)}${D.nations[w.nation][0]}، ${D.jobs[w.job]}</p>
      <dl><div><dt>العمر</dt><dd>${w.age} سنة</dd></div><div><dt>الخبرة</dt><dd>${expText(w)}</dd></div><div><dt>الديانة</dt><dd>${w.faith}</dd></div><div><dt>الراتب</dt><dd>${PRICE}</dd></div></dl>
      <p class="wk-c"><span>${D.types[t].cost}</span><b>${PRICE}</b></p>
      <span class="cta" aria-hidden="true">عرض السيرة</span>
    </div></div></li>`;

  /* ---- CV list ---- */
  const list = $('#list');
  if (list) {
    const form = $('#filters'), KEYS = ['experience_status', 'age', 'job', 'nationality_id'], PER = 6;
    const val = k => (form.elements[k].value || '');
    const paintHead = first => {
      const t = typeOf(), T = D.types[t], head = $('#head');
      head.dataset.type = t;
      $('h1', head).innerHTML = T.h.map(l => `<span class="ln"><span>${l}</span></span>`).join('');
      $('.ph-p', head).textContent = T.p;
      $('.ph-who', head).src = `assets/img/${T.img}.webp`;
      $('.crumb b', head).textContent = T.name;
      document.title = `${T.name} | آل نمر للاستقدام`;
      form.elements.type.value = t;
      head.classList.remove('play'); void head.offsetWidth; head.classList.add('play');
      if (!first) draw($('.ph-line', head));
    };
    const paint = () => {
      const t = typeOf(), [lo, hi] = (val('age') || '0_99').split('_').map(Number), e = val('experience_status');
      const all = D.workers.filter(w => w.types.includes(t) && w.age >= lo && w.age <= hi && (!e || w.exp === +(e === 'has_experience')) && (!val('job') || w.job == val('job')) && (!val('nationality_id') || w.nation == val('nationality_id')));
      const pages = Math.max(1, Math.ceil(all.length / PER)), page = Math.min(pages, Math.max(1, +q.get('page') || 1)), a = (page - 1) * PER;
      $('#count').textContent = all.length ? `عرض ${a + 1} إلى ${Math.min(a + PER, all.length)} من ${all.length}` : 'لا توجد نتائج';
      const ask = `<li class="wk-ask" data-in><h3>${all.length ? 'لم تجد من تبحث عنه؟' : 'لا توجد سير بهذه المواصفات الآن'}</h3><p>${all.length ? 'أخبرنا بالمواصفات، ويبحث معك فريقنا.' : 'غيّر خيارات البحث، أو أخبرنا بما تحتاجه.'}</p><a class="btn" href="index.html#contact">أرسل طلبك</a></li>`;
      list.innerHTML = all.slice(a, a + PER).map((w, i) => card(w, t, i)).join('') + (page === pages ? ask : '');
      list.classList.toggle('none', !all.length);
      $('#pages').innerHTML = pages < 2 ? '' : Array.from({ length: pages }, (_, i) => { const u = new URLSearchParams(q); u.set('page', i + 1); return `<a href="?${u}" data-page="${i + 1}"${i + 1 === page ? ' aria-current="page"' : ''}>${i + 1}</a>`; }).join('');
      $('#clear').hidden = !KEYS.some(val);
      const used = KEYS.filter(val).length, tag = $('.f-open b'); tag.hidden = !used; tag.textContent = used;
      $('.f-done .btn').textContent = all.length ? `عرض النتائج (${all.length})` : 'لا توجد نتائج';
      watch(list);
    };
    const save = push => {
      KEYS.forEach(k => val(k) ? q.set(k, val(k)) : q.delete(k));
      q.set('type', typeOf());
      history[push ? 'pushState' : 'replaceState'](null, '', '?' + q);
    };
    const fill = () => KEYS.forEach(k => { const v = q.get(k) || '', f = form.elements[k]; if (f.tagName) f.value = v; else [...f].forEach(r => { r.checked = r.value === v; }); });
    const toList = () => $('#results').scrollIntoView();
    form.addEventListener('change', () => { q.delete('page'); save(); paint(); });
    form.addEventListener('submit', e => { e.preventDefault(); save(); paint(); });
    $('#clear').addEventListener('click', () => { KEYS.forEach(k => q.delete(k)); q.delete('page'); fill(); save(); paint(); });
    $('#pages').addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); q.set('page', a.dataset.page); save(true); paint(); toList(); });
    addEventListener('popstate', () => { [...q.keys()].forEach(k => q.delete(k)); new URLSearchParams(location.search).forEach((v, k) => q.set(k, v)); fill(); paintHead(); paint(); });
    /* phones: search options slide up from the bottom */
    const opener = $('.f-open'), sheet = o => { form.classList.toggle('open', o); opener.setAttribute('aria-expanded', o); document.documentElement.classList.toggle('menu-lock', o); (o ? $('select', form) : opener).focus({ preventScroll: true }); };
    opener.addEventListener('click', () => sheet(true));
    $('.f-done .btn').addEventListener('click', () => { sheet(false); toList(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && form.classList.contains('open')) sheet(false); });
    document.addEventListener('click', e => { if (form.classList.contains('open') && !form.contains(e.target) && !opener.contains(e.target)) { e.preventDefault(); sheet(false); } }, true);
    matchMedia('(min-width:1080px)').addEventListener('change', () => form.classList.contains('open') && sheet(false));
    fill(); paintHead(true); paint();
  }

  /* ---- CV page ---- */
  const prof = $('#profile');
  if (prof) {
    const w = D.workers.find(x => x.id == q.get('id')) || D.workers[0];
    const t = w.types.includes(q.get('type')) ? q.get('type') : w.types[0], T = D.types[t];
    const put = (k, h) => $$(`[data-f="${k}"]`).forEach(e => { e.innerHTML = h; });
    prof.dataset.type = t;
    document.title = `${w.name}، ${D.jobs[w.job]} | آل نمر للاستقدام`;
    put('name', w.name); put('job', D.jobs[w.job]); put('cv', `<bdi>${w.cv}</bdi>`); put('type', T.name); put('act', T.act); put('cost', T.cost); put('price', PRICE);
    put('nation', flag(w.nation) + D.nations[w.nation][0]); put('age', `${w.age} سنة`); put('exp', expText(w));
    $('#back').href = `workers.html?type=${t}`;
    $('.pf-pic').innerHTML = face(w); $('.pf-pic img').alt = `صورة ${w.name}`;
    $('#facts').innerHTML = [['المهنة', D.jobs[w.job]], ['الجنسية', D.nations[w.nation][0]], ['العمر', w.age + ' سنة'], ['الديانة', w.faith], ['الحالة الاجتماعية', w.status], ['عدد الأطفال', w.kids], ['التعليم', w.edu], ['الطول', w.tall + ' سم'], ['الوزن', w.kg + ' كجم']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    $('#skills').innerHTML = w.skills.map(s => `<li>${s}</li>`).join('');
    $('#past').innerHTML = w.past.length ? w.past.map(([c, j, d]) => `<li><b>${j}</b><span>${c}، ${d}</span></li>`).join('') : '<li class="no"><span>لا توجد خبرة سابقة مسجّلة في هذه السيرة.</span></li>';
    if (t === 'egar') $$('.only-buy').forEach(e => e.remove());
    const more = D.workers.filter(x => x !== w && x.types.includes(t)).sort((a, b) => (b.job === w.job) - (a.job === w.job)).slice(0, 4);
    $('#more').innerHTML = more.map((x, i) => card(x, t, i)).join('');
    $('#share').addEventListener('click', async e => {
      const b = e.currentTarget, say = m => { $('span', b).textContent = m; setTimeout(() => { $('span', b).textContent = 'مشاركة'; }, 2200); };
      try { if (navigator.share) await navigator.share({ title: document.title, url: location.href }); else { await navigator.clipboard.writeText(location.href); say('نُسخ الرابط'); } }
      catch (err) { if (err.name !== 'AbortError') say('تعذّر النسخ'); }
    });

    /* ---- Booking: rent = package, address, confirm. Others = account, then an agent. ---- */
    const dlg = $('#book'), rent = t === 'egar', form = $('form', dlg);
    $$('[data-flow]', dlg).forEach(s => { if ((s.dataset.flow === 'rent') !== rent) s.remove(); });
    const panes = $$('.pane', dlg), marks = $('.marks', dlg), next = $('.next', dlg), prev = $('.prev', dlg);
    marks.innerHTML = panes.slice(0, -1).map(p => `<li>${p.dataset.title}</li>`).join('');
    const F = form.elements;
    F.maid_id.value = w.id; F.service_type.value = t;
    if (rent) $('.packs', dlg).innerHTML = D.packages.map((p, i) => `<label class="pick"><input type="radio" name="package_id" value="${p.id}"${i ? '' : ' checked'}><span><b>${p.name}</b><small>${p.duration}</small></span><strong>${PRICE}</strong></label>`).join('');
    else $('.agents', dlg).innerHTML = D.agents.map((a, i) => `<label class="pick"><input type="radio" name="customer" value="${a.id}"${i ? '' : ' checked'}><span><b>${a.name}</b><small>اتصال أو واتساب</small></span></label>`).join('');
    let at = 0;
    const latin = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\s-]/g, '');
    const bad = f => {
      const v = f.value.trim();
      if (f.type === 'tel') return /^(0?5\d{8}|(\+|00)?9665\d{8})$/.test(latin(v)) ? '' : 'مثال: 5xxxxxxxx';
      if (f.name === 'password_confirmation') return v === F.password.value ? '' : 'كلمتا المرور غير متطابقتين';
      return v ? '' : 'هذا الحقل مطلوب';
    };
    const check = f => { const m = bad(f), box = f.closest('.field'); box.classList.toggle('bad', !!m); $('em', box).textContent = m; f.setAttribute('aria-invalid', !!m); return !m; };
    const live = p => $$('[data-req]', p).filter(f => !f.closest('[hidden]'));
    const go = n => {
      at = n;
      panes.forEach((p, i) => { p.hidden = i !== n; });
      $$('li', marks).forEach((m, i) => { m.className = i < n ? 'did' : i === n ? 'now' : ''; i === n ? m.setAttribute('aria-current', 'step') : m.removeAttribute('aria-current'); });
      const end = n === panes.length - 1;
      prev.hidden = !n || end; next.hidden = false;
      next.textContent = end ? 'إغلاق' : panes[n].dataset.next;
      if (rent && n === 2) {
        const p = D.packages.find(x => x.id == F.package_id.value), skip = F.address_mode.value === 'skip';
        $('.sum', dlg).innerHTML = [['العاملة', w.name], ['الباقة', p.name], ['المدة', p.duration], ['العنوان', skip ? 'يُحدّد لاحقًا' : ''], ['الإجمالي شامل الضريبة', PRICE]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
        if (!skip) $$('.sum dd', dlg)[3].textContent = F['address[address]'].value;
        if (!skip && !F.name.value) { F.name.value = F['address[name]'].value; F.phone.value = F['address[phone]'].value; }
      }
      const h = $('h3', panes[n]); h.tabIndex = -1; h.focus({ preventScroll: true });
      $('.dlg-b', dlg).scrollTop = 0;
    };
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (at === panes.length - 1) return dlg.close();
      const wrong = live(panes[at]).filter(f => !check(f));
      wrong.length ? wrong[0].focus() : go(at + 1);
    });
    prev.addEventListener('click', () => go(at - 1));
    form.addEventListener('input', e => { const b = e.target.closest('.field.bad'); if (b) check(e.target); });
    form.addEventListener('change', e => {
      if (e.target.name === 'address_mode') $('.addr', dlg).hidden = e.target.value === 'skip';
      if (e.target.name === 'account') { const reg = e.target.value === 'new'; $$('.reg', dlg).forEach(x => { x.hidden = !reg; }); panes[0].dataset.next = reg ? 'إنشاء الحساب والمتابعة' : 'تسجيل الدخول والمتابعة'; next.textContent = panes[0].dataset.next; F.password.autocomplete = reg ? 'new-password' : 'current-password'; }
    });
    $$('[data-book]').forEach(b => b.addEventListener('click', () => { dlg.showModal(); go(0); }));
    $('.x', dlg).addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => { if (F.password) { F.password.value = ''; F.password_confirmation.value = ''; } });
  }
  watch();
})();
