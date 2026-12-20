import { afterEach, describe, it, expect, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import Modal from './Modal'

afterEach(cleanup)

function Harness({ onClose = () => {} }: { onClose?: () => void }) {
  const [open, setOpen] = useState(false)
  const close = () => {
    onClose()
    setOpen(false)
  }
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Abrir
      </button>
      <Modal isOpen={open} onClose={close} title="Dividir Cuenta">
        <button type="button">Primero</button>
        <button type="button">Último</button>
      </Modal>
    </>
  )
}

describe('Modal', () => {
  it('es un diálogo modal con nombre y botón de cerrar con nombre', () => {
    render(<Harness />)
    fireEvent.click(screen.getByText('Abrir'))
    const dialog = screen.getByRole('dialog', { name: 'Dividir Cuenta' })
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    expect(screen.getByRole('button', { name: 'Cerrar' })).toBeTruthy()
  })

  it('mueve el foco dentro al abrir y bloquea el scroll del fondo', () => {
    render(<Harness />)
    fireEvent.click(screen.getByText('Abrir'))
    expect(screen.getByRole('dialog').contains(document.activeElement)).toBe(true)
    expect(document.body.style.overflow).toBe('hidden')
  })

  it('Esc cierra, restaura el scroll y devuelve el foco al botón que lo abrió', () => {
    const onClose = vi.fn()
    render(<Harness onClose={onClose} />)
    const opener = screen.getByText('Abrir')
    opener.focus()
    fireEvent.click(opener)

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.body.style.overflow).toBe('')
    expect(document.activeElement).toBe(opener)
  })

  it('Tab y Shift+Tab dan la vuelta dentro del diálogo', () => {
    render(<Harness />)
    fireEvent.click(screen.getByText('Abrir'))
    const close = screen.getByRole('button', { name: 'Cerrar' })
    const last = screen.getByText('Último')

    last.focus()
    fireEvent.keyDown(document, { key: 'Tab' })
    expect(document.activeElement).toBe(close)

    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true })
    expect(document.activeElement).toBe(last)
  })
})
