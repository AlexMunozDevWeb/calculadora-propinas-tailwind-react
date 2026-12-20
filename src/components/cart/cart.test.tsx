import { afterEach, describe, it, expect, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import SplitBillModal from './SplitBillModal'
import DiscountInput from './DiscountInput'
import TipSelector from './TipSelector'
import OrderNotes from './OrderNotes'
import CartItem from './CartItem'
import TableSelector from './TableSelector'
import Disclosure from '../ui/Disclosure'

afterEach(cleanup)

/** El contador es "<span class=sr-only>Personas: </span>3": se busca por el texto completo del elemento. */
const peopleCount = (n: number) =>
  screen.getByText((_, el) => el?.textContent === `Personas: ${n}` && el.tagName === 'SPAN')

describe('SplitBillModal', () => {
  it('reparte entre 2 por defecto', () => {
    render(<SplitBillModal isOpen onClose={() => {}} total={100} />)
    expect(screen.getByText(/^50,00/)).toBeTruthy()
    expect(screen.queryByText(/La última persona paga/)).toBeNull()
  })

  it('reparte en céntimos exactos: lo que sobra lo paga la última persona', () => {
    render(<SplitBillModal isOpen onClose={() => {}} total={100} />)
    fireEvent.click(screen.getByRole('button', { name: 'Añadir una persona' }))
    expect(peopleCount(3)).toBeTruthy()
    expect(screen.getByText(/^33,33/)).toBeTruthy()
    expect(screen.getByText(/La última persona paga 33,34/)).toBeTruthy()
  })

  it('no permite bajar de 2 personas: el botón está desactivado', () => {
    render(<SplitBillModal isOpen onClose={() => {}} total={100} />)
    const remove = screen.getByRole('button', { name: 'Quitar una persona' }) as HTMLButtonElement
    expect(remove.disabled).toBe(true)
    expect(peopleCount(2)).toBeTruthy()
  })
})

describe('DiscountInput', () => {
  function typeAndApply(text: string) {
    const input = screen.getByLabelText(/Descuento/)
    fireEvent.change(input, { target: { value: text } })
    fireEvent.keyDown(input, { key: 'Enter' })
  }

  it('acepta coma decimal en un porcentaje', () => {
    const onApply = vi.fn()
    render(<DiscountInput discount={null} onApply={onApply} />)
    typeAndApply('10,5')
    expect(onApply).toHaveBeenLastCalledWith({ type: 'percentage', value: 0.105 })
  })

  it('limita el porcentaje al 100 %', () => {
    const onApply = vi.fn()
    render(<DiscountInput discount={null} onApply={onApply} />)
    typeAndApply('150')
    expect(onApply).toHaveBeenLastCalledWith({ type: 'percentage', value: 1 })
  })

  it('aplica un importe fijo al cambiar a €', () => {
    const onApply = vi.fn()
    render(<DiscountInput discount={null} onApply={onApply} />)
    fireEvent.change(screen.getByLabelText(/Descuento/), { target: { value: '12,5' } })
    fireEvent.click(screen.getByRole('button', { name: /Importe fijo/ }))
    expect(onApply).toHaveBeenLastCalledWith({ type: 'fixed', value: 12.5 })
  })

  it('quita el descuento si el valor no es válido', () => {
    const onApply = vi.fn()
    render(<DiscountInput discount={null} onApply={onApply} />)
    typeAndApply('0')
    expect(onApply).toHaveBeenLastCalledWith(null)
  })

  it('marca con aria-pressed el tipo activo y el botón de quitar tiene nombre', () => {
    render(<DiscountInput discount={{ type: 'fixed', value: 5 }} onApply={() => {}} />)
    expect(screen.getByRole('button', { name: /Importe fijo/ }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('button', { name: /Porcentaje/ }).getAttribute('aria-pressed')).toBe('false')
    expect(screen.getByRole('button', { name: 'Quitar descuento' })).toBeTruthy()
  })
})

describe('Accesibilidad: etiquetas y nombres', () => {
  it('la propina es un grupo con nombre, con estado pressed y campo personalizado etiquetado', () => {
    render(<TipSelector tip={0.15} setTip={() => {}} />)
    expect(screen.getByRole('group', { name: 'Propina' })).toBeTruthy()
    expect(screen.getByRole('button', { name: '15%' }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('button', { name: '10%' }).getAttribute('aria-pressed')).toBe('false')
    expect(screen.getByLabelText('Propina personalizada (%)')).toBeTruthy()
  })

  it('las notas tienen etiqueta asociada', () => {
    render(<OrderNotes notes="" onChange={() => {}} />)
    expect(screen.getByLabelText('Notas del pedido').tagName).toBe('TEXTAREA')
  })

  it('los botones de un artículo dicen qué hacen y los iconos están ocultos', () => {
    const { container } = render(
      <ul>
        <CartItem
          item={{ id: 1, name: 'Tiramisú', price: 35, categoryId: 3, quantity: 2 }}
          onUpdateQuantity={() => {}}
          onRemove={() => {}}
        />
      </ul>,
    )
    expect(screen.getByRole('button', { name: 'Añadir una unidad de Tiramisú' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Quitar una unidad de Tiramisú' })).toBeTruthy()
    const icons = container.querySelectorAll('.material-symbols-outlined')
    expect(icons.length).toBeGreaterThan(0)
    icons.forEach(icon => expect(icon.getAttribute('aria-hidden')).toBe('true'))
  })

  it('con una sola unidad, "−" pasa a ser "eliminar" y llama a onRemove', () => {
    const onRemove = vi.fn()
    const onUpdateQuantity = vi.fn()
    render(
      <ul>
        <CartItem
          item={{ id: 1, name: 'Tiramisú', price: 35, categoryId: 3, quantity: 1 }}
          onUpdateQuantity={onUpdateQuantity}
          onRemove={onRemove}
        />
      </ul>,
    )
    expect(screen.queryByRole('button', { name: 'Quitar una unidad de Tiramisú' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar Tiramisú del pedido' }))
    expect(onRemove).toHaveBeenCalledWith(1)
    expect(onUpdateQuantity).not.toHaveBeenCalled()
  })

  it('la opción "sin propina" tiene un nombre accesible completo', () => {
    render(<TipSelector tip={0} setTip={() => {}} base={100} />)
    expect(screen.getByRole('button', { name: 'Sin propina' }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('button', { name: '20%' }).textContent).toContain('20,00')
  })
})

describe('Disclosure', () => {
  it('pliega y despliega su contenido, con aria-expanded', () => {
    render(
      <Disclosure icon="sell" title="Descuento">
        <p>Contenido</p>
      </Disclosure>,
    )
    const toggle = screen.getByRole('button', { name: /Descuento/ })
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    // Plegado sigue montado (conserva lo escrito) pero oculto con "hidden"
    expect(screen.getByText('Contenido').closest('[hidden]')).not.toBeNull()
    fireEvent.click(toggle)
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByText('Contenido').closest('[hidden]')).toBeNull()
  })
})

describe('TableSelector', () => {
  const mesa4 = { id: 4, name: 'Mesa 4' }

  it('indica si está desplegado y abre la lista de mesas', () => {
    render(<TableSelector selected={mesa4} onSelect={() => {}} />)
    const trigger = screen.getByRole('button', { name: /Cambiar mesa/ })
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    fireEvent.click(trigger)
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByRole('list', { name: 'Mesas' })).toBeTruthy()
  })

  it('al abrir, el foco va a la mesa seleccionada; las flechas se mueven y Esc cierra devolviendo el foco', () => {
    render(<TableSelector selected={mesa4} onSelect={() => {}} />)
    const trigger = screen.getByRole('button', { name: /Cambiar mesa/ })
    fireEvent.click(trigger)

    expect(document.activeElement?.textContent).toContain('Mesa 4')
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' })
    expect(document.activeElement?.textContent).toContain('Mesa 5')
    fireEvent.keyDown(document.activeElement!, { key: 'Home' })
    expect(document.activeElement?.textContent).toContain('Mesa 1')

    fireEvent.keyDown(document.activeElement!, { key: 'Escape' })
    expect(screen.queryByRole('list', { name: 'Mesas' })).toBeNull()
    expect(document.activeElement).toBe(trigger)
  })

  it('elegir una mesa llama a onSelect', () => {
    const onSelect = vi.fn()
    render(<TableSelector selected={mesa4} onSelect={onSelect} />)
    fireEvent.click(screen.getByRole('button', { name: /Cambiar mesa/ }))
    fireEvent.click(screen.getByRole('button', { name: /Terraza 1/ }))
    expect(onSelect).toHaveBeenCalledWith({ id: 7, name: 'Terraza 1' })
  })
})
