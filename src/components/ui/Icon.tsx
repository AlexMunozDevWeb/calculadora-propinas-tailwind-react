type IconProps = {
  name: string
  className?: string
}

/**
 * Icono de Material Symbols. Es decorativo: se oculta a los lectores de pantalla
 * (si no, leerían el nombre de la ligadura, p. ej. "shopping_cart").
 * El texto o el aria-label del elemento que lo contiene es lo que da el significado.
 */
export default function Icon({ name, className = '' }: IconProps) {
  return (
    <span aria-hidden="true" className={`material-symbols-outlined ${className}`}>
      {name}
    </span>
  )
}
