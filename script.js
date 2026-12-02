(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- Дані (вигадані) ---------- */
  const SERVICES = [
    { id: 'cut',   name: 'Чоловіча стрижка',     desc: 'Консультація, миття голови, стрижка та укладання.', time: '60 хв', price: 600 },
    { id: 'fade',  name: 'Фейд',                desc: 'Плавний перехід машинкою та небезпечною бритвою.', time: '60 хв', price: 650 },
    { id: 'beard', name: 'Борода',              desc: 'Форма, контур, гарячий рушник і олія.',         time: '40 хв', price: 450 },
    { id: 'shave', name: 'Королівське гоління', desc: 'Небезпечна бритва, піна, два рушники, догляд.',  time: '45 хв', price: 700 },
    { id: 'combo', name: 'Стрижка + борода',    desc: 'Повний образ за один візит зі знижкою.',        time: '90 хв', price: 950 },
    { id: 'kids',  name: 'Дитяча стрижка',      desc: 'Для гостей до 12 років, спокійно й без поспіху.', time: '40 хв', price: 450 },
  ];
  const GALLERY = [
    { t: 'Класика',     i: 'scissors', g: 'linear-gradient(160deg,#1b1b1b,#050505)', img: 'images/glib-albovsky-cmoQYMqGgoI-unsplash.jpg' },
    {
  t: 'Королівське гоління',
  i: 'razor',
  g: 'linear-gradient(160deg,#2b2412,#080808)',
  img: 'images/arthur-humeau-Twd3yaqA2NM-unsplash.jpg'
},
    {
  t: 'Борода',
  i: 'comb',
  g: 'linear-gradient(160deg,#151515,#2a2a2a)',
  img: 'images/cesar-badilla-miranda-YBKXbGwNDqc-unsplash.jpg'
},
    {
  t: 'Фейд',
  i: 'scissors',
  g: 'linear-gradient(160deg,#2a2a2a,#0a0a0a)',
  img: 'images/pexels-instasky-11994096.jpg'
},
{
  t: 'Укладання',
  i: 'comb',
  g: 'linear-gradient(160deg,#241d0c,#0b0b0b)',
  img: 'images/pexels-mk7-bober-41368449-11169551.jpg'
},
{
  t: 'Гарячий догляд',
  i: 'razor',
  g: 'linear-gradient(160deg,#101010,#2c2410)',
  img: 'images/pexels-instasky-9992816.jpg'
},
  ];
  const ADDRESS = 'вул. Золота, 17, Вигадайськ';
  const money = n => n.toLocaleString('uk-UA') + ' ₴';
  const store = {
    get() { try { return JSON.parse(localStorage.getItem('bs-bookings') || '[]'); } catch { return []; } },
    add(b) { try { localStorage.setItem('bs-bookings', JSON.stringify([...this.get(), b])); } catch {} },
  };

  /* ---------- Рендер послуг і галереї ---------- */
  $('#services-list').innerHTML = SERVICES.map(s => `
    <li>
      <h3>${s.name}</h3><p>${s.desc}</p>
      <span class="time">${s.time}</span><span class="price">${money(s.price)}</span>
      <button class="btn btn-line pick" type="button" data-service="${s.id}">Обрати</button>
    </li>`).join('');

  // Фон картки: якщо є фото — фото з темним градієнтом знизу (для читабельності підпису)
  const bg = g => g.img
    ? `linear-gradient(to top,rgba(0,0,0,.78),rgba(0,0,0,.08) 55%),url('${encodeURI(g.img).replace(/'/g, '%27')}') center/cover no-repeat`
    : g.g;
  const tile = (g, tag = 'button') => {
    const attrs = tag === 'button'
      ? `type="button" data-i="${GALLERY.indexOf(g)}" aria-label="Відкрити: ${g.t}"`
      : '';
    const icon = g.img ? '' : `<svg aria-hidden="true"><use href="#i-${g.i}"/></svg>`;
    return `<${tag} class="tile" style="--g:${bg(g)}" ${attrs}>${icon}<span>${g.t}</span></${tag}>`;
  };
  const renderGrid = () => { $('#grid').innerHTML = GALLERY.map(g => tile(g)).join(''); };
  renderGrid();

  // Якщо файл фото не знайдено (хибний шлях або ім’я) — картка повертається до іконки, а не зникає
  GALLERY.forEach(g => {
    if (!g.img) return;
    const probe = new Image();
    probe.onerror = () => { console.warn('Фото не знайдено:', g.img); delete g.img; renderGrid(); };
    probe.src = g.img;
  });

  /* ---------- Шапка та меню ---------- */
  const header = $('.header'), nav = $('#nav'), burger = $('#burger');
  const onScroll = () => header.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const setMenu = open => {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $$('a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));

  $('#to-top').addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));
  $('#year').textContent = new Date().getFullYear();

  const toast = msg => {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast.id); toast.id = setTimeout(() => t.classList.remove('show'), 2400);
  };
  $('#copy-address').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(ADDRESS); toast('Адресу скопійовано'); }
    catch { toast(ADDRESS); }
  });

  /* ---------- Модальні вікна ---------- */
  let lastFocus = null;
  const openLayer = el => {
    lastFocus = document.activeElement; el.hidden = false; document.body.classList.add('lock');
  };
  const closeLayer = el => {
    el.hidden = true; document.body.classList.remove('lock'); lastFocus && lastFocus.focus();
  };
  $$('[data-close]').forEach(b => b.addEventListener('click', () => closeLayer(b.closest('.modal, .lightbox'))));
  $$('.modal, .lightbox').forEach(m => m.addEventListener('mousedown', e => { if (e.target === m) closeLayer(m); }));
  addEventListener('keydown', e => {
    const open = $$('.modal, .lightbox').find(m => !m.hidden);
    if (!open) return;
    if (e.key === 'Escape') closeLayer(open);
    if (open.id === 'lightbox') { if (e.key === 'ArrowLeft') lb(-1); if (e.key === 'ArrowRight') lb(1); }
  });

  /* ---------- Галерея ---------- */
  let cur = 0;
  const showLb = () => { $('#lb-fig').innerHTML = tile(GALLERY[cur], 'div'); };
  const lb = d => { cur = (cur + d + GALLERY.length) % GALLERY.length; showLb(); };
  $('#grid').addEventListener('click', e => {
    const t = e.target.closest('.tile'); if (!t) return;
    cur = +t.dataset.i; showLb(); openLayer($('#lightbox'));
  });
  $('#lb-prev').addEventListener('click', () => lb(-1));
  $('#lb-next').addEventListener('click', () => lb(1));

  /* ---------- Запис ---------- */
  const modal = $('#booking'), form = $('#form'), done = $('#done');
  const fService = $('#f-service'), fDate = $('#f-date'), fName = $('#f-name'), fPhone = $('#f-phone');
  const slotsEl = $('#slots');
  let time = '';

  fService.innerHTML = SERVICES.map(s => `<option value="${s.id}">${s.name} — ${money(s.price)}</option>`).join('');
  const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const today = iso(new Date());
  fDate.min = today;
  fDate.max = iso(new Date(Date.now() + 60 * 864e5));

  const updateTotal = () => { $('#total').textContent = money(SERVICES.find(s => s.id === fService.value).price); };

  // «Зайняті» слоти: детерміновано від дати + реальні записи з localStorage
  const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const busy = (date, t) => hash(date + t) % 4 === 0 || store.get().some(b => b.date === date && b.time === t);

  function renderSlots() {
    time = ''; setErr('time', '');
    const d = fDate.value;
    if (!d) { slotsEl.innerHTML = '<p>Спочатку оберіть дату.</p>'; return; }
    const day = new Date(d + 'T00:00').getDay();
    const [from, to] = day === 0 ? [11, 18] : [10, 21];
    const now = new Date(), isToday = d === today, list = [];
    for (let h = from; h < to; h++) for (const m of ['00', '30']) list.push(`${String(h).padStart(2, '0')}:${m}`);
    slotsEl.innerHTML = list.map(t => {
      const [h, m] = t.split(':').map(Number);
      const past = isToday && (h * 60 + m) <= now.getHours() * 60 + now.getMinutes() + 30;
      return `<button type="button" aria-pressed="false" ${past || busy(d, t) ? 'disabled' : ''}>${t}</button>`;
    }).join('');
    if (!$('button:not(:disabled)', slotsEl)) slotsEl.insertAdjacentHTML('beforeend', '<p>На цей день вільних місць немає. Оберіть іншу дату.</p>');
  }
  slotsEl.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    $$('button', slotsEl).forEach(x => x.setAttribute('aria-pressed', x === b));
    time = b.textContent; setErr('time', '');
  });

  const setErr = (k, msg) => {
    $(`[data-for="${k}"]`).textContent = msg;
    const f = { date: fDate, name: fName, phone: fPhone }[k]; f && f.classList.toggle('bad', !!msg);
  };

  function openBooking(serviceId) {
    form.hidden = false; done.hidden = true; form.reset();
    if (serviceId) fService.value = serviceId;
    fDate.value = today; renderSlots(); updateTotal();
    ['date', 'time', 'name', 'phone'].forEach(k => setErr(k, ''));
    openLayer(modal); fName.focus({ preventScroll: true });
  }
  document.addEventListener('click', e => {
    const pick = e.target.closest('.pick');
    const book = e.target.closest('.js-book');
    if (pick) openBooking(pick.dataset.service);
    else if (book) { setMenu(false); openBooking(); }
  });
  fService.addEventListener('change', updateTotal);
  fDate.addEventListener('change', () => { setErr('date', fDate.value ? '' : 'Оберіть дату'); renderSlots(); });

  form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    const fail = (k, m) => { setErr(k, m); ok = false; };
    fDate.value && fDate.value >= today ? setErr('date', '') : fail('date', 'Оберіть дату не раніше за сьогоднішню');
    time ? setErr('time', '') : fail('time', 'Оберіть вільний час');
    fName.value.trim().length >= 2 ? setErr('name', '') : fail('name', 'Введіть ім’я (мінімум 2 літери)');
    const digits = fPhone.value.replace(/\D/g, '');
    digits.length >= 10 && digits.length <= 13 ? setErr('phone', '') : fail('phone', 'Введіть номер телефону, наприклад +38 000 000 00 00');
    if (!ok) { const bad = $('.err:not(:empty)', form); bad && bad.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }

    const s = SERVICES.find(x => x.id === fService.value);
    const code = 'BS-' + (1000 + Math.floor(Math.random() * 9000));
    store.add({ code, date: fDate.value, time, service: s.id });
    const dateTxt = new Date(fDate.value + 'T00:00').toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', weekday: 'long' });
    $('#done-text').innerHTML = `${fName.value.trim()}, чекаємо на вас: ${dateTxt}, ${time}.<br>${s.name}, майстер: ${$('#f-master').value}. До сплати: ${money(s.price)}.<br>Номер запису: <b>${code}</b>`;
    form.hidden = true; done.hidden = false;
  });
})();