// Static site builder: src/*.html (both languages inline) -> docs/ (Spanish) + dist/en/ (English)
// Usage: node build.mjs          -> prototype build (banner + noindex)
//        node build.mjs --prod   -> production build (indexable, no banner)
import fs from 'node:fs';
import path from 'node:path';

const SITE = 'https://arenaymarholbox.com';
const PROD = process.argv.includes('--prod');
const ROOT = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.join(ROOT, 'docs');
const win = {};
new Function('window', fs.readFileSync(path.join(ROOT, 'assets/js/data.js'), 'utf8'))(win);
const D = win.AYM_DATA;
const LANGS = ['es', 'en'];
const li = (lang) => (lang === 'es' ? 0 : 1);
const num = (n) => Math.round(n).toLocaleString('en-US');
const fromPrice = (r) => (r.perPax ? r.perPax.base : r.sedan);
const vanPrice = (r) => (r.perPax ? r.perPax.base + 2 * r.perPax.extra : r.van);
const mxn = (n, pre = '') => `<span data-mxn="${n}"${pre ? ` data-pre="${pre}"` : ''}>${pre}$${num(n)} MXN</span>`;
const ic = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${D.ICONS[n] || ''}</svg>`;
const B = (es, en) => `[[${es}||${en}]]`;

/* ---------- Pages ---------- */
const PAGES = [
  { key: 'home', src: 'index.html', slug: ['index.html', 'index.html'],
    title: ['Traslado privado Aeropuerto de Cancún a Holbox | Arena y Mar Holbox', 'Cancún Airport to Holbox Private Transfer | Arena y Mar Holbox'],
    desc: ['Traslado privado del aeropuerto de Cancún a Holbox con autopista, ferry y taxi incluidos. Precio fijo desde $3,450 MXN, monitoreo de vuelo y servicio 24 h. Reserva sin tarjeta.', 'Private transfer from Cancún Airport to Holbox with tolls, ferry and island taxi included. Fixed price from $3,450 MXN, flight tracking and 24 h service. Book with no card.'] },
  { key: 'holbox', src: 'holbox.html', slug: ['traslado-aeropuerto-cancun-holbox.html', 'cancun-airport-to-holbox-transfer.html'], route: 'holbox',
    title: ['Cómo llegar a Holbox desde el aeropuerto de Cancún: traslado paso a paso', 'How to Get from Cancún Airport to Holbox: Transfer Step by Step'],
    desc: ['Del aeropuerto de Cancún a la puerta de tu hotel en Holbox en unas 3 horas: carretera privada, ferry desde Chiquilá y taxi en la isla, todo incluido en un solo precio.', 'From Cancún Airport to your Holbox hotel door in about 3 hours: private ride, ferry from Chiquilá and island taxi, all included in one price.'],
    crumb: ['El viaje a Holbox', 'The Holbox journey'] },
  { key: 'routes', src: 'rutas.html', slug: ['rutas-y-precios.html', 'routes-and-prices.html'],
    title: ['Rutas y precios de traslados desde el aeropuerto de Cancún | Arena y Mar', 'Cancún Airport Transfer Routes & Prices | Arena y Mar Holbox'],
    desc: ['Tarifas fijas de traslados privados desde el aeropuerto de Cancún a Holbox, Chiquilá, Zona Hotelera, Playa del Carmen, Puerto Aventuras y Tulum. Sedán o camioneta.', 'Fixed fares for private transfers from Cancún Airport to Holbox, Chiquilá, the Hotel Zone, Playa del Carmen, Puerto Aventuras and Tulum. Sedan or van.'],
    crumb: ['Rutas y precios', 'Routes & prices'] },
  { key: 'book', src: 'reservar.html', slug: ['reservar.html', 'book.html'],
    title: ['Reservar traslado privado desde el aeropuerto de Cancún | Arena y Mar', 'Book Your Private Cancún Airport Transfer | Arena y Mar Holbox'],
    desc: ['Reserva tu traslado privado en 2 minutos, sin tarjeta. Precio fijo al instante y confirmación por WhatsApp.', 'Book your private transfer in 2 minutes, no card needed. Instant fixed price and WhatsApp confirmation.'],
    crumb: ['Reservar', 'Book'] },
  { key: 'help', src: 'ayuda.html', slug: ['ayuda.html', 'help.html'],
    title: ['Ayuda y preguntas frecuentes: traslados a Holbox | Arena y Mar', 'Help & FAQ: Holbox Transfers | Arena y Mar Holbox'],
    desc: ['Respuestas sobre el traslado a Holbox: qué incluye, vuelos retrasados, pagos, ferry y grupos. Atención por WhatsApp las 24 horas.', 'Answers about the Holbox transfer: what is included, delayed flights, payment, the ferry and groups. WhatsApp support 24 hours a day.'],
    crumb: ['Ayuda', 'Help'] },
  ...D.ROUTES.filter((r) => r.slug).map((r) => ({ key: 'r:' + r.id, route: r.id, gen: true, slug: r.slug.map((s) => s + '.html'),
    title: [`Traslado privado Aeropuerto de Cancún a ${r.dest[0]} | Arena y Mar`, `Cancún Airport to ${r.dest[1]} Private Transfer | Arena y Mar`],
    desc: [`Traslado privado del aeropuerto de Cancún a ${r.dest[0]} en ${r.dur}. Tarifa fija desde $${num(r.sedan)} MXN por vehículo, monitoreo de vuelo y servicio 24 h. Reserva sin tarjeta.`, `Private transfer from Cancún Airport to ${r.dest[1]} in ${r.dur}. Fixed fare from $${num(r.sedan)} MXN per vehicle, flight tracking and 24 h service. Book with no card.`],
    crumb: r.short })),
];
const page = (key) => PAGES.find((p) => p.key === key);
const routeKey = (id) => (id === 'holbox' ? 'holbox' : 'r:' + id);
const SRC_KEYS = { index: 'home', holbox: 'holbox', rutas: 'routes', reservar: 'book', ayuda: 'help' };
const absUrl = (p, lang) => SITE + (lang === 'es' ? '/' : '/en/') + (p.slug[li(lang)] === 'index.html' ? '' : p.slug[li(lang)]);

/* ---------- Generated fragments ---------- */
function routeCards() {
  const [h, ...rest] = D.ROUTES;
  return `<div class="routes"><a class="route feature" href="{{p:holbox}}"><img src="assets/img/muelle.jpg" alt="${B('Muelle y palapa sobre el mar turquesa de Holbox', 'Pier and palapa over the turquoise sea of Holbox')}" loading="lazy" width="888" height="500"><div class="body">
    <span class="chip sun">★ ${B('La ruta más pedida', 'Most requested route')}</span>
    <h3>${B(h.name[0], h.name[1])}</h3><p>${B(h.desc[0], h.desc[1])}</p>
    <div class="incl">${h.inc[0].map((x, i) => `<span class="chip">${ic('check')}${B(x, h.inc[1][i])}</span>`).join('')}</div>
    <div class="from"><small>${B('Desde · 2 pasajeros', 'From · 2 passengers')} · ${h.dur}</small><b>${mxn(fromPrice(h))}</b></div></div></a>` +
    rest.map((r) => `<a class="route" href="{{p:r:${r.id}}}"><div class="top"><span>${ic('clock')}${r.dur}</span><span>${ic('users')}1–20</span></div>
    <h3>${B(r.short[0], r.short[1])}</h3><p>${B(r.desc[0], r.desc[1])}</p><div class="from"><small>${B('Desde', 'From')}</small><b>${mxn(fromPrice(r))}</b></div></a>`).join('') + '</div>';
}
function priceTable() {
  return `<div class="table-wrap"><table><thead><tr><th>${B('Ruta', 'Route')}</th><th>${B('Duración', 'Duration')}</th><th>${B('Sedán · 1–3', 'Sedan · 1–3')}</th><th>${B('Camioneta · 4–20', 'Van · 4–20')}</th><th>${B('Ida y vuelta', 'Round trip')}</th></tr></thead><tbody>` +
    D.ROUTES.map((r) => `<tr><td><a href="{{p:${routeKey(r.id)}}}"><b>${B(r.name[0], r.name[1])}</b></a></td><td>${r.dur}</td>
      <td class="n">${mxn(fromPrice(r))}${r.perPax ? `<br><small>${B('2 pasajeros', '2 passengers')}</small>` : ''}</td>
      <td class="n">${mxn(vanPrice(r))}${r.perPax ? `<br><small>${B('4 pasajeros', '4 passengers')}</small>` : ''}</td>
      <td><span class="chip sun">${mxn(D.RT_SAVING, '−')}</span></td></tr>`).join('') + '</tbody></table></div>';
}
function routeMain(r) {
  const d = B(r.dest[0], r.dest[1]), others = D.ROUTES.filter((x) => x.id !== r.id);
  const isPort = r.id === 'chiquila';
  return `<main id="main">
