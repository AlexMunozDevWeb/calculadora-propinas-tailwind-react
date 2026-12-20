import type { ButtonHTMLAttributes } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  fullWidth?: boolean
}

const variants = {
  primary: 'bg-primary text-on-primary hover:bg-primary/80 shadow-lg shadow-emerald-900/20',
  secondary: 'border border-slate-700 text-text-primary hover:border-primary/50 hover:bg-surface-hover/50',
  ghost: 'text-text-secondary hover:text-text-primary hover:bg-surface-hover/50',
  danger: 'text-destructive hover:bg-destructive/10',
}

const sizes = {
  sm: 'px-2 py-1 text-label-sm',
  md: 'px-4 py-2 text-label-md',
  lg: 'px-6 py-4 text-headline-sm',
}

/** Botón base. Acepta cualquier atributo de <button> (aria-label, aria-pressed, type...). */
export default function Button({
  children,
  variant = 'secondary',
  size = 'md',
  fullWidth,
  className = '',
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      {...rest}
      className={`
        rounded-xl font-label-md transition-all cursor-pointer
        disabled:opacity-50 disabled:cursor-not-allowed
        flex items-center justify-center gap-2
        ${variants[variant]} ${sizes[size]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
    >
      {children}
    </button>
  )
}
