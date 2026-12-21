# Arena y Mar Holbox — prototipo de sitio web / website prototype

Sitio bilingüe (español e inglés) para traslados privados desde el aeropuerto de Cancún.
Bilingual (Spanish and English) site for private transfers from Cancún Airport.

**Ver en línea / View online:** https://santoruidos.github.io/holbox-transfers-prototype/

## Para ver el sitio en tu computadora / To view the site on your computer

Abre la carpeta `docs` y haz doble clic en `index.html` (español) o en `en/index.html` (inglés).
Open the `docs` folder and double-click `index.html` (Spanish) or `en/index.html` (English).

## Qué hay en cada carpeta / What is in each folder

- `docs/` — el sitio ya listo para subir a cualquier hosting (22 páginas). / the finished site, ready to upload to any host (22 pages).
- `src/` — el contenido de las páginas, con ambos idiomas. / page content, both languages.
- `assets/` — estilos, scripts, fotos; los precios y rutas están en `assets/js/data.js`. / styles, scripts, photos; prices and routes live in `assets/js/data.js`.
- `build.mjs` — genera `docs/` a partir de lo anterior. / generates `docs/` from the above.

## Para publicarlo en el dominio real / To publish on the real domain

Requiere Node.js 18 o superior. / Requires Node.js 18 or later.

    node build.mjs --prod

Esto quita la barra de "prototipo", permite que Google lo indexe y genera el sitemap.
Después se sube el contenido de `docs/` al hosting.

This removes the "prototype" bar, allows search engines to index it and generates the sitemap.
Then upload the contents of `docs/` to the host.

## Pendiente antes de publicar / To do before going live

- Conectar el formulario de reserva a un sistema real (hoy es una demostración y no envía nada). / Connect the booking form to a real system (today it is a demo and sends nothing).
- Confirmar el tipo de cambio en dólares, los horarios de ejemplo y los consejos de viaje. / Confirm the dollar rate, the sample times and the travel tips.
