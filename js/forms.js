/* Service forms, account pages, questions and contact.
   PROTOTYPE: nothing is uploaded or stored. Field names follow the backend. */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const latin = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\s-]/g, '');
  const FLAG = { 174: 'philippines', 300: 'ethiopia', 100: 'india', 299: 'pakistan', 18: 'bangladesh', 113: 'kenya' };
  const PERSON = '<svg viewBox="0 0 60 84" aria-hidden="true"><path d="M10 84V54a20 20 0 0 1 40 0v30"/><circle cx="30" cy="11" r="11"/></svg>';
  const MAX = 5 * 1024 * 1024;

  /* ---- One field, one message ---- */
  const fault = f => {
    const v = f.value.trim(), form = f.form;
    if (!v) return f.hasAttribute('data-req') ? (f.type === 'file' ? 'أرفق هذا الملف' : f.tagName === 'SELECT' ? 'اختر من القائمة' : 'هذا الحقل مطلوب') : '';
    if (f.type === 'tel' && !(f.name === 'phone_of_relative' ? /^\+?\d{7,15}$/ : /^(0?5\d{8}|(\+|00)?9665\d{8})$/).test(latin(v))) return f.name === 'phone_of_relative' ? 'اكتب رقمًا صحيحًا' : 'مثال: 5xxxxxxxx';
    if (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(v)) return 'مثال: name@mail.com';
    if (f.inputMode === 'numeric' && f.type !== 'tel' && !/^\d+$/.test(latin(v))) return 'أرقام فقط';
    if (f.name === 'number_of_workers_required' && +latin(v) < 1) return 'اكتب عددًا أكبر من صفر';
    if (f.name === 'password_confirmation' && v !== form.elements.password.value.trim()) return 'كلمتا المرور غير متطابقتين';
    return '';
  };
  const check = f => {
    const m = f.fileError || fault(f), box = f.closest('.field,.up-f');
    box.classList.toggle('bad', !!m); $('em', box).textContent = m; f.setAttribute('aria-invalid', !!m);
    return !m;
  };
  const fields = c => $$('input,select,textarea', c).filter(f => f.closest('.field,.up-f'));
  const valid = form => { const wrong = fields(form).filter(f => !check(f)); if (wrong.length) wrong[0].focus(); return wrong.length; };
  $$('form[data-form]').forEach(form => form.addEventListener('input', e => { if (e.target.closest('.bad')) check(e.target); }));

  /* ---- Service forms ---- */
  const form = $('form[data-form=service]');
  if (form) {
    const F = form.elements, secs = $$('.fs', form), warn = $('.warn', form);
    const put = (k, v, html) => $$(`[data-live="${k}"]`).forEach(e => { e.classList.toggle('empty', !v); v && html ? e.innerHTML = html : e.textContent = v || e.dataset.empty || 'لم يُكتب بعد'; });
    const files = $$('.up-f input', form);
    const live = () => {
      $$('[data-live]').forEach(e => {
        const k = e.dataset.live, f = F[k];
        if (k === 'files') { const n = files.filter(x => x.files.length).length; e.textContent = `${n} من ${files.length}`; return; }
        if (!f) return;
        if (f.tagName === 'SELECT') { const o = f.selectedOptions[0], v = f.value ? o.text : ''; put(k, v, FLAG[f.value] && k === 'nationality_id' ? `<i class="fl" style="background-image:url(assets/flags/${FLAG[f.value]}.svg)"></i>${v}` : ''); }
        else put(k, f.value.trim() && f.value.trim() + (e.dataset.unit || ''));
      });
      const crew = $('.crew');
      if (crew) { const n = Math.max(0, parseInt(latin(F.number_of_workers_required.value)) || 0), show = Math.min(n, 12); if (crew.dataset.n !== String(n)) { crew.dataset.n = n; crew.innerHTML = PERSON.repeat(show) + (n > 12 ? `<b>+${(n - 12).toLocaleString('en')}</b>` : '') || PERSON.replace('<svg', '<svg class="off"').repeat(3); } }
      secs.forEach(s => {
        const need = fields(s).filter(f => f.hasAttribute('data-req')), all = need.length ? need : fields(s), done = all.filter(f => f.value.trim() && !fault(f)).length, a = $(`.tk-s a[href="#${s.id}"]`), full = done === all.length;
        a.classList.toggle('full', full && done > 0);
        $('span', a).textContent = full ? 'مكتمل' : need.length ? `${done} من ${all.length}` : done ? `${done} من ${all.length}` : 'اختياري';
      });
      const must = fields(form).filter(f => f.hasAttribute('data-req')), ok = must.filter(f => f.value.trim() && !fault(f)).length;
      $('.tk-h').style.setProperty('--p', ok / must.length); $('.tk-m').textContent = ok === must.length ? 'اكتملت الحقول المطلوبة' : `اكتمل ${ok} من ${must.length}`;
    };
    files.forEach(f => {
      const box = f.closest('.up-f'), hint = $('small', box), idle = hint.textContent, face = f.name === 'worker_personal_photo' && $('.tk-face');
      const blank = face && face.innerHTML; let url;
      const clear = () => { f.value = ''; f.fileError = ''; };
      const paint = () => {
        const x = f.files[0]; box.classList.toggle('has', !!x);
        hint.textContent = x ? `${x.name}، ${x.size < 1e6 ? Math.max(1, Math.round(x.size / 1024)) + ' KB' : (x.size / 1048576).toFixed(1) + ' MB'}` : idle;
        $('button', box)?.remove();
        if (x) { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'إزالة الملف'; b.onclick = e => { e.preventDefault(); clear(); paint(); live(); f.focus(); }; box.append(b); }
        if (face) { if (url) URL.revokeObjectURL(url); url = ''; if (x && x.type.startsWith('image/')) { url = URL.createObjectURL(x); const i = new Image(); i.src = url; i.alt = 'الصورة المرفقة'; face.replaceChildren(i); } else face.innerHTML = blank; }
      };
      f.addEventListener('change', () => {
        const x = f.files[0]; let m = '';
        if (x && !/^(image\/|application\/pdf$)/.test(x.type)) m = 'الملف يجب أن يكون PDF أو صورة';
        else if (x && x.size > MAX) m = 'حجم الملف أكبر من 5MB';
        if (m) clear();
        paint(); f.fileError = m; check(f); f.fileError = ''; if (!m) { box.classList.remove('bad'); $('em', box).textContent = ''; }
        live();
      });
      ['dragenter', 'dragover'].forEach(t => box.addEventListener(t, () => box.classList.add('over')));
      ['dragleave', 'drop'].forEach(t => box.addEventListener(t, () => box.classList.remove('over')));
    });
    form.addEventListener('input', live); form.addEventListener('change', live); live();
    form.addEventListener('submit', e => {
      e.preventDefault();
      const n = valid(form); live();
      warn.textContent = n ? (n === 1 ? 'بقي حقل واحد يحتاج مراجعة.' : n === 2 ? 'بقي حقلان يحتاجان مراجعة.' : n < 11 ? `بقيت ${n} حقول تحتاج مراجعة.` : `بقي ${n} حقلًا تحتاج مراجعة.`) : '';
      if (n) return;
      const done = $('.fdone'); form.hidden = true; done.hidden = false; done.scrollIntoView({ block: 'start' }); done.focus({ preventScroll: true });
    });
    $('[data-again]').addEventListener('click', () => { form.reset(); files.forEach(f => f.dispatchEvent(new Event('change', { bubbles: true }))); $$('.bad', form).forEach(b => { b.classList.remove('bad'); $('em', b).textContent = ''; }); $('.fdone').hidden = true; form.hidden = false; live(); secs[0].scrollIntoView(); });
  }

  /* ---- Account ---- */
  $$('.pw button').forEach(b => b.addEventListener('click', () => { const i = $('input', b.parentNode), on = i.type === 'password'; i.type = on ? 'text' : 'password'; b.textContent = on ? 'إخفاء' : 'إظهار'; b.setAttribute('aria-pressed', on); }));
  $$('form[data-form=account]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const n = $('.note', f); if (valid(f)) { n.classList.remove('show'); return; }
    n.textContent = f.dataset.done; n.classList.add('show');
    $$('input[type=password],.pw input', f).forEach(i => { i.value = ''; });
  }));

  /* ---- Contact: opens the visitor's email app; shows whether the office is open in Riyadh now ---- */
  const mail = $('form[data-form=mail]');
  if (mail) {
    mail.addEventListener('submit', e => {
      e.preventDefault(); if (valid(mail)) return;
      const v = k => mail.elements[k].value.trim();
      $('.note', mail).textContent = 'فتحنا رسالة جاهزة في تطبيق البريد لديك. راجعها ثم أرسلها.'; $('.note', mail).classList.add('show');
      location.href = `mailto:info@mncr.sa?subject=${encodeURIComponent(v('subject'))}&body=${encodeURIComponent(`${v('message')}\n\n${v('name')}\n${v('phone')}\n${v('email')}`)}`;
    });
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Riyadh', weekday: 'short', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
    const open = p.weekday !== 'Fri' && +p.hour >= 8 && +p.hour < 16, o = $('.now-o');
    o.classList.toggle('yes', open); o.textContent = open ? 'مفتوح الآن، حتى 4 عصرًا' : 'مغلق الآن، اترك رسالتك'; o.hidden = false;
    const c = $('#copy'); c.addEventListener('click', async () => { try { await navigator.clipboard.writeText('EGGA7010'); c.textContent = 'نُسخ العنوان'; } catch { c.textContent = 'EGGA7010'; } setTimeout(() => { c.textContent = 'انسخ العنوان المختصر'; }, 2200); });
  }

  /* ---- Questions: open one, search all ---- */
  const qs = $$('.fqs .q');
  qs.forEach(q => $('button', q).addEventListener('click', () => { const o = q.classList.toggle('open'); $('button', q).setAttribute('aria-expanded', o); }));
  const find = $('#find');
  if (find) {
    const plain = s => s.replace(/[\u064B-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase();
    const text = qs.map(q => plain(q.textContent));
    find.addEventListener('input', () => {
      const words = plain(find.value).split(/\s+/).filter(Boolean); let n = 0;
      qs.forEach((q, i) => { const ok = words.every(w => text[i].includes(w)); q.hidden = !ok; if (ok) n++; });
      $$('.fg-q').forEach(g => { g.hidden = !$('.q:not([hidden])', g); });
      $('.no-q').hidden = n > 0; $('#found').textContent = words.length ? (n ? `عدد النتائج: ${n}` : 'لا توجد نتائج') : '';
    });
    find.form.addEventListener('submit', e => { e.preventDefault(); $('.fqs').scrollIntoView(); });
  }
  /* side lists follow the scroll */
  const toc = $$('.fqs aside a');
  if (toc.length) {
    const spots = toc.map(a => $(a.hash));
    const at = () => { let k = 0; spots.forEach((s, i) => { if (!s.hidden && s.getBoundingClientRect().top < innerHeight * .4) k = i; }); if (scrollY + innerHeight > $('.fqs').getBoundingClientRect().bottom + scrollY + 40) k = Math.max(k, spots.length - 1); const row = toc[0].parentNode; if (k !== row.k) { row.k = k; if (row.scrollWidth > row.clientWidth + 2) { const x = toc[k].getBoundingClientRect(), y = row.getBoundingClientRect(); row.scrollBy({ left: x.left + x.width / 2 - y.left - y.width / 2, behavior: 'smooth' }); } } toc.forEach((a, i) => { a.classList.toggle('at', i === k); i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); };
    addEventListener('scroll', at, { passive: true }); at();
  }
})();
