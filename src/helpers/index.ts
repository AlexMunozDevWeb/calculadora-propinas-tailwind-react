import { CURRENCY, LOCALE } from '../config'

const currencyFormatter = new Intl.NumberFormat(LOCALE, { style: 'currency', currency: CURRENCY.code })
const dateTimeFormatter = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'short', timeStyle: 'short' })

export function formatCurrency(amount: number) {
  return currencyFormatter.format(amount)
}

/** Fecha y hora corta, p. ej. "20/12/26, 14:05" */
export function formatDateTime(isoDate: string) {
  return dateTimeFormatter.format(new Date(isoDate))
}

export function formatPercent(value: number) {
  return `${(value * 100).toFixed(0)}%`
}

/** Redondea un importe a céntimos, evitando errores de coma flotante (p. ej. 1.005 → 1.01). */
export function roundMoney(amount: number) {
  return Math.round((amount + Number.EPSILON) * 100) / 100
}

/** Convierte un texto numérico a número aceptando coma o punto decimal ("10,5" → 10.5). NaN si no es válido. */
export function parseDecimal(value: string) {
  const normalized = value.trim().replace(',', '.')
  if (!/^\d*\.?\d+$|^\d+\.$/.test(normalized)) return NaN
  return parseFloat(normalized)
}

/** Deja en el input solo dígitos y un único separador decimal (coma o punto). */
export function sanitizeDecimalInput(value: string) {
  const cleaned = value.replace(/[^\d.,]/g, '')
  const sepIndex = cleaned.search(/[.,]/)
  if (sepIndex === -1) return cleaned
  return cleaned.slice(0, sepIndex + 1) + cleaned.slice(sepIndex + 1).replace(/[.,]/g, '')
}

/** Pasa a minúsculas y quita acentos/diacríticos, para comparar textos ("Café" → "cafe"). */
export function normalizeText(text: string) {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()
}
