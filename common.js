(function typograph(){
  // однобуквенные (В, и, с…), двухбуквенные строчные (на, по, из…) и частые короткие служебные слова; аббревиатуры вроде «ИИ» не трогаем
  const short = /(^|[\s(«"„])([А-ЯЁа-яё]|[а-яё]{2}|без|для|над|под|при|про|изо|обо|что|как|или|так|его|нам|вас|вам|Для|При|Без)[ \t\n]+/g;
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {acceptNode: n =>
    /^(SCRIPT|STYLE|SVG|PATH)$/i.test(n.parentNode.nodeName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT});
  const nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
  nodes.forEach(n => {
    let t = n.nodeValue; if (!t.trim()) return;
    let prev; do { prev = t; t = t.replace(short, '$1$2\u00A0'); } while (t !== prev);   // повторяем — для цепочек вида «и в»
    t = t.replace(/\s+—/g, '\u00A0—');
    n.nodeValue = t;
  });
})();
(function setUnits(){
  const r = document.documentElement, set = () => {
    const cw = r.clientWidth;
    if (cw <= 820){ r.style.removeProperty('--w'); r.style.removeProperty('--u'); return; }
    const w = cw / 1440, u = Math.min(w, innerHeight / 800);
    r.style.setProperty('--w', w + 'px');
    r.style.setProperty('--u', u + 'px');
    // Широкие экраны (шире 1920): у контентных блоков боковые поля вдвое больше (80 вместо 40 px макета),
    // а содержимое пропорционально ужимается под оставшуюся ширину
    const wide = cw > 1920;
    r.classList.toggle('wide', wide);
    if (wide){
      const w2 = (cw - 160 * w) / 1360;
      r.style.setProperty('--padW', (80 * w) + 'px');
      r.style.setProperty('--w2', w2 + 'px');
      r.style.setProperty('--u2', (u * w2 / w) + 'px');
    }
  };
  set(); addEventListener('resize', set);
})();
document.fonts && document.fonts.ready.then(() => document.body.classList.toggle("onest", !document.fonts.check('300 20px "Hyper"')));
/* ---------- Меню ---------- */
(function(){
  const menu = document.getElementById('menu'), burger = document.getElementById('burger');
  const tabs = [...menu.querySelectorAll('.m-tab')], panels = [...menu.querySelectorAll('.m-panel')];
  function show(i){ tabs.forEach((t,k) => { t.classList.toggle('on', k === i); t.setAttribute('aria-selected', k === i); }); panels.forEach((p,k) => p.classList.toggle('on', k === i)); }
  function open(i){ show(i || 0); menu.hidden = false; document.body.classList.add('menu-open'); burger.setAttribute('aria-expanded','true');
    requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('open'))); tabs[i || 0].focus({preventScroll:true}); }
  function close(){ menu.classList.remove('open'); document.body.classList.remove('menu-open'); burger.setAttribute('aria-expanded','false');
    setTimeout(() => { if (!menu.classList.contains('open')) menu.hidden = true; }, 350); burger.focus({preventScroll:true}); }
  burger.addEventListener('click', () => open(0));
  document.getElementById('menuClose').addEventListener('click', close);
  document.querySelectorAll('[data-menu]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); open(+a.dataset.menu); }));
  tabs.forEach((t,k) => { t.addEventListener('click', () => show(k)); t.addEventListener('mouseenter', () => { if (matchMedia('(hover:hover)').matches) show(k); }); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) close(); });
  // ссылки меню: переход явно (страница), якорь на этой же странице — просто закрыть меню
  menu.addEventListener('click', e => { const l = e.target.closest('a[href]'); if (!l || l.getAttribute('href') === '#') return;
    const u = new URL(l.href, location.href); if (u.pathname === location.pathname && u.hash){ close(); return; }
    e.preventDefault(); location.assign(u.href); });
})();