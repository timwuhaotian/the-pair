import './setup-dom.ts'
import i18n from '../../src/renderer/src/i18n.ts'

import React from 'react'
import assert from 'node:assert/strict'
import test, { afterEach, beforeEach } from 'node:test'
import { cleanup, render, screen } from '@testing-library/react'
import { IconButton } from '../../src/renderer/src/components/ui/IconButton.tsx'
import { ConfirmModal } from '../../src/renderer/src/components/ui/ConfirmModal.tsx'
import { ModalFooter } from '../../src/renderer/src/components/ui/ModalFooter.tsx'

beforeEach(() => {
  void i18n.changeLanguage('en')
})
afterEach(cleanup)

test('IconButton forwards describedBy to aria-describedby', () => {
  render(
    <React.Fragment>
      <IconButton aria-label="Rescan" describedBy="rescan-reason">
        R
      </IconButton>
      <p id="rescan-reason">Rescan is disabled while a run is active.</p>
    </React.Fragment>
  )
  const btn = screen.getByRole('button', { name: 'Rescan' })
  assert.equal(btn.getAttribute('aria-describedby'), 'rescan-reason')
})

test('IconButton omits aria-describedby when no description is linked', () => {
  render(<IconButton aria-label="Rescan">R</IconButton>)
  assert.equal(
    screen.getByRole('button', { name: 'Rescan' }).getAttribute('aria-describedby'),
    null
  )
})

test('ConfirmModal falls back to the common.confirm/common.cancel labels', () => {
  render(
    <ConfirmModal
      isOpen
      title="Delete pair?"
      message="This removes the pair."
      onConfirm={() => undefined}
      onCancel={() => undefined}
    />
  )
  assert.equal(screen.getByTestId('confirm-modal-confirm').textContent, 'Confirm')
  assert.equal(screen.getByTestId('confirm-modal-cancel').textContent, 'Cancel')
})

test('ConfirmModal keeps caller-supplied labels over the translated defaults', () => {
  render(
    <ConfirmModal
      isOpen
      title="Delete pair?"
      message="This removes the pair."
      confirmLabel="Delete"
      cancelLabel="Keep"
      onConfirm={() => undefined}
      onCancel={() => undefined}
    />
  )
  assert.equal(screen.getByTestId('confirm-modal-confirm').textContent, 'Delete')
  assert.equal(screen.getByTestId('confirm-modal-cancel').textContent, 'Keep')
})

test('ModalFooter paints an opaque full-bleed bar with a top rule', () => {
  render(
    <ModalFooter>
      <button type="button">Action</button>
    </ModalFooter>
  )
  const footer = screen.getByRole('button', { name: 'Action' }).parentElement
  assert.ok(footer)
  assert.match(footer.className, /bg-surface-raised/)
  assert.match(footer.className, /border-t/)
  assert.match(footer.className, /-mx-5/)
  assert.match(footer.className, /px-5/)
})
