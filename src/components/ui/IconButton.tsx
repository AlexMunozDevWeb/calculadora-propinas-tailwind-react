import Icon from './Icon'

type IconButtonProps = {
  icon: string
  /** Nombre accesible del botón: obligatorio porque el botón no tiene texto visible. */
  label: string
  onClick?: () => void
  variant?: 'primary' | 'danger' | 'ghost'
  size?: 'sm' | 'md'
  disabled?: boolean
}

const iconVariants = {
  primary: 'bg-primary-container text-on-primary-container hover:bg-primary-container/80',
  danger: 'text-destructive hover:bg-destructive/10',
  ghost: 'text-text-secondary hover:text-text-primary hover:bg-surface-hover/50',
}

const iconSizes = {
  sm: 'w-7 h-7',
  md: 'w-9 h-9',
}

export default function IconButton({
  icon,
  label,
  onClick,
  variant = 'ghost',
  size = 'sm',
  disabled,
}: IconButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`
        rounded-lg flex items-center justify-center transition-all cursor-pointer
        disabled:opacity-50 disabled:cursor-not-allowed
        ${iconVariants[variant]} ${iconSizes[size]}
      `}
    >
      <Icon name={icon} className="text-base" />
    </button>
  )
}
