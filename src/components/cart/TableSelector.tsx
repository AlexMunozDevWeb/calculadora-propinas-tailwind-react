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

  // Esc cierra; flechas, Inicio y Fin recorren las mesas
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
      ArrowUp: (index - 1 + options.length) % options.length,
      Home: 0,
      End: options.length - 1,
    }
    if (e.key in moves) {
      e.preventDefault()
      options[moves[e.key]]?.focus()
    }
  }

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
        className="flex items-center gap-2 bg-surface-card border border-white/5 rounded-xl px-3 py-2 font-label-md text-label-md text-text-primary hover:border-primary/30 transition-all cursor-pointer w-full"
      >
        <Icon name="table_restaurant" className="text-base text-primary" />
        <span className="flex-1 text-left">{selected.name}</span>
        <Icon
          name="expand_more"
          className={`text-base text-text-secondary transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setIsOpen(false)} aria-hidden="true" />
          <ul
            ref={listRef}
            id={listId}
            aria-label="Mesas"
            className="absolute top-full right-0 min-w-full mt-1 bg-surface-container-high border border-white/5 rounded-xl shadow-xl z-40 overflow-hidden"
          >
            {tables.map(table => {
              const isSelected = table.id === selected.id
              return (
                <li key={table.id}>
                  <button
                    type="button"
                    onClick={() => choose(table)}
                    aria-pressed={isSelected}
                    className={`w-full flex items-center gap-2 px-3 py-2.5 font-label-md text-label-md whitespace-nowrap transition-colors cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary ${
                      isSelected
                        ? 'bg-primary-container text-on-primary-container'
                        : 'text-text-primary hover:bg-surface-hover/50'
                    }`}
                  >
                    <Icon name="table_restaurant" className="text-base" />
                    <span className="flex-1">{table.name}</span>
                    {itemCounts[table.id] ? (
                      <span className="ml-3 min-w-[1.5rem] rounded-full bg-primary/20 text-primary px-1.5 text-center font-label-sm text-label-sm">
                        {itemCounts[table.id]}
                        <span className="sr-only"> artículos en pedido</span>
                      </span>
                    ) : null}
                  </button>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </div>
  )
}
