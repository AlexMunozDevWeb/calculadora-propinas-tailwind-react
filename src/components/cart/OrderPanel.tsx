import { useOrderContext } from "../../context/OrderContext"
import CartEmpty from "./CartEmpty"
import CartItem from "./CartItem"
import TipSelector from "./TipSelector"
import DiscountInput from "./DiscountInput"
import OrderNotes from "./OrderNotes"
import OrderSummary from "./OrderSummary"
import Button from "../ui/Button"
import Icon from "../ui/Icon"

type OrderPanelProps = {
  onPlaceOrder: () => void
  onSplitBill: () => void
}

/** Contenido del pedido (artículos, propina, descuento, notas y resumen). Se monta una sola vez: en el aside o en el bottom sheet. */
export default function OrderPanel({ onPlaceOrder, onSplitBill }: OrderPanelProps) {
  const {
    order, tip, setTip, discount, setDiscount,
    orderNotes, setOrderNotes, updateQuantity, removeItem,
  } = useOrderContext()

  return (
    <>
      <div className="max-h-[200px] overflow-y-auto no-scrollbar mb-stack-md">
        {order.length === 0 ? (
          <CartEmpty />
        ) : (
          <ul className="space-y-2" aria-label="Artículos del pedido">
            {order.map(item => (
              <CartItem
                key={item.id}
                item={item}
                onUpdateQuantity={updateQuantity}
                onRemove={removeItem}
              />
            ))}
          </ul>
        )}
      </div>

      {order.length > 0 && (
        <>
          <TipSelector tip={tip} setTip={setTip} />
          <DiscountInput discount={discount} onApply={setDiscount} />
          <OrderNotes notes={orderNotes} onChange={setOrderNotes} />
          <OrderSummary onPlaceOrder={onPlaceOrder} />
          <Button variant="secondary" fullWidth onClick={onSplitBill}>
            <Icon name="group" className="text-base" />
            Dividir Cuenta
          </Button>
        </>
      )}
    </>
  )
}