<section class="page-hero"><div class="wrap split-hero">
  <div>
    <nav class="crumb" aria-label="Breadcrumb"><a href="{{p:home}}">${B('Inicio', 'Home')}</a> / <a href="{{p:routes}}">${B('Rutas y precios', 'Routes & prices')}</a> / ${B(r.short[0], r.short[1])}</nav>
    <div class="eyebrow">${r.dur} · ${B('traslado privado', 'private transfer')}</div>
    <h1>${B(`Traslado privado del aeropuerto de Cancún a <em>${r.dest[0]}</em>`, `Private transfer from Cancún Airport to <em>${r.dest[1]}</em>`)}</h1>
    <p class="lead">${B(r.desc[0], r.desc[1])} ${B(r.about[0], r.about[1])}</p>
    <div class="incl mt">
      <span class="chip">${ic('clock')}${r.dur}</span>
      <span class="chip">${ic('tag')}${B('Desde', 'From')}&nbsp;<b>${mxn(r.sedan)}</b></span>
      <span class="chip">${ic('users')}${B('1 a 20 pasajeros', '1 to 20 passengers')}</span>
    </div>
    <figure class="photo mt2"><img src="assets/img/${r.img}" alt="${B(`Traslado privado al ${isPort ? 'puerto de Chiquilá, ferry a Holbox' : r.dest[0]}`, `Private transfer to ${isPort ? 'Chiquilá port, Holbox ferry' : r.dest[1]}`)}" width="1600" height="1200"></figure>
  </div>
  <div class="quote sticky" data-quote data-route="${r.id}"></div>
