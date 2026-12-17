# Laboratorio 4 — Biblioteca universitaria interactiva · Paquete base

Desarrollo de Software V · Módulo IV: Interfaces interactivas con JavaScript
Prof. José Peralta B. · Universidad Tecnológica de Panamá, Centro Regional de Veraguas

## Cómo usar este paquete

1. Creen el repositorio nuevo del equipo `2026ii-dsv-lab04-4gs12N-eqEE` y suban en `docs/` el sitio de su Laboratorio 3.
2. Copien encima el contenido de este paquete. **Solo agrega archivos**: no reemplaza páginas ni hojas del Laboratorio 3.
3. Hagan los cambios de HTML de abajo.
4. Trabajen siempre con **Live Server**: `fetch` no funciona con doble clic (`file://`).

| Archivo | Qué es | Quién |
| --- | --- | --- |
| `menu.html` | El menú del sitio, escrito una sola vez | A |
| `data/catalogo.json`, `data/cuenta.json` | Los datos que antes estaban escritos en las tablas | — |
| `assets/css/lab04.css` | Estados de carga, avisos y botón Renovar | — |
| `assets/js/menu.js` | Carga el menú en las tres páginas | A |
| `assets/js/catalogo.js` | Tabla «Colección General» | B |
| `assets/js/prestamos.js` | Tabla «Mis préstamos» y renovación | C |

## Cambios de HTML

**Las tres páginas**
- Antes de `</head>`: `<link rel="stylesheet" href="assets/css/lab04.css">` y `<script src="assets/js/menu.js" defer></script>`.
- El `<nav>` recibe `id="menu"` y su lista queda con **un solo** enlace, a `index.html`: es el menú de respaldo.

**catalogo.html**
- Además: `<script src="assets/js/catalogo.js" defer></script>` y `<script src="assets/js/prestamos.js" defer></script>`.
- Bajo cada `<h2>` de las tablas, un `<p class="estado" role="status">` con `id="estado-catalogo"` y `id="estado-prestamos"`.
- Los dos `<tbody>` quedan **vacíos**, con `id="cuerpo-catalogo"` e `id="cuerpo-prestamos"`. Se borran las filas escritas a mano (y con ellas las clases `agotado` y `limite`).
- En la tabla de préstamos: una columna más en el `<thead>`, `<th scope="col">Renovar</th>`; en el `<tfoot>`, `colspan="5"` y la celda del total con `id="total-prestamos"`.
- Después de la nota de préstamos: `<p id="aviso-renovacion" class="aviso" aria-live="polite"></p>`.

La CSP **no cambia**: `fetch` pide archivos del propio sitio y eso ya lo permite `default-src 'self'`.
