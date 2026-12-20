import { categories, menuItems } from '../../data/db'
import Icon from '../ui/Icon'

type CategoryFilterProps = {
  selected: number | null
  onSelect: (id: number | null) => void
}

const options = [
  { id: null, name: 'Todos', icon: 'apps', count: menuItems.length },
  ...categories.map(c => ({ ...c, count: menuItems.filter(i => i.categoryId === c.id).length })),
]

/** Filtro por categoría en chips desplazables; muestra cuántos platos tiene cada una. */
export default function CategoryFilter({ selected, onSelect }: CategoryFilterProps) {
  return (
    <div
      className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 no-scrollbar md:mx-0 md:flex-wrap md:px-0"
      role="group"
      aria-label="Filtrar por categoría"
    >
      {options.map(cat => {
        const active = selected === cat.id
        return (
          <button
            key={cat.id ?? 'all'}
            type="button"
            onClick={() => onSelect(cat.id)}
            aria-pressed={active}
            className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full border pl-3 pr-2.5 text-sm font-semibold transition-colors ${
              active
                ? 'border-brand bg-brand text-brand-ink'
                : 'border-line bg-surface-raised text-ink-muted hover:border-line-strong hover:text-ink'
            }`}
          >
            <Icon name={cat.icon} className="text-[18px]" />
            {cat.name}
            <span
              aria-hidden="true"
              className={`rounded-full px-1.5 text-xs tabular-nums ${active ? 'bg-brand-ink/15' : 'bg-surface-hover'}`}
            >
              {cat.count}
            </span>
          </button>
        )
      })}
    </div>
  )
}