</div></section>

<section class="section bg-white"><div class="wrap">
  <div class="head center"><div class="eyebrow">${B('Cómo funciona', 'How it works')}</div><h2>${B('Tres pasos y estás en camino', 'Three steps and you are on your way')}</h2></div>
  <div class="grid-3">
    <div class="card reveal"><div class="j-ico">${ic('cal')}</div><h3>${B('1. Reserva en línea', '1. Book online')}</h3><p class="muted">${B('Eliges fecha y número de pasajeros y ves tu precio fijo al instante. Sin tarjeta.', 'Pick your date and group size and see your fixed price instantly. No card.')}</p></div>
    <div class="card reveal"><div class="j-ico">${ic('sign')}</div><h3>${B('2. Te recibimos en llegadas', '2. We meet you at arrivals')}</h3><p class="muted">${B('Tu chofer te espera con tu nombre en un letrero. Seguimos tu vuelo y esperamos sin cargo si se retrasa.', 'Your driver waits with your name on a sign. We track your flight and wait at no charge if it is late.')}</p></div>
    <div class="card reveal"><div class="j-ico">${ic('car')}</div><h3>${B(`3. Directo a ${r.dest[0]}`, `3. Straight to ${r.dest[1]}`)}</h3><p class="muted">${B(`Vehículo privado con aire acondicionado, sin paradas ni otros pasajeros. Llegas en ${r.dur}.`, `A private air-conditioned vehicle, no stops and no other passengers. You arrive in ${r.dur}.`)}</p></div>
  </div>
