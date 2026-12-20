import Icon from "../ui/Icon"

type CartEmptyProps = {
  message?: string
}

export default function CartEmpty({ message = 'Agrega artículos del menú' }: CartEmptyProps) {
  return (
    <div className="flex flex-col items-center justify-center py-8 gap-2">
      <Icon name="shopping_cart" className="text-4xl text-text-secondary/30" />
      <p className="text-center text-text-secondary text-label-md">{message}</p>
    </div>
  )
}
