/* Arena y Mar Holbox — interactive layer. Static HTML (and SEO) comes from build.mjs; no data leaves the browser. */
(() => {
  const D = window.AYM_DATA, A = window.AYM || { lang: 'es', root: '', pages: { r: {} } };
  const { WA, USD_RATE, RT_SAVING, ROUTES, ICONS } = D;
  const lang = A.lang, L = (pair) => pair[lang === 'es' ? 0 : 1], t = (es, en) => (lang === 'es' ? es : en);
  const store = { get: (k, d) => { try { return localStorage.getItem(k) || d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  let cur = store.get('aym-cur', 'MXN');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ic = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;

  /* ---------- Pricing ---------- */
  const STD_INC = [['Vehículo privado', 'Chofer profesional', 'Puerta a puerta'], ['Private vehicle', 'Professional driver', 'Door to door']];
  const route = (id) => ROUTES.find((r) => r.id === id) || ROUTES[0];
  const vehicleFor = (pax) => (pax <= 3 ? 'sedan' : 'van');
  const vehName = (v) => (v === 'sedan' ? t('Sedán privado', 'Private sedan') : t('Camioneta privada', 'Private van'));
  const oneWay = (r, pax) => (r.perPax ? r.perPax.base + Math.max(0, pax - r.perPax.basePax) * r.perPax.extra : r[vehicleFor(pax)]);
  const price = (r, pax, trip) => (trip === 'round' ? oneWay(r, pax) * 2 - RT_SAVING : oneWay(r, pax));
  const fromPrice = (r) => oneWay(r, r.perPax ? r.perPax.basePax : 1);
  const num = (n) => Math.round(n).toLocaleString('en-US');
  const amt = (n) => (cur === 'MXN' ? `$${num(n)}` : `US$${num(n / USD_RATE)}`);
  const money = (n) => (cur === 'MXN' ? `$${num(n)} MXN` : `≈ US$${num(n / USD_RATE)}`);
  const curLabel = () => (cur === 'MXN' ? 'MXN' : t('USD aprox.', 'USD approx.'));
  const includes = (r) => L(r.inc || STD_INC);
  const routeUrl = (id) => (id === 'holbox' ? A.pages.holbox : A.pages.r[id]);
  const bookUrl = (id, pax, trip, date) => `${A.pages.book}?route=${id}&pax=${pax}&trip=${trip}${date ? '&date=' + date : ''}`;
  const waUrl = (msg) => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
  const niceDate = (d) => new Date(d + 'T12:00').toLocaleDateString(lang === 'es' ? 'es-MX' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' });
  const tomorrow = new Date(Date.now() + 864e5).toISOString().slice(0, 10);

  function paintMoney() {
    $$('[data-mxn]').forEach((e) => { e.textContent = (e.dataset.pre || '') + money(+e.dataset.mxn); });
    $$('[data-cur]').forEach((b) => b.classList.toggle('on', b.dataset.cur === cur));
  }

  /* ---------- Quote widget ---------- */
  const quotes = new Map();
  function quoteWidget(el) {
    if (!quotes.has(el)) quotes.set(el, { route: el.dataset.route || 'holbox', pax: 2, trip: 'one', date: '' });
    const s = quotes.get(el), fixed = !!el.dataset.route, r = route(s.route), v = vehicleFor(s.pax), total = price(r, s.pax, s.trip);
    const waMsg = t(`Hola, quisiera cotizar: ${L(r.name)}, ${s.pax} pasajeros, ${s.trip === 'round' ? 'ida y vuelta' : 'solo ida'}${s.date ? ', ' + niceDate(s.date) : ''}.`, `Hi, I'd like a quote: ${L(r.name)}, ${s.pax} passengers, ${s.trip === 'round' ? 'round trip' : 'one way'}${s.date ? ', ' + niceDate(s.date) : ''}.`);
    el.innerHTML = `
      <h2 class="q-title">${t('Tu precio, al instante', 'Your price, instantly')}</h2>
      <p class="sub">${t('Tarifa fija por vehículo. Sin cargos sorpresa.', 'Fixed fare per vehicle. No surprise charges.')}</p>
      ${fixed ? '' : `<div class="field"><label for="q-route">${t('¿A dónde vas?', 'Where to?')}</label><select class="input" id="q-route" data-q="route">${ROUTES.map((x) => `<option value="${x.id}" ${x.id === s.route ? 'selected' : ''}>${L(x.name)}</option>`).join('')}</select></div>`}
      <div class="row2">
        <div class="field"><span class="label">${t('Pasajeros', 'Passengers')}</span><div class="stepper"><button type="button" data-q="minus" ${s.pax <= 1 ? 'disabled' : ''} aria-label="${t('Menos pasajeros', 'Fewer passengers')}">−</button><output aria-live="polite">${s.pax}</output><button type="button" data-q="plus" ${s.pax >= 20 ? 'disabled' : ''} aria-label="${t('Más pasajeros', 'More passengers')}">+</button></div></div>
        <div class="field"><label>${t('Fecha de llegada', 'Arrival date')}<input type="date" class="input" data-q="date" min="${tomorrow}" value="${s.date}"></label></div>
      </div>
      <div class="toggle" role="group" aria-label="${t('Tipo de viaje', 'Trip type')}"><button type="button" data-q="one" class="${s.trip === 'one' ? 'on' : ''}">${t('Solo ida', 'One way')}</button><button type="button" data-q="round" class="${s.trip === 'round' ? 'on' : ''}">${t('Ida y vuelta', 'Round trip')} · −${amt(RT_SAVING)}</button></div>
      <div class="price-box"><div><div class="label">${t('Total del grupo', 'Total for your group')}</div><span class="amt">${amt(total)}</span><span class="cur">${curLabel()}</span>
        <div class="pp">${s.pax > 1 ? `${money(total / s.pax)} ${t('por persona', 'per person')}` : '&nbsp;'}</div></div>
        <div class="meta">${vehName(v)}<br>${r.dur} ${t('de trayecto', 'travel time')}</div></div>
      <div class="incl">${includes(r).map((i) => `<span class="chip">${ic('check')}${i}</span>`).join('')}</div>
      <a class="btn btn-sun btn-block btn-lg" href="${bookUrl(r.id, s.pax, s.trip, s.date)}">${t('Continuar con la reserva', 'Continue to booking')} ${ic('arrow')}</a>
      <a class="q-wa" href="${waUrl(waMsg)}" target="_blank" rel="noopener">${ic('chat')}${t('o cotiza por WhatsApp', 'or get a quote on WhatsApp')}</a>
      <p class="tiny">${t('Reserva ahora, sin tarjeta · Espera gratis si tu vuelo se retrasa', 'Book now, no card · Free waiting if your flight is late')}</p>`;
    el.onclick = (e) => {
      const q = e.target.closest('[data-q]')?.dataset.q; if (!q || q === 'route' || q === 'date') return;
      if (q === 'minus') s.pax = Math.max(1, s.pax - 1); if (q === 'plus') s.pax = Math.min(20, s.pax + 1);
      if (q === 'one' || q === 'round') s.trip = q; quoteWidget(el);
    };
    const sel = $('[data-q="route"]', el); if (sel) sel.onchange = () => { s.route = sel.value; quoteWidget(el); };
    $('[data-q="date"]', el).onchange = (e) => { s.date = e.target.value; quoteWidget(el); };
  }

  /* ---------- Routes page: explorer ---------- */
  let exSel = route((location.hash || '').slice(1)).id, exTrip = 'one';
  function explorer() {
    const line = $('#line'), det = $('#detail'); if (!line) return;
    const order = ['holbox', 'chiquila', '#hub', 'cancun_zh', 'pdc', 'puerto_aventuras', 'tulum_centro', 'tulum_zh'];
    line.innerHTML = order.map((id) => {
      if (id === '#hub') return `<div class="stop hub"><span class="node"></span><span><b>${t('Aeropuerto Internacional de Cancún', 'Cancún International Airport')}</b><small>${t('Punto de encuentro · todas las terminales', 'Meeting point · all terminals')}</small></span>${ic('plane')}</div>`;
      const r = route(id);
      return `<button type="button" class="stop ${exSel === id ? 'on' : ''}" data-stop="${id}" aria-pressed="${exSel === id}"><span class="node"></span><span><b>${L(r.short)}</b><small>${r.dur}</small></span><span class="p">${amt(fromPrice(r))}</span></button>`;
    }).join('');
    const r = route(exSel);
    const rows = r.perPax
      ? [[t('2 pasajeros', '2 passengers'), price(r, 2, exTrip)], [t('4 pasajeros', '4 passengers'), price(r, 4, exTrip)], [t('Pasajero adicional', 'Each extra passenger'), r.perPax.extra * (exTrip === 'round' ? 2 : 1)]]
      : [[t('Sedán · 1 a 3 pasajeros', 'Sedan · 1 to 3 passengers'), price(r, 1, exTrip)], [t('Camioneta · 4 a 20 pasajeros', 'Van · 4 to 20 passengers'), price(r, 4, exTrip)]];
    det.innerHTML = `<div class="card"><img src="${A.root}assets/img/${r.img}" alt="${L(r.short)}"><div class="body">
      <div><div class="eyebrow">${r.dur} · ${t('privado', 'private')}</div><h3 class="big">${L(r.name)}</h3></div>
      <p class="muted">${L(r.desc)}</p>
      <div class="toggle"><button type="button" data-xt="one" class="${exTrip === 'one' ? 'on' : ''}">${t('Solo ida', 'One way')}</button><button type="button" data-xt="round" class="${exTrip === 'round' ? 'on' : ''}">${t('Ida y vuelta', 'Round trip')} · −${amt(RT_SAVING)}</button></div>
      <div>${rows.map(([a, b]) => `<div class="prow"><span>${a}</span><b>${money(b)}</b></div>`).join('')}</div>
      <div class="incl">${includes(r).map((i) => `<span class="chip">${ic('check')}${i}</span>`).join('')}</div>
      <a class="btn btn-sun btn-block" href="${bookUrl(r.id, 2, exTrip)}">${t('Reservar esta ruta', 'Book this route')} ${ic('arrow')}</a>
      <a class="link center" href="${routeUrl(r.id)}">${r.id === 'holbox' ? t('Ver el viaje paso a paso', 'See the journey step by step') : t('Ver detalles de esta ruta', 'See this route in detail')} ${ic('arrow')}</a></div></div>`;
    $$('[data-stop]', line).forEach((b) => (b.onclick = () => { exSel = b.dataset.stop; try { history.replaceState(null, '', '#' + exSel); } catch {} explorer(); }));
    $$('[data-xt]', det).forEach((b) => (b.onclick = () => { exTrip = b.dataset.xt; explorer(); }));
  }

  /* ---------- Holbox page: return planner ---------- */
  const plan = { time: '15:30', intl: true };
  function planner() {
    const el = $('#planner'); if (!el) return;
    const [h, m] = plan.time.split(':').map(Number), before = plan.intl ? 180 : 120, trip = 195; // taxi+ferry 45, drive 120, buffer 30
    const fmt = (mins) => { const x = ((mins % 1440) + 1440) % 1440; return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`; };
    const atAirport = h * 60 + m - before, leave = atAirport - trip;
    el.innerHTML = `<div><div class="eyebrow">${t('Planeador de regreso', 'Return planner')}</div>
        <h2>${t('¿A qué hora salir de Holbox para tu vuelo?', 'When should you leave Holbox for your flight?')}</h2>
        <p class="lead">${t('La pregunta que todos nos hacen. Dinos la hora de tu vuelo y te sugerimos la hora de salida del hotel.', 'The question everyone asks us. Tell us your flight time and we suggest when to leave your hotel.')}</p>
        <div class="row2 pl-form"><div class="field"><label class="label" for="pl-time">${t('Hora de tu vuelo', 'Flight departure')}</label><input type="time" class="input" id="pl-time" value="${plan.time}"></div>
        <div class="field"><span class="label">${t('Tipo de vuelo', 'Flight type')}</span><div class="toggle"><button type="button" data-pl="1" class="${plan.intl ? 'on' : ''}">${t('Internac.', 'Internat.')}</button><button type="button" data-pl="0" class="${plan.intl ? '' : 'on'}">${t('Nacional', 'Domestic')}</button></div></div></div></div>
      <div class="out" aria-live="polite"><span class="label">${t('Te recogemos en tu hotel a las', 'We pick you up at your hotel at')}</span><span class="big">${fmt(leave)}</span>
        <ul><li><span>${t('Taxi + ferry a Chiquilá', 'Taxi + ferry to Chiquilá')}</span><b>~45 min</b></li><li><span>${t('Carretera al aeropuerto', 'Drive to the airport')}</span><b>~2 h</b></li><li><span>${t('Margen de seguridad', 'Safety buffer')}</span><b>30 min</b></li><li><span>${t('Llegas al aeropuerto', 'You reach the airport')}</span><b>${fmt(atAirport)}</b></li></ul>
        <a class="btn btn-sun" href="${bookUrl('holbox', 2, 'round')}">${t('Reservar ida y vuelta', 'Book round trip')} ${ic('arrow')}</a>
        <small>${t('Sugerencia orientativa; confirmamos el horario exacto contigo por WhatsApp.', 'Indicative suggestion; we confirm the exact time with you on WhatsApp.')}</small></div>`;
    $('#pl-time').onchange = (e) => { if (e.target.value) { plan.time = e.target.value; planner(); } };
    $$('[data-pl]', el).forEach((b) => (b.onclick = () => { plan.intl = b.dataset.pl === '1'; planner(); }));
  }

  /* ---------- Booking ---------- */
  const sget = () => { try { return sessionStorage.getItem('aym-book') || ''; } catch { return ''; } };
  const qs = new URLSearchParams(location.search.length > 1 ? location.search : sget());
  document.addEventListener('click', (e) => { // carry the selection to the booking page without relying on query strings
    const a = e.target.closest('a[href*="?route="]'); if (!a) return;
    const [base, q] = a.getAttribute('href').split('?');
    try { sessionStorage.setItem('aym-book', q); e.preventDefault(); location.href = base; } catch {}
  });
  const B = { step: 1, route: route(qs.get('route')).id, pax: Math.min(20, Math.max(1, +qs.get('pax') || 2)), trip: qs.get('trip') === 'round' ? 'round' : 'one', ref: '' };
  const val = (id) => ($('#' + id)?.value || '').trim();
  function booking() {
    const root = $('#booking'); if (!root) return;
    const r = route(B.route), total = price(r, B.pax, B.trip), v = vehicleFor(B.pax);
    $('#b-routes').innerHTML = ROUTES.map((x) => `<button type="button" class="opt ${x.id === B.route ? 'on' : ''}" data-br="${x.id}" aria-pressed="${x.id === B.route}"><b>${L(x.name)}</b><small>${x.dur}${x.id === 'holbox' ? ' · ' + t('ferry y taxi incluidos', 'ferry & island taxi included') : ''}</small><span class="p"><small>${t('desde', 'from')}</small>${amt(fromPrice(x))}</span></button>`).join('');
    $('#b-pax').innerHTML = `<button type="button" data-bp="-1" ${B.pax <= 1 ? 'disabled' : ''} aria-label="-">−</button><output>${B.pax} · ${vehName(v)}</output><button type="button" data-bp="1" ${B.pax >= 20 ? 'disabled' : ''} aria-label="+">+</button>`;
    $('#b-trip').innerHTML = `<button type="button" data-bt="one" class="${B.trip === 'one' ? 'on' : ''}">${t('Solo ida', 'One way')}</button><button type="button" data-bt="round" class="${B.trip === 'round' ? 'on' : ''}">${t('Ida y vuelta', 'Round trip')} · ${t('ahorra', 'save')} ${amt(RT_SAVING)}</button>`;
    $('#b-return').style.display = B.trip === 'round' ? '' : 'none';
    $$('.step', root).forEach((s) => s.classList.toggle('on', +s.dataset.step === B.step));
    $$('.progress div').forEach((d, i) => { d.classList.toggle('on', i + 1 === B.step); d.classList.toggle('done', i + 1 < B.step); });
    $('#progress').style.display = B.step === 4 ? 'none' : '';
    const tbd = t('Por definir', 'To be set'), when = (d, h) => (d ? `${niceDate(d)}${h ? ' · ' + h : ''}` : tbd);
    $('#b-summary').innerHTML = `<h2 class="q-title">${t('Tu traslado', 'Your transfer')}</h2><dl>
      <div><dt>${t('Ruta', 'Route')}</dt><dd>${L(r.name)}</dd></div>
      <div><dt>${t('Viaje', 'Trip')}</dt><dd>${B.trip === 'one' ? t('Solo ida', 'One way') : t('Ida y vuelta', 'Round trip')}</dd></div>
      <div><dt>${t('Pasajeros', 'Passengers')}</dt><dd>${B.pax}</dd></div>
      <div><dt>${t('Vehículo', 'Vehicle')}</dt><dd>${vehName(v)}</dd></div>
      <div><dt>${t('Llegada', 'Arrival')}</dt><dd>${when(val('b-date'), val('b-time'))}</dd></div>
      ${B.trip === 'round' ? `<div><dt>${t('Regreso', 'Return')}</dt><dd>${when(val('b-rdate'), val('b-rtime'))}</dd></div>` : ''}
      ${val('b-flight') ? `<div><dt>${t('Vuelo', 'Flight')}</dt><dd>${val('b-flight').toUpperCase()}</dd></div>` : ''}</dl>
      <div class="total"><span>Total</span><b>${money(total)}</b></div>
      ${B.pax > 1 ? `<p class="pp">${money(total / B.pax)} ${t('por persona', 'per person')}</p>` : ''}
      <ul>${includes(r).map((i) => `<li>${ic('check')}${i}</li>`).join('')}<li>${ic('check')}${t('Espera sin costo si tu vuelo se retrasa', 'Free waiting if your flight is delayed')}</li><li>${ic('check')}${t('Sin tarjeta para reservar', 'No card needed to book')}</li></ul>`;
    if (B.step === 4) {
      const msg = t(`Hola, acabo de reservar (ref. ${B.ref}): ${L(r.name)}, ${B.pax} pasajeros, ${when(val('b-date'), val('b-time'))}. Total ${money(total)}.`, `Hi, I just booked (ref. ${B.ref}): ${L(r.name)}, ${B.pax} passengers, ${when(val('b-date'), val('b-time'))}. Total ${money(total)}.`);
      $('#b-ref').textContent = B.ref; $('#b-name-out').textContent = val('b-name').split(' ')[0]; $('#b-wa').href = waUrl(msg);
    }
  }
  function bookingInit() {
    const root = $('#booking'); if (!root) return;
    ['b-date', 'b-rdate'].forEach((id) => ($('#' + id).min = tomorrow));
    if (qs.get('date') >= tomorrow) $('#b-date').value = qs.get('date');
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.br) B.route = b.dataset.br;
      if (b.dataset.bp) B.pax = Math.min(20, Math.max(1, B.pax + +b.dataset.bp));
      if (b.dataset.bt) B.trip = b.dataset.bt;
      if (b.dataset.back) B.step--;
      if (b.dataset.next) {
        const need = B.step === 2 ? ['b-date', 'b-time', ...(B.trip === 'round' ? ['b-rdate', 'b-rtime'] : [])] : B.step === 3 ? ['b-name', 'b-email', 'b-phone'] : [];
        let ok = true;
        need.forEach((id) => { const bad = !val(id) || (id === 'b-email' && !/^\S+@\S+\.\S+$/.test(val(id))) || (id === 'b-phone' && val(id).replace(/\D/g, '').length < 8); const f = $('#' + id); f.classList.toggle('err', bad); f.setAttribute('aria-invalid', bad); if (bad) ok = false; });
        if (!ok) { $('.err', root)?.focus(); return; }
        if (B.step === 3) B.ref = 'AYM-' + Math.random().toString(36).slice(2, 7).toUpperCase();
        B.step++;
      }
      booking();
      if (b.dataset.next || b.dataset.back) window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    root.addEventListener('input', (e) => { e.target.classList?.remove('err'); booking(); });
    const ids = ['b-date', 'b-time', 'b-flight', 'b-rdate', 'b-rtime', 'b-name', 'b-email', 'b-phone', 'b-hotel', 'b-notes'], hot = window.claude?.hot;
    hot?.snapshot?.(() => ({ B: { ...B }, f: Object.fromEntries(ids.map((id) => [id, $('#' + id).value])) }));
    hot?.ready?.((d) => { if (!d?.B) return; Object.assign(B, d.B); ids.forEach((id) => { if (d.f?.[id] != null) $('#' + id).value = d.f[id]; }); booking(); });
  }

  /* ---------- Wire up ---------- */
  function render() { paintMoney(); $$('[data-quote]').forEach(quoteWidget); explorer(); planner(); booking(); }
  $$('[data-cur]').forEach((b) => (b.onclick = () => { cur = b.dataset.cur; store.set('aym-cur', cur); render(); }));
  const burger = $('#burger');
  if (burger) burger.onclick = () => burger.setAttribute('aria-expanded', $('#nav-links').classList.toggle('open'));
  bookingInit(); render();
  const header = $('.site-header'), mbar = $('#mbar');
  const onScroll = () => { header?.classList.toggle('scrolled', scrollY > 8); mbar?.classList.toggle('show', scrollY > 640); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.1 });
    $$('.reveal').forEach((e) => io.observe(e));
  } else $$('.reveal').forEach((e) => e.classList.add('in'));
})();
