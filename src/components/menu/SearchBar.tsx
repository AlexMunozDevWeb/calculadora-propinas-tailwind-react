import { useEffect, useRef, useState } from 'react'
import Icon from '../ui/Icon'

type SearchBarProps = {
  onSearch: (query: string) => void
}

/** ¿Está el usuario escribiendo en un campo? (entonces "/" es un carácter, no un atajo) */
function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  )
}

export default function SearchBar({ onSearch }: SearchBarProps) {
  const [value, setValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const handleChange = (v: string) => {
    setValue(v)
    onSearch(v)
  }

  // Atajo de teclado: "/" enfoca la búsqueda (convención de muchas apps)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !isTyping(e.target)) {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <div className="relative" role="search">
      <Icon
        name="search"
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[20px] text-ink-subtle"
      />
      <input
        ref={inputRef}
        type="search"
        value={value}
        onChange={e => handleChange(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Escape' && value) {
            e.preventDefault()
            handleChange('')
          }
        }}
        aria-label="Buscar en el menú"
        aria-keyshortcuts="/"
        placeholder="Buscar plato…"
        enterKeyHint="search"
        autoComplete="off"
        className="field h-12 pl-11 pr-12 text-base [&::-webkit-search-cancel-button]:hidden"
      />
      {value ? (
        <button
          type="button"
          onClick={() => {
            handleChange('')
            inputRef.current?.focus()
          }}
          aria-label="Borrar búsqueda"
          className="absolute right-1.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-hover hover:text-ink"
        >
          <Icon name="close" className="text-[20px]" />
        </button>
      ) : (
        <kbd
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-line-strong px-1.5 py-0.5 font-sans text-xs text-ink-subtle md:block"
        >
          /
        </kbd>
      )}
    </div>
  )
}
