import { describe, it, expect } from 'vitest'
import { formatPercent, normalizeText, parseDecimal, roundMoney, sanitizeDecimalInput } from '.'

describe('normalizeText', () => {
  it('ignora acentos, mayúsculas y espacios alrededor', () => {
    expect(normalizeText('Café')).toBe('cafe')
    expect(normalizeText('  TIRAMISÚ ')).toBe('tiramisu')
    expect(normalizeText('Leña')).toBe('lena')
  })

  it('permite buscar sin acentos', () => {
    expect(normalizeText('Café Capuchino').includes(normalizeText('cafe'))).toBe(true)
    expect(normalizeText('Limón').includes(normalizeText('LIMON'))).toBe(true)
  })
})

describe('roundMoney', () => {
  it('redondea a 2 decimales', () => {
    expect(roundMoney(13.456)).toBe(13.46)
    expect(roundMoney(13.454)).toBe(13.45)
  })

  it('corrige errores de coma flotante', () => {
    expect(roundMoney(0.1 + 0.2)).toBe(0.3)
    expect(roundMoney(1.005)).toBe(1.01)
  })

  it('deja intactos los enteros', () => {
    expect(roundMoney(100)).toBe(100)
    expect(roundMoney(0)).toBe(0)
  })
})

describe('parseDecimal', () => {
  it('acepta punto y coma como separador decimal', () => {
    expect(parseDecimal('10.5')).toBe(10.5)
    expect(parseDecimal('10,5')).toBe(10.5)
  })

  it('acepta enteros, decimales sin parte entera y espacios alrededor', () => {
    expect(parseDecimal('20')).toBe(20)
    expect(parseDecimal(',5')).toBe(0.5)
    expect(parseDecimal(' 7 ')).toBe(7)
    expect(parseDecimal('10.')).toBe(10)
  })

  it('devuelve NaN con texto no numérico', () => {
    expect(parseDecimal('')).toBeNaN()
    expect(parseDecimal(',')).toBeNaN()
    expect(parseDecimal('abc')).toBeNaN()
    expect(parseDecimal('1,2,3')).toBeNaN()
    expect(parseDecimal('-5')).toBeNaN()
  })
})

describe('sanitizeDecimalInput', () => {
  it('elimina todo lo que no sea dígito o separador', () => {
    expect(sanitizeDecimalInput('1a2b')).toBe('12')
    expect(sanitizeDecimalInput('-5€')).toBe('5')
    expect(sanitizeDecimalInput('abc')).toBe('')
  })

  it('conserva solo el primer separador decimal', () => {
    expect(sanitizeDecimalInput('10,5')).toBe('10,5')
    expect(sanitizeDecimalInput('1,2,3')).toBe('1,23')
    expect(sanitizeDecimalInput('1.2,3')).toBe('1.23')
  })
})

describe('formatPercent', () => {
  it('convierte una fracción en porcentaje', () => {
    expect(formatPercent(0.15)).toBe('15%')
    expect(formatPercent(0)).toBe('0%')
    expect(formatPercent(1)).toBe('100%')
  })
})