</div></section>

<section class="section bg-lagoon"><div class="wrap">
  <div class="head"><div class="eyebrow">${B('Tarifas', 'Fares')}</div><h2>${B(`Precios del traslado a ${r.dest[0]}`, `Transfer prices to ${r.dest[1]}`)}</h2><p class="lead">${B('Precio por vehículo privado, no por persona. Al reservar ida y vuelta ahorras $200 MXN.', 'Price per private vehicle, not per person. Booking a round trip saves $200 MXN.')}</p></div>
  <div class="table-wrap"><table><thead><tr><th>${B('Vehículo', 'Vehicle')}</th><th>${B('Pasajeros', 'Passengers')}</th><th>${B('Solo ida', 'One way')}</th><th>${B('Ida y vuelta', 'Round trip')}</th></tr></thead><tbody>
    <tr><td><b>${B('Sedán privado', 'Private sedan')}</b></td><td>1–3</td><td class="n">${mxn(r.sedan)}</td><td class="n">${mxn(r.sedan * 2 - D.RT_SAVING)}</td></tr>
    <tr><td><b>${B('Camioneta privada', 'Private van')}</b></td><td>4–20</td><td class="n">${mxn(r.van)}</td><td class="n">${mxn(r.van * 2 - D.RT_SAVING)}</td></tr>
  </tbody></table></div>
  ${isPort ? `<div class="note wide">${ic('ship')}<span>${B('¿Vas a Holbox? El traslado completo incluye ferry y taxi en la isla hasta tu hotel.', 'Going to Holbox? The complete transfer includes the ferry and island taxi to your hotel.')} <a class="link" href="{{p:holbox}}">${B('Ver traslado completo a Holbox', 'See the complete Holbox transfer')} ${ic('arrow')}</a></span></div>` : ''}
</div></section>

<section class="section"><div class="wrap">
  <div class="head center"><div class="eyebrow">${B('Preguntas frecuentes', 'Frequently asked')}</div><h2>${B(`Sobre el traslado a ${r.dest[0]}`, `About the transfer to ${r.dest[1]}`)}</h2></div>
  <div class="faq">
    <details open><summary>${B(`¿Cuánto cuesta el traslado del aeropuerto de Cancún a ${r.dest[0]}?`, `How much is a transfer from Cancún Airport to ${r.dest[1]}?`)}</summary><p>${B(`Desde $${num(r.sedan)} MXN en sedán privado (1 a 3 pasajeros) y $${num(r.van)} MXN en camioneta privada (4 a 20 pasajeros). El precio es por vehículo.`, `From $${num(r.sedan)} MXN in a private sedan (1 to 3 passengers) and $${num(r.van)} MXN in a private van (4 to 20 passengers). The price is per vehicle.`)}</p></details>
    <details><summary>${B(`¿Cuánto dura el trayecto a ${r.dest[0]}?`, `How long is the ride to ${r.dest[1]}?`)}</summary><p>${B(`Aproximadamente ${r.dur.replace('~', '')} desde el aeropuerto, según el tráfico.`, `About ${r.dur.replace('~', '')} from the airport, depending on traffic.`)}</p></details>
    <details><summary>${B('¿Qué pasa si mi vuelo se retrasa?', 'What if my flight is delayed?')}</summary><p>${B('Monitoreamos tu vuelo y ajustamos la recogida. Si llega tarde, esperamos sin cargo extra.', 'We track your flight and adjust the pickup. If it lands late, we wait at no extra charge.')}</p></details>
    <details><summary>${B('¿Cómo y cuándo pago?', 'How and when do I pay?')}</summary><p>${B('Reservas en línea sin tarjeta. Después te contactamos por WhatsApp para confirmar y coordinar el pago.', 'You book online with no card. We then contact you on WhatsApp to confirm and arrange payment.')}</p></details>
  </div>
