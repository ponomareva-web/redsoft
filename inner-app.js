/* ===== Внутренние страницы: тема, версия контента, интерактив ===== */
(function(){
  const root = document.documentElement;
  const get = k => { try { return localStorage.getItem(k); } catch(e){ return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch(e){} };

  /* ---------- Тема: прототипы внутренних страниц — только светлая ---------- */
  root.removeAttribute('data-theme'); root.classList.remove('no-glow');

  /* ---------- Версия контента: «Версия клиента» / «Наша версия» ----------
     URL (?v=client|ours) важнее сохранённого выбора (rs-variant); по умолчанию — фактура */
  const mains = [...document.querySelectorAll('main[data-version]')];
  const vBtns = document.querySelectorAll('[data-ver-set]');
  const qv = new URLSearchParams(location.search).get('v');
  let ver = ['client','ours'].includes(qv) ? qv : (get('rs-variant') === 'ours' ? 'ours' : 'client');
  if (qv && ['client','ours'].includes(qv)) set('rs-variant', qv);
  function applyVer(scroll){
    if (mains.length < 2) return;
    if (!mains.some(m => m.dataset.version === ver)) ver = mains[0].dataset.version;
    mains.forEach(m => { m.hidden = m.dataset.version !== ver; });
    vBtns.forEach(b => b.setAttribute('aria-pressed', b.dataset.verSet === ver));
    const u = new URL(location.href); u.searchParams.set('v', ver); history.replaceState(null, '', u);
    if (scroll) scrollTo({top:0, behavior:'instant'});
    dispatchEvent(new Event('verchange')); dispatchEvent(new Event('resize'));
    reveal();
  }
  vBtns.forEach(b => b.addEventListener('click', () => { if (b.disabled) return; ver = b.dataset.verSet; set('rs-variant', ver); applyVer(true); }));

  /* ---------- Появление блоков ---------- */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }), {rootMargin:'0px 0px -8% 0px'}) : null;
  function reveal(){ document.querySelectorAll('main:not([hidden]) [data-r]:not(.in)').forEach(el => io ? io.observe(el) : el.classList.add('in')); }

  /* ---------- Слайдеры: стрелки + счётчик «01 / 05» ---------- */
  document.querySelectorAll('[data-slider]').forEach(sec => {
    const tr = sec.querySelector('.sl-tr'), items = [...tr.children], cnt = sec.querySelector('.cnt');
    const [prev, next] = sec.querySelectorAll('.pager .rbtn');
    let i = 0;
    const per = () => tr.classList.contains('c4') ? 4 : tr.classList.contains('c2') ? 2 : (tr.classList.contains('c1') || tr.classList.contains('auto')) ? 1 : 3;
    const pad = n => String(n).padStart(2, '0');
    function go(k){
      const max = Math.max(0, items.length - per()); i = Math.max(0, Math.min(max, k));
      tr.style.transform = `translateX(${-(items[i].offsetLeft - items[0].offsetLeft)}px)`;
      if (cnt) cnt.textContent = pad(Math.min(items.length, i + 1)) + ' / ' + pad(items.length);
      prev.disabled = i === 0; next.disabled = i >= max;
    }
    prev.addEventListener('click', () => go(i - 1)); next.addEventListener('click', () => go(i + 1));
    addEventListener('resize', () => go(i)); go(0);
  });

  /* ---------- Аккордеоны: открыт один пункт ---------- */
  document.querySelectorAll('.acc').forEach(acc => {
    const items = [...acc.querySelectorAll('.acc-i')];
    items.forEach(it => it.querySelector('.acc-b').addEventListener('click', () => {
      const was = it.classList.contains('open');
      items.forEach(x => { x.classList.remove('open'); x.querySelector('.acc-b').setAttribute('aria-expanded', 'false'); });
      if (!was){ it.classList.add('open'); it.querySelector('.acc-b').setAttribute('aria-expanded', 'true'); }
    }));
  });

  /* ---------- Вкладки (годы, партнёры, устройства): data-tabs → кнопки data-tab, элементы data-cat ---------- */
  document.querySelectorAll('[data-tabs]').forEach(box => {
    const btns = [...box.querySelectorAll('[data-tab]')], scope = box.closest('section') || box.parentNode;
    const els = [...scope.querySelectorAll('[data-cat]')];
    function show(v){
      btns.forEach(b => { const on = b.dataset.tab === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      els.forEach(e => e.classList.toggle('hide', v !== 'all' && !e.dataset.cat.split(' ').includes(v)));
    }
    btns.forEach(b => b.addEventListener('click', () => show(b.dataset.tab)));
    show((btns.find(b => b.classList.contains('on')) || btns[0]).dataset.tab);
  });

  /* ---------- Формы: без отправки, показываем «Заявка отправлена» ---------- */
  document.querySelectorAll('.c-form form').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault(); f.closest('.c-form').classList.add('sent');
  }));

  /* ---------- Счётчики ---------- */
  const cio = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, to = +el.dataset.count, t0 = performance.now(), d = 1400, fmt = v => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    (function f(t){ const k = Math.min(1, (t - t0) / d); el.textContent = (el.dataset.pre || '') + fmt(to * (1 - Math.pow(1 - k, 3))) + (el.dataset.suf || ''); if (k < 1) requestAnimationFrame(f); })(t0);
  }), {threshold:.4}) : null;
  if (cio) document.querySelectorAll('[data-count]').forEach(el => cio.observe(el));

  /* ссылка из меню на блок этой же страницы — закрываем меню */
  document.querySelectorAll('#menu a[href*="#"]').forEach(a => a.addEventListener('click', () => { const u = new URL(a.href, location.href); if (u.pathname === location.pathname){ const c = document.getElementById('menuClose'); c && c.click(); } }));

  applyVer(false);
  reveal();
})();
