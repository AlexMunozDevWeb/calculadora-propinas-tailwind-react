import { categories } from '../../data/db'
import Icon from '../ui/Icon'

type CategoryFilterProps = {
  selected: number | null
  onSelect: (id: number | null) => void
}

const options = [{ id: null, name: 'Todos', icon: 'apps' }, ...categories]

export default function CategoryFilter({ selected, onSelect }: CategoryFilterProps) {
  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2" role="group" aria-label="Filtrar por categoría">
      {options.map(cat => (
        <button
          key={cat.id ?? 'all'}
          type="button"
          onClick={() => onSelect(cat.id)}
          aria-pressed={selected === cat.id}
          className={`flex items-center gap-1 px-3 py-2 rounded-xl font-label-md text-label-md whitespace-nowrap transition-all cursor-pointer ${
            selected === cat.id
              ? 'bg-primary-container text-on-primary-container shadow-md'
              : 'bg-surface-card text-text-secondary border border-white/5 hover:border-primary/30'
          }`}
        >
          <Icon name={cat.icon} className="text-base" />
          {cat.name}
        </button>
      ))}
    </div>
  )
}