</div></section>

<section class="section bg-white"><div class="wrap">
  <div class="head"><div class="eyebrow">${B('Más rutas', 'More routes')}</div><h2>${B('Otros traslados desde el aeropuerto de Cancún', 'Other transfers from Cancún Airport')}</h2></div>
  <div class="routes compact">${others.map((x) => `<a class="route" href="{{p:${routeKey(x.id)}}}"><div class="top"><span>${ic('clock')}${x.dur}</span></div><h3>${B(x.short[0], x.short[1])}</h3><div class="from"><small>${B('Desde', 'From')}</small><b>${mxn(fromPrice(x))}</b></div></a>`).join('')}</div>
</div></section>

<section class="section tight"><div class="wrap"><div class="cta reveal">
  <img src="assets/img/hamacas.webp" alt="" loading="lazy" width="1480" height="828">
  <h2>${B(`¿Listo para llegar a ${r.dest[0]}?`, `Ready to get to ${r.dest[1]}?`)}</h2>
  <p>${B('Reserva en dos minutos, sin tarjeta. Te confirmamos por WhatsApp.', 'Book in two minutes, no card. We confirm on WhatsApp.')}</p>
  <a class="btn btn-sun btn-lg" href="reservar.html?route=${r.id}">${B('Reservar este traslado', 'Book this transfer')} ${ic('arrow')}</a>
