# Sistema de diseño — LuxeDine POS

Guía de las decisiones de interfaz. Los valores viven en [`tailwind.config.js`](../tailwind.config.js) y [`src/index.css`](../src/index.css); este documento explica el porqué.

## Principios

1. **El pedido y el total, siempre a la vista.** Es lo que el camarero mira en cada interacción. En escritorio el total y "Guardar pedido" están fijos al pie de la columna; en móvil, en la barra inferior.
2. **Un toque, una acción.** Toda la tarjeta del plato añade; con una unidad, "−" pasa a ser "eliminar"; los ajustes opcionales (descuento, notas) están plegados.
3. **Reconocer antes que leer.** Cada categoría tiene color e icono propios; las tarjetas muestran cuántas unidades hay ya en el pedido; las mesas con pedido abierto se marcan en el selector.
4. **Accesible por defecto.** Contraste AA, foco visible, objetivos táctiles de 40 px o más, todo usable con teclado y lector de pantalla, y respeto a "reducir movimiento".

## Color

Tokens semánticos: los componentes nombran una función ("texto secundario"), no un valor.

| Token | Valor | Uso |
| --- | --- | --- |
| `canvas` | `#0B1220` | Fondo de la página |
| `surface-sunken` | `#0E1626` | Campos de formulario, ticket |
| `surface` | `#111A2E` | Columna del pedido, barra móvil |
| `surface-raised` | `#172238` | Tarjetas, chips |
| `surface-overlay` | `#1C2840` | Diálogos, desplegables, avisos |
| `surface-hover` | `#22304B` | Estado hover |
| `line` / `line-strong` | slate al 12 % / 24 % | Separadores y bordes |
| `ink` | `#F1F5F9` | Texto principal |
| `ink-muted` | `#A3B1C6` | Texto secundario |
| `ink-subtle` | `#8D9BB1` | Ayudas, contadores, placeholders |
| `brand` | `#34D399` | Acción principal, selección, importes destacados |
| `brand-ink` | `#04291B` | Texto sobre `brand` |
| `danger` | `#F87171` | Eliminar |

**Contraste comprobado (WCAG 2.2):** todo el texto cumple AA (≥ 4,5:1) sobre cualquier superficie, incluido `ink-subtle` sobre `surface-hover` (4,7:1). `brand-ink` sobre `brand`: 8,2:1.

**Color de marca con moderación:** solo una acción principal por vista (Guardar pedido / Confirmar / Hecho). El resto de botones son secundarios o fantasma.

**Acentos de categoría:** naranja (pizzas), rosa (carnes), fucsia (postres), azul (bebidas) y ámbar (cafés), siempre al 10 % de opacidad de fondo con el tono 300 para el icono. Están en `src/components/menu/categoryTheme.ts`.

## Tipografía

Plus Jakarta Sans con la escala estándar de Tailwind. Las cifras usan `tabular-nums` para que los importes se alineen en columnas.

| Uso | Clase |
| --- | --- |
| Título de página | `text-2xl font-extrabold tracking-tight` |
| Título de panel o diálogo | `text-lg font-bold tracking-tight` |
| Total | `text-3xl font-extrabold tabular-nums` |
| Texto de interfaz | `text-sm font-semibold` |
| Ayudas | `text-xs text-ink-subtle` |
| Etiqueta de sección | `.eyebrow` (11 px, mayúsculas, espaciada) |

Textos en español con mayúscula solo inicial ("Guardar pedido", no "Guardar Pedido") y un único término para cada concepto: **pedido** (no "orden").

## Espaciado, forma y elevación

- Retícula de 4 px. Márgenes de página: 16 px en móvil, 24 px en escritorio.
- Radios: 8 px (`rounded-lg`) en controles pequeños, 12 px (`rounded-xl`) en botones y campos, 16 px (`rounded-2xl`) en tarjetas, 24 px (`rounded-t-3xl`) en las hojas inferiores, y forma de píldora en chips y contadores.
- Elevación por color de superficie más que por sombra. Las sombras se reservan para lo que flota: `shadow-overlay` (diálogos, desplegables, avisos) y `shadow-bar` (barra móvil).

## Componentes

| Componente | Notas |
| --- | --- |
| `Button` | `primary`, `secondary`, `ghost` y `danger`; alturas de 36, 44 y 52 px; se encoge al pulsar (`active:scale`) |
| `IconButton` | Nombre accesible obligatorio (`label`); 32 px en listas densas y 40 px por defecto |
| `Modal` | Hoja inferior en móvil y centrado desde 640 px; pie fijo opcional (`footer`); con varios diálogos apilados, solo el superior responde a Esc y Tab |
| `Disclosure` | Sección plegable con resumen del valor; el contenido sigue montado (conserva lo escrito) y se oculta con `hidden` |
| `Toast` | Aviso en forma de píldora con `role="status"`; la animación se repite en cada aviso |
| `.field` | Campo de formulario base (CSS): borde y anillo `brand` al enfocar |

## Patrones

- **Menú:** sin filtros, agrupado por categorías con encabezado; con búsqueda o filtro, lista plana con el número de resultados. La barra de búsqueda y los filtros se quedan fijos al hacer scroll. Atajo `/` para buscar.
- **Pedido:** cada línea muestra el nombre completo, el precio por unidad y el importe de la línea, con un control −/+ en forma de píldora. La propina es un control segmentado que muestra el importe de cada opción.
- **Estados vacíos:** dicen qué hacer a continuación ("Toca un plato del menú para añadirlo al pedido de Mesa 4"), no solo que no hay nada.
- **Móvil:** barra inferior con artículos, mesa y total; abre el pedido en una hoja modal con el total fijo al pie. Añadir un plato no abre la hoja: muestra un aviso y anima el contador.

## Movimiento

Animaciones cortas (150–260 ms) que solo acompañan un cambio de estado: aparición de diálogos y desplegables, entrada de la hoja inferior y un "rebote" del contador al añadir. Con `prefers-reduced-motion` se desactivan todas.

## Accesibilidad

- Enlace "Saltar al menú" como primer elemento enfocable.
- `:focus-visible` global: contorno `brand` de 2 px separado 2 px.
- Iconos con `aria-hidden`: el significado lo da el texto o el `aria-label`. Cuando hay texto visible, el nombre accesible lo contiene (WCAG 2.5.3).
- Totales y contadores en regiones `aria-live`.
- Diálogos con trampa de foco, Esc y foco devuelto al cerrar; el selector de mesas se maneja con flechas, Inicio, Fin y Esc.
