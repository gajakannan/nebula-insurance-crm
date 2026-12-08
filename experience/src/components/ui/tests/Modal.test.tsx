import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Modal } from '../Modal'

function TestModal({
  open = true,
  onClose = vi.fn(),
}: {
  open?: boolean
  onClose?: () => void
}) {
  return (
    <div>
      <button type="button">Outside trigger</button>
      <Modal open={open} onClose={onClose} title="Edit broker">
        <button type="button">Primary action</button>
        <button type="button">Secondary action</button>
      </Modal>
    </div>
  )
}

describe('Modal', () => {
  it('traps focus and closes on Escape', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()

    render(<TestModal onClose={onClose} />)

    const closeButton = screen.getByRole('button', { name: 'Close dialog' })
    const primaryButton = screen.getByRole('button', { name: 'Primary action' })
    const secondaryButton = screen.getByRole('button', { name: 'Secondary action' })

    await waitFor(() => {
      expect(closeButton).toHaveFocus()
    })
    expect(document.body.style.overflow).toBe('hidden')

    await user.tab()
    expect(primaryButton).toHaveFocus()

    await user.tab()
    expect(secondaryButton).toHaveFocus()

    await user.tab()
    expect(closeButton).toHaveFocus()

    await user.tab({ shift: true })
    expect(secondaryButton).toHaveFocus()

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('closes on backdrop click and does not render when closed', () => {
    const onClose = vi.fn()
    const { rerender } = render(<TestModal onClose={onClose} />)

    fireEvent.click(screen.getByRole('dialog').parentElement!)
    expect(onClose).toHaveBeenCalledTimes(1)

    rerender(<TestModal open={false} onClose={onClose} />)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(document.body.style.overflow).toBe('')
  })

  it('keeps focus on a field the user entered before the deferred initial focus runs', async () => {
    // Initial focus is deferred to an animation frame. On a slow machine that frame
    // can land after the user (or a test) has already clicked into a field; it must
    // not move focus to the close button, where the next space would close the dialog.
    const frames: FrameRequestCallback[] = []
    const raf = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      frames.push(cb)
      return frames.length
    })
    const user = userEvent.setup()
    const onClose = vi.fn()

    render(
      <Modal open onClose={onClose} title="Move submission">
        <label htmlFor="reason">Note or reason</label>
        <textarea id="reason" />
      </Modal>,
    )

    const reason = screen.getByLabelText('Note or reason')
    await user.click(reason)
    frames.splice(0).forEach((cb) => cb(0))
    await user.keyboard('Ready for review')

    expect(reason).toHaveFocus()
    expect(reason).toHaveValue('Ready for review')
    expect(onClose).not.toHaveBeenCalled()
    raf.mockRestore()
  })
})
