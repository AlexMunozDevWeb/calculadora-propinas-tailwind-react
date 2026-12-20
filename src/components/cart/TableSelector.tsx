import { KeyboardEvent, useEffect, useId, useRef, useState } from 'react'
import { tables } from '../../data/db'
import type { Table } from '../../types'
import Icon from '../ui/Icon'

type TableSelectorProps = {
  selected: Table
  onSelect: (table: Table) => void
  /** Unidades pedidas por mesa: las mesas con pedido abierto muestran el número */
  itemCounts?: Partial<Record<Table['id'], number>>
}

/**
 * Selector de mesa en forma de plano: cuadrícula de mesas con su estado (libre / con pedido).
 * Teclado: flechas para moverse, Inicio/Fin, Esc cierra y devuelve el foco.
 */
export default function TableSelector({ selected, onSelect, itemCounts = {} }: TableSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const listId = useId()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  // Al abrir, el foco va a la mesa seleccionada
  useEffect(() => {
    if (isOpen) listRef.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus()
  }, [isOpen])

  const close = () => {
    setIsOpen(false)
    triggerRef.current?.focus()
  }

  const choose = (table: Table) => {
    onSelect(table)
    close()
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!isOpen) return
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
      return
    }
    const options = Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>('button') ?? [])
    const index = options.indexOf(document.activeElement as HTMLButtonElement)
    const moves: Record<string, number> = {
      ArrowDown: (index + 1) % options.length,
      ArrowRight: (index + 1) % options.length,
      ArrowUp: (index - 1 + options.length) % options.length,
      ArrowLeft: (index - 1 + options.length) % options.length,
      Home: 0,
      End: options.length - 1,
    }
    if (e.key in moves) {
      e.preventDefault()
      options[moves[e.key]]?.focus()
    }
  }

  const openTables = Object.values(itemCounts).filter(Boolean).length

  return (
    <div className="relative" onKeyDown={handleKeyDown}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-haspopup="true"
        aria-expanded={isOpen}
        aria-controls={listId}
        aria-label={`Mesa: ${selected.name}. Cambiar mesa`}
        className={`flex h-11 items-center gap-2 rounded-xl border pl-3 pr-2 text-sm font-semibold transition-colors ${
          isOpen
            ? 'border-brand bg-brand-soft text-ink'
            : 'border-line-strong bg-surface-raised text-ink hover:bg-surface-hover'
        }`}
      >
        <Icon name="table_restaurant" className="text-[20px] text-brand" />
        <span className="whitespace-nowrap">{selected.name}</span>
        <Icon
          name="expand_more"
          className={`text-[20px] text-ink-subtle transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setIsOpen(false)} aria-hidden="true" />
          <div className="absolute right-0 top-full z-40 mt-2 w-[min(20rem,calc(100vw-2rem))] origin-top-right rounded-2xl bg-surface-overlay p-3 shadow-overlay animate-pop-in">
            <div className="mb-2 flex items-baseline justify-between px-1">
              <p className="eyebrow">Mesas</p>
              <p className="text-xs text-ink-subtle">
                {openTables === 0 ? 'Todas libres' : `${openTables} con pedido`}
              </p>
            </div>
            <ul ref={listRef} id={listId} aria-label="Mesas" className="grid grid-cols-2 gap-2">
              {tables.map(table => {
                const isSelected = table.id === selected.id
                const count = itemCounts[table.id]
                return (
                  <li key={table.id}>
                    <button
                      type="button"
                      onClick={() => choose(table)}
                      aria-pressed={isSelected}
                      className={`flex w-full flex-col items-start rounded-xl border px-3 py-2.5 text-left transition-colors ${
                        isSelected
                          ? 'border-brand bg-brand-soft'
                          : 'border-line bg-surface-raised hover:border-line-strong hover:bg-surface-hover'
                      }`}
                    >
                      <span className="text-sm font-semibold text-ink">{table.name}</span>
                      {count ? (
                        <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-brand">
                          <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
                          {count}
                          <span className="sr-only"> artículos en pedido</span>
                          <span aria-hidden="true"> art.</span>
                        </span>
                      ) : (
                        <span className="mt-0.5 text-xs text-ink-subtle">Libre</span>
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        </>
      )}
    </div>
  )
}