</div></div></section>
</main>`;
}

/* ---------- Chrome ---------- */
const NAV = [['home', 'Inicio', 'Home'], ['holbox', 'El viaje a Holbox', 'The Holbox journey'], ['routes', 'Rutas y precios', 'Routes & prices'], ['help', 'Ayuda', 'Help']];
const waHref = (lang) => `https://wa.me/${D.WA}?text=${encodeURIComponent(lang === 'es' ? 'Hola, quisiera cotizar un traslado' : 'Hi, I would like a quote for a transfer')}`;
const brand = `<a class="brand" href="{{p:home}}"><img src="assets/img/logo.png" alt="Arena y Mar Holbox" width="48" height="48"><span><b>Arena y Mar</b><small>Holbox · Transfers</small></span></a>`;
const curSeg = (cls) => `<div class="seg ${cls}" role="group" aria-label="${B('Moneda', 'Currency')}"><button type="button" data-cur="MXN" class="on">MXN</button><button type="button" data-cur="USD">USD</button></div>`;
function header(p, lang, altHref) {
  const active = p.route && p.key !== 'holbox' ? 'routes' : p.key;
  return `<a class="skip" href="#main">${B('Saltar al contenido', 'Skip to content')}</a>
<header class="site-header" id="site-header">${PROD ? '' : `<div class="proto-bar">${B('Prototipo de concepto · propuesta de rediseño para Arena y Mar Holbox · no es el sitio oficial y no envía reservas', 'Concept prototype · redesign proposal for Arena y Mar Holbox · not the official site, bookings are not sent')}</div>`}
<div class="wrap nav">${brand}
  <nav class="nav-links" id="nav-links" aria-label="${B('Principal', 'Main')}">${NAV.map(([k, es, en]) => `<a href="{{p:${k}}}"${active === k ? ' class="on" aria-current="page"' : ''}>${B(es, en)}</a>`).join('')}${curSeg('m-only')}</nav>
  <div class="nav-tools">
    <div class="seg" role="group" aria-label="${B('Idioma', 'Language')}">${lang === 'es' ? `<a class="on" aria-current="true">ES</a><a href="${altHref}" hreflang="en" lang="en">EN</a>` : `<a href="${altHref}" hreflang="es" lang="es">ES</a><a class="on" aria-current="true">EN</a>`}</div>
    ${curSeg('d-only')}
    <a class="btn btn-sun btn-sm" href="{{p:book}}">${B('Reservar', 'Book now')}</a>
    <button type="button" class="burger" aria-label="${B('Menú', 'Menu')}" aria-expanded="false" id="burger">${ic('menu')}</button>
  </div>
</div></header>`;
}
function footer(p, lang) {
  return `<footer class="site-footer"><div class="wrap"><div class="foot">
  <div>${brand}<p class="blurb">${B('Traslados privados desde el aeropuerto de Cancún a Holbox, Chiquilá y la Riviera Maya. 24 horas, todos los días.', 'Private transfers from Cancún Airport to Holbox, Chiquilá and the Riviera Maya. 24 hours, every day.')}</p></div>
  <div><h2 class="fh">${B('Traslados desde el aeropuerto', 'Transfers from the airport')}</h2>${D.ROUTES.map((r) => `<a href="{{p:${routeKey(r.id)}}}">${B('Cancún → ' + r.dest[0], 'Cancún → ' + r.dest[1])}</a>`).join('')}</div>
  <div><h2 class="fh">${B('Explora', 'Explore')}</h2>${NAV.map(([k, es, en]) => `<a href="{{p:${k}}}">${B(es, en)}</a>`).join('')}<a href="{{p:book}}">${B('Reservar', 'Book now')}</a></div>
  <div><h2 class="fh">${B('Contacto', 'Contact')}</h2><a href="${waHref(lang)}" target="_blank" rel="noopener">WhatsApp +52 984 745 3072</a><a href="mailto:${D.MAIL}">${D.MAIL}</a><span>${B('Servicio 24 h · 365 días', 'Service 24 h · 365 days')}</span><span>Quintana Roo, México</span></div>
</div><div class="legal"><span>© 2026 Arena y Mar Holbox</span>${PROD ? '' : `<span class="proto">${B('Prototipo de concepto · no procesa reservas reales', 'Concept prototype · does not process real bookings')}</span>`}</div></div></footer>
<a class="wa-float" href="${waHref(lang)}" target="_blank" rel="noopener" aria-label="WhatsApp">${ic('chat')}</a>
${p.key === 'book' ? '' : `<div class="mbar" id="mbar"><div><small>${B('Aeropuerto → Holbox desde', 'Airport → Holbox from')}</small><b>${mxn(fromPrice(D.ROUTES[0]))}</b></div><a class="btn btn-sun btn-sm" href="{{p:book}}">${B('Reservar', 'Book now')}</a></div>`}`;
}

