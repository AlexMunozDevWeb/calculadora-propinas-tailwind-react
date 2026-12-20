import Icon from '../ui/Icon'

type CartHeaderProps = {
  title: string
  tableLabel: string
  itemCount: number
  onClick?: () => void
  /** Si el panel que controla está desplegado */
  expanded: boolean
  /** id del panel que abre/cierra */
  controlsId: string
}

export default function CartHeader({ title, tableLabel, itemCount, onClick, expanded, controlsId }: CartHeaderProps) {
  return (
    <button
      type="button"
      className="w-full cursor-pointer text-left"
      onClick={onClick}
      aria-expanded={expanded}
      aria-controls={controlsId}
    >
      <div className="w-full flex justify-center py-2" aria-hidden="true">
        <div className="w-12 h-1 bg-slate-600 rounded-full" />
      </div>
      <div className="flex justify-between items-center px-4 pb-3">
        <div className="flex items-center gap-2">
          <Icon name="shopping_cart" className="text-primary text-sm" />
          <span className="font-label-md text-label-md text-text-primary">
            {itemCount > 0 ? `${itemCount} artículo(s)` : title}
          </span>
        </div>
        <span className="font-label-sm text-label-sm text-text-secondary">{tableLabel}</span>
      </div>
    </button>
  )
}
