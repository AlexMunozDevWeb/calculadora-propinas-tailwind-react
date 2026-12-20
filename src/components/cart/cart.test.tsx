import { afterEach, describe, it, expect, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import SplitBillModal from './SplitBillModal'
import DiscountInput from './DiscountInput'

afterEach(cleanup)

describe('SplitBillModal', () => {
  it('reparte entre 2 por defecto', () => {
    render(<SplitBillModal isOpen onClose={() => {}} total={100} />)
    expect(screen.getByText(/^50,00/)).toBeTruthy()
    expect(screen.queryByText(/La última persona paga/)).toBeNull()
  })

  it('reparte en céntimos exactos: lo que sobra lo paga la última persona', () => {
    render(<SplitBillModal isOpen onClose={() => {}} total={100} />)
    fireEvent.click(screen.getByRole('button', { name: 'add' }))
    expect(screen.getByText('3')).toBeTruthy()
    expect(screen.getByText(/^33,33/)).toBeTruthy()
    expect(screen.getByText(/La última persona paga 33,34/)).toBeTruthy()
  })

  it('no permite bajar de 2 personas', () => {
    render(<SplitBillModal isOpen onClose={() => {}} total={100} />)
    fireEvent.click(screen.getByRole('button', { name: 'remove' }))
    expect(screen.getByText('2')).toBeTruthy()
  })
})

describe('DiscountInput', () => {
  function typeAndApply(text: string) {
    const input = screen.getByPlaceholderText(/Ej:/)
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
    fireEvent.change(screen.getByPlaceholderText(/Ej:/), { target: { value: '12,5' } })
    fireEvent.click(screen.getByRole('button', { name: '€' }))
    expect(onApply).toHaveBeenLastCalledWith({ type: 'fixed', value: 12.5 })
  })

  it('quita el descuento si el valor no es válido', () => {
    const onApply = vi.fn()
    render(<DiscountInput discount={null} onApply={onApply} />)
    typeAndApply('0')
    expect(onApply).toHaveBeenLastCalledWith(null)
  })
})