/* ---------- Localise + resolve ---------- */
function localize(html, lang) {
  const other = lang === 'es' ? 'en' : 'es';
  html = html.replace(/\[\[([\s\S]*?)\|\|([\s\S]*?)\]\]/g, (_, a, b) => (lang === 'es' ? a : b));
  html = html.replace(new RegExp(`<(\\w+)\\b[^>]*\\bclass="(?:[^"]*\\s)?${other}(?:\\s[^"]*)?"[^>]*>[\\s\\S]*?</\\1>`, 'g'), '');
  html = html.replace(/\sclass="([^"]*)"/g, (m, c) => { const k = c.split(/\s+/).filter((x) => x && x !== 'es' && x !== 'en').join(' '); return k ? ` class="${k}"` : ''; });
  return html;
}
function resolve(html, lang) {
  const root = lang === 'es' ? '' : '../';
  const link = (key) => { const p = page(key); if (!p) throw new Error('Unknown page ' + key); return p.slug[li(lang)]; };
  html = html.replace(/<i data-ic="(\w+)"><\/i>/g, (_, n) => ic(n));
  html = html.replace(/<(strong|b) data-from="(\w+)"[^>]*><\/\1>/g, (_, tag, id) => `<${tag}>${mxn(fromPrice(D.ROUTES.find((r) => r.id === id)))}</${tag}>`);
  html = html.replace(/\{\{p:([\w:]+)\}\}/g, (_, k) => link(k));
  html = html.replace(/href="(index|holbox|rutas|reservar|ayuda)\.html([?#][^"]*)?"/g, (_, n, rest = '') => `href="${link(SRC_KEYS[n])}${rest}"`);
  html = html.replace(/(src|href)="assets\//g, `$1="${root}assets/`);
  return html;
}

/* ---------- Head / SEO ---------- */
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;
function jsonLd(p, lang, body) {
  const i = li(lang), out = [], biz = SITE + '/#business';
  if (p.key === 'home') out.push({ '@context': 'https://schema.org', '@type': ['LocalBusiness', 'TaxiService'], '@id': biz, name: 'Arena y Mar Holbox', url: absUrl(p, lang), image: SITE + '/assets/img/jetty.jpg', logo: SITE + '/assets/img/logo.png',
    description: p.desc[i], telephone: '+52-984-745-3072', email: D.MAIL, priceRange: '$$', currenciesAccepted: 'MXN', availableLanguage: ['es', 'en'],
    address: { '@type': 'PostalAddress', addressRegion: 'Quintana Roo', addressCountry: 'MX' },
    areaServed: ['Cancún', 'Holbox', 'Chiquilá', 'Playa del Carmen', 'Puerto Aventuras', 'Tulum'].map((n) => ({ '@type': 'Place', name: n })),
    openingHoursSpecification: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '00:00', closes: '23:59' },
    contactPoint: { '@type': 'ContactPoint', telephone: '+52-984-745-3072', contactType: 'reservations', availableLanguage: ['Spanish', 'English'] } });
  if (p.key !== 'home') {
    const items = [[lang === 'es' ? 'Inicio' : 'Home', absUrl(page('home'), lang)]];
    if (p.gen) items.push([lang === 'es' ? 'Rutas y precios' : 'Routes & prices', absUrl(page('routes'), lang)]);
    items.push([p.crumb[i], absUrl(p, lang)]);
    out.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, item], n) => ({ '@type': 'ListItem', position: n + 1, name, item })) });
  }
  if (p.route) { const r = D.ROUTES.find((x) => x.id === p.route);
    out.push({ '@context': 'https://schema.org', '@type': 'Service', serviceType: lang === 'es' ? 'Traslado privado desde aeropuerto' : 'Private airport transfer', name: r.name[i], description: p.desc[i], provider: { '@id': biz, '@type': 'LocalBusiness', name: 'Arena y Mar Holbox' },
      areaServed: { '@type': 'Place', name: r.dest[i] }, offers: { '@type': 'Offer', price: fromPrice(r), priceCurrency: 'MXN', availability: 'https://schema.org/InStock', url: absUrl(p, lang) } }); }
  const faqs = [...body.matchAll(/<details[^>]*><summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)].map((m) => ({ '@type': 'Question', name: strip(m[1]), acceptedAnswer: { '@type': 'Answer', text: strip(m[2]) } }));
  if (faqs.length) out.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs });
  return out.map(ld).join('\n');
}
function head(p, lang, body) {
  const i = li(lang), root = lang === 'es' ? '' : '../', url = absUrl(p, lang);
  const pagesMap = { home: page('home').slug[i], holbox: page('holbox').slug[i], routes: page('routes').slug[i], book: page('book').slug[i], help: page('help').slug[i], r: Object.fromEntries(D.ROUTES.map((r) => [r.id, page(routeKey(r.id)).slug[i]])) };
  return `<!DOCTYPE html>
<html lang="${lang === 'es' ? 'es-MX' : 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.title[i])}</title>
${PROD ? '' : `<meta name="claude:search" content="Concept prototype of a redesigned bilingual website for a private airport transfer service from Cancún Airport to Holbox island and the Riviera Maya. Visitors get an instant fixed-price quote, see the door-to-door journey step by step, compare routes and walk through a demo booking flow. Warm sand, teal and sunset-gold travel design; a pitch mockup, not a live booking site.">\n<meta name="robots" content="noindex,nofollow">`}
<meta name="description" content="${esc(p.desc[i])}">
<link rel="canonical" href="${url}">
${LANGS.map((l) => `<link rel="alternate" hreflang="${l === 'es' ? 'es-MX' : 'en'}" href="${absUrl(p, l)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${absUrl(p, 'es')}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Arena y Mar Holbox">
<meta property="og:locale" content="${lang === 'es' ? 'es_MX' : 'en_US'}">
<meta property="og:locale:alternate" content="${lang === 'es' ? 'en_US' : 'es_MX'}">
<meta property="og:title" content="${esc(p.title[i])}">
<meta property="og:description" content="${esc(p.desc[i])}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/assets/img/jetty.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0c2a38">
<link rel="icon" href="${root}assets/img/logo.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,600;1,9..144,500&family=Manrope:wght@500;600;700;800&display=swap" rel="stylesheet">
${p.key === 'home' ? `<link rel="preload" as="image" href="${root}assets/img/hamacas.webp" fetchpriority="high">\n` : ''}<link rel="stylesheet" href="${root}assets/css/styles.css">
${jsonLd(p, lang, body)}
<script>window.AYM=${JSON.stringify({ lang, pages: pagesMap, root })}</script>
</head>`;
}

/* ---------- Build ---------- */
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'en'), { recursive: true });
fs.cpSync(path.join(ROOT, 'assets'), path.join(OUT, 'assets'), { recursive: true });
let count = 0;
for (const p of PAGES) {
  let main;
  if (p.gen) main = routeMain(D.ROUTES.find((r) => r.id === p.route));
  else { const src = fs.readFileSync(path.join(ROOT, 'src', p.src), 'utf8'); main = src.match(/<main[\s\S]*<\/main>/)[0].replace('<!--ROUTES-->', routeCards()).replace('<!--PRICE_TABLE-->', priceTable()); if (!/<main[^>]*id="main"/.test(main)) main = main.replace('<main', '<main id="main"'); }
  for (const lang of LANGS) {
    const i = li(lang), root = lang === 'es' ? '' : '../';
    const alt = (lang === 'es' ? 'en/' : '../') + p.slug[1 - i];
    const body = resolve(localize(header(p, lang, alt) + '\n' + main + '\n' + footer(p, lang), lang), lang);
    const html = `${head(p, lang, body)}\n<body data-page="${p.key}">\n${body}\n<script src="${root}assets/js/data.js"></script>\n<script src="${root}assets/js/app.js"></script>\n</body>\n</html>\n`;
    if (/\[\[|\{\{|class="(es|en)"/.test(html)) throw new Error(`Unresolved token in ${p.key}/${lang}`);
    fs.writeFileSync(path.join(OUT, lang === 'es' ? '' : 'en', p.slug[i]), html); count++;
  }
}
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
  PAGES.flatMap((p) => LANGS.map((l) => `<url><loc>${absUrl(p, l)}</loc><lastmod>${today}</lastmod>${LANGS.map((x) => `<xhtml:link rel="alternate" hreflang="${x === 'es' ? 'es-MX' : 'en'}" href="${absUrl(p, x)}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${absUrl(p, 'es')}"/></url>`)).join('\n') + '\n</urlset>\n');
fs.writeFileSync(path.join(OUT, 'robots.txt'), PROD ? `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n');
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
console.log(`Built ${count} pages (${PROD ? 'production' : 'prototype'}) -> docs/`);
