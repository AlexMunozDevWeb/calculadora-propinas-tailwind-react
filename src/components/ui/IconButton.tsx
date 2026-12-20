import Icon from './Icon'

type IconButtonProps = {
  icon: string
  /** Nombre accesible del botón: obligatorio porque el botón no tiene texto visible. */
  label: string
  onClick?: () => void
  variant?: 'ghost' | 'danger' | 'soft'
  size?: 'sm' | 'md'
  disabled?: boolean
  className?: string
}

const variants = {
  ghost: 'text-ink-muted hover:text-ink hover:bg-surface-hover',
  danger: 'text-ink-muted hover:text-danger hover:bg-danger-soft',
  soft: 'bg-surface-hover text-ink hover:bg-line-strong',
}

// 32 px en listas densas, 40 px como tamaño táctil estándar
const sizes = {
  sm: 'w-8 h-8 text-[18px]',
  md: 'w-10 h-10 text-[20px]',
}

export default function IconButton({
  icon,
  label,
  onClick,
  variant = 'ghost',
  size = 'md',
  disabled,
  className = '',
}: IconButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`inline-flex shrink-0 items-center justify-center rounded-lg transition-colors active:scale-95 disabled:pointer-events-none disabled:opacity-40 ${variants[variant]} ${sizes[size]} ${className}`}
    >
      <Icon name={icon} className="text-[1em]" />
    </button>
  )
}
