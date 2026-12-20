# Calculadora de Propinas — LuxeDine POS

[![CI](https://github.com/AlexMunozDevWeb/calculadora-propinas-tailwind-react/actions/workflows/ci.yml/badge.svg)](https://github.com/AlexMunozDevWeb/calculadora-propinas-tailwind-react/actions/workflows/ci.yml)

Aplicación web tipo TPV (punto de venta) para tomar pedidos por mesa y calcular propina, descuento e IVA en un restaurante. Hecha con React, TypeScript y Tailwind CSS; diseño visual generado con Google Stitch.

Demo: https://calculadora-propinas-tailwind-react.netlify.app/

<img width="1000" height="594" alt="Captura de LuxeDine POS" src="https://github.com/user-attachments/assets/a081115b-2c01-4545-89d1-f3524d79ea45" />

## Características

**Pedidos**

- Menú de 20 platos en 5 categorías, con búsqueda en tiempo real (ignora acentos) y filtro por categoría
- Un pedido independiente por mesa (6 interiores + 2 terraza); el selector marca cuántos artículos lleva cada mesa
- Controles de cantidad (+/−) y notas del pedido
- Guardar pedido con confirmación: se muestra el ticket, la mesa se vacía y el ticket pasa al historial (últimos 50)
- Todo se guarda en el navegador (`localStorage`): al recargar se conservan los pedidos abiertos, la mesa y el historial

**Cálculos**

- Propina: sin propina, 10, 15 o 20 %, o un porcentaje libre
- Descuento en porcentaje o importe fijo, nunca mayor que el subtotal; la propina se calcula después del descuento
- IVA incluido (10 %) como dato informativo; los precios del menú ya lo incluyen
- Dividir la cuenta entre 2 y 20 personas, cuadrando los céntimos
- Importes en euros con formato español; los campos numéricos aceptan coma decimal

**Interfaz** (detalles en [docs/DISENO.md](docs/DISENO.md))

- Menú agrupado por categorías con color e icono propios; cada tarjeta muestra cuántas unidades hay ya en el pedido
- Búsqueda y filtros fijos al hacer scroll, con atajo `/` para buscar
- Escritorio: pedido en una columna lateral con el total y "Guardar pedido" siempre visibles
- Móvil: barra inferior con artículos y total que abre el pedido en una hoja; al añadir un plato aparece un aviso
- Propina en un control segmentado que muestra cuánto supone cada porcentaje; descuento y notas plegables
- Selector de mesas en cuadrícula con el estado de cada mesa (libre o con pedido)
- Diálogos como hojas inferiores en móvil
- Accesible: contraste AA comprobado, foco visible, objetivos táctiles amplios, teclado y lector de pantalla, "reducir movimiento"
- Modo oscuro con tokens de color semánticos, Plus Jakarta Sans e iconos Material Symbols

## Tecnologías

| Tecnología       | Versión | Uso                                     |
| ---------------- | ------- | --------------------------------------- |
| React            | 18.3    | Interfaz (`useReducer` + Context)       |
| TypeScript       | 5.9     | Tipado                                  |
| Vite             | 8       | Servidor de desarrollo y build (SWC)    |
| Tailwind CSS     | 3.4     | Estilos                                 |
| Vitest           | 5       | Tests (jsdom + Testing Library)         |
| ESLint           | 10      | Lint (flat config, typescript-eslint)   |
| Prettier         | 3       | Formato de código                       |
| GitHub Actions   | —       | CI: formato, lint, tests y build        |
| Material Symbols | —       | Iconos (solo los que usa la app, ~8 KB) |

## Requisitos

- **Node.js** 22.12 o superior (lo exigen Vite 8 y Vitest 5)
- **npm** 10 o superior

## Instalación y uso

```bash
git clone https://github.com/AlexMunozDevWeb/calculadora-propinas-tailwind-react.git
cd calculadora-propinas-tailwind-react
npm install
npm run dev
```

La app queda disponible en `http://localhost:5173`.

## Scripts

| Comando                | Qué hace                                       |
| ---------------------- | ---------------------------------------------- |
| `npm run dev`          | Servidor de desarrollo                         |
| `npm run build`        | Comprueba tipos y genera la build en `dist/`   |
| `npm run preview`      | Sirve la build de producción                   |
| `npm test`             | Ejecuta los tests una vez                      |
| `npm run test:watch`   | Tests en modo watch                            |
| `npm run lint`         | ESLint (falla con cualquier aviso)             |
| `npm run typecheck`    | Solo comprobación de tipos                     |
| `npm run format`       | Formatea el código con Prettier                |
| `npm run format:check` | Comprueba el formato sin cambiar nada (lo usa la CI) |

## Configuración

Los valores de negocio están en [`src/config.ts`](src/config.ts): idioma (`es-ES`), moneda (EUR), tipo de IVA, mesa inicial, tamaño del historial y clave de `localStorage`.

Si cambias la forma de los datos guardados, sube la versión de `STORAGE_KEY` (`luxedine-pos:v1` → `v2`) para que no se lean datos antiguos incompatibles.

### Iconos

`index.html` solo descarga los iconos de Material Symbols que usa la app (parámetro `icon_names`, en orden alfabético). Si usas un icono nuevo, añádelo a esa lista; el test `src/icons.test.ts` falla si falta alguno.

## Estructura del proyecto

```
calculadora-propinas-tailwind-react/
├── .github/workflows/ci.yml       # CI: formato, lint, tests y build
├── index.html                     # HTML de entrada y fuentes
├── public/favicon.svg
├── eslint.config.js               # ESLint (flat config)
├── .prettierrc.json               # Prettier
├── tailwind.config.js             # Tokens del sistema de diseño (docs/DISENO.md)
├── vite.config.ts                 # Vite + configuración de Vitest
├── docs/                          # Sistema de diseño, documentación técnica y Stitch
├── opencode.json, .env.template   # Diseño con Stitch (opcional, ver abajo)
└── src/
    ├── main.tsx                   # Punto de entrada (envuelve App en OrderProvider)
    ├── App.tsx                    # Layout: menú + pedido (columna o panel inferior)
    ├── config.ts                  # Moneda, IVA, mesa inicial, historial, storage
    ├── types/                     # Tipos: MenuItem, TableOrder, PlacedOrder...
    ├── data/db.ts                 # Menú, categorías y mesas
    ├── helpers/                   # Formato de moneda/fechas, redondeo, parseo decimal
    ├── reducers/
    │   ├── order-reducer.ts       # Estado de pedidos por mesa, historial y totales
    │   └── order-storage.ts       # Lectura/escritura validada en localStorage
    ├── hooks/
    │   ├── useOrder.ts            # Reducer + persistencia + acciones
    │   └── useMediaQuery.ts       # Escritorio vs. móvil
    ├── context/                   # OrderContext y OrderProvider
    └── components/
        ├── ui/                    # Button, IconButton, Icon, Modal, Disclosure, Toast
        ├── menu/                  # SearchBar, CategoryFilter, MenuItemCard, colores de categoría
        └── cart/                  # Panel del pedido, propina, descuento, ticket,
                                   # confirmación, historial y división de cuenta
```

Los tests están junto al código que prueban (`*.test.ts(x)`).

## Diseño con Google Stitch (opcional)

El diseño visual se generó con Google Stitch a través de su servidor MCP. Solo hace falta para regenerarlo:

1. Copia `.env.template` a `.env` y pon tu `STITCH_API_KEY`.
2. `opencode.json` configura el servidor MCP de Stitch para opencode.
3. En `docs/stitch-prompt.md` está el prompt usado y en `docs/stitch-commands.md` los comandos.

## Extensiones recomendadas de VS Code

- [Tailwind CSS IntelliSense](https://marketplace.visualstudio.com/items?itemName=bradlc.vscode-tailwindcss)
- [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint)
- [Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)
