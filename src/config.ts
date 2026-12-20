/** Configuración regional y de negocio de la app, en un solo sitio. */

/** Idioma y formato de números y fechas */
export const LOCALE = 'es-ES'

/** Moneda de todos los importes */
export const CURRENCY = { code: 'EUR', symbol: '€' } as const

/** IVA de hostelería en España (10 %). Los precios del menú ya lo incluyen. */
export const VAT_RATE = 0.10

/** Mesa seleccionada al abrir la app por primera vez */
export const DEFAULT_TABLE_ID = 4

/** Pedidos guardados que se conservan en el historial */
export const MAX_HISTORY = 50

/** Clave de localStorage. Cambia la versión si cambia la forma de los datos guardados. */
export const STORAGE_KEY = 'luxedine-pos:v1'
