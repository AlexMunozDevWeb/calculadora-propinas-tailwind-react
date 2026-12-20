import { describe, it, expect } from 'vitest'
import { categories } from './data/db'
import indexHtml from '../index.html?raw'

/**
 * index.html solo carga los iconos de Material Symbols listados en icon_names.
 * Este test avisa si el código usa un icono que no está en esa lista
 * (se vería el texto del nombre en lugar del icono).
 */

// Código fuente de la app (sin tests), leído como texto por Vite
const sources = import.meta.glob<string>(['./**/*.{ts,tsx}', '!./**/*.test.{ts,tsx}'], {
  query: '?raw',
  import: 'default',
  eager: true,
})

function loadedIcons(): string[] {
  const match = indexHtml.match(/icon_names=([a-z_,]+)/)
  if (!match) throw new Error('index.html no tiene el parámetro icon_names')
  return match[1].split(',')
}

function usedIcons(): Set<string> {
  const used = new Set(categories.map(c => c.icon))
  for (const code of Object.values(sources)) {
    for (const m of code.matchAll(/\b(?:name|icon)="([a-z_]+)"/g)) used.add(m[1])
    for (const m of code.matchAll(/\bicon: '([a-z_]+)'/g)) used.add(m[1])
  }
  return used
}

describe('iconos de Material Symbols', () => {
  it('lee el código fuente de la app', () => {
    expect(Object.keys(sources).length).toBeGreaterThan(20)
    expect(usedIcons().has('table_restaurant')).toBe(true)
  })

  it('todos los iconos usados en el código se cargan en index.html', () => {
    const loaded = new Set(loadedIcons())
    const missing = [...usedIcons()].filter(icon => !loaded.has(icon))
    expect(missing).toEqual([])
  })

  it('icon_names está en orden alfabético y sin repetidos (lo exige Google Fonts)', () => {
    const icons = loadedIcons()
    expect(icons).toEqual([...new Set(icons)].sort())
  })
})
