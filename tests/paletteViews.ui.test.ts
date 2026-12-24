import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildPaletteActions,
  type PaletteAction,
  type PaletteContext
} from '../src/renderer/src/lib/paletteActions.ts'
import {
  controlLabel,
  formatShortcutTokens,
  modifierLabel
} from '../src/renderer/src/lib/shortcuts.ts'

const noop = (): void => {}

const ctx: PaletteContext = {
  pairs: [],
  selectedPair: null,
  openCreatePair: noop,
  openNewTask: noop,
  openPairSettings: noop,
  pauseSelectedPair: noop,
  resumeSelectedPair: noop,
  clearSelectedSession: noop,
  selectPair: noop,
  selectSection: noop,
  toggleSidebar: noop,
  toggleTheme: noop,
  openShortcuts: noop,
  checkForUpdates: noop
}

function hintOf(id: string): string[] {
  const action = buildPaletteActions(ctx).find((candidate: PaletteAction) => candidate.id === id)
  assert.ok(action?.shortcut, `action ${id} carries a shortcut hint`)
  return action.shortcut as string[]
}

test('palette shortcut hints are built through the platform-aware token map', () => {
  assert.deepStrictEqual(hintOf('task.new'), formatShortcutTokens('n', ['meta']))
  assert.deepStrictEqual(hintOf('pair.pause'), formatShortcutTokens('p', ['meta']))
  assert.deepStrictEqual(hintOf('pair.resume'), formatShortcutTokens('p', ['meta', 'shift']))
  assert.deepStrictEqual(hintOf('view.toggleSidebar'), formatShortcutTokens('b', ['meta', 'ctrl']))
  assert.deepStrictEqual(hintOf('view.shortcuts'), formatShortcutTokens('?', ['shift']))
})

test('palette hints never repeat a token', () => {
  for (const action of buildPaletteActions(ctx)) {
    if (!action.shortcut) continue
    assert.strictEqual(
      new Set(action.shortcut).size,
      action.shortcut.length,
      `${action.id} hint has no duplicate tokens`
    )
  }
  const sidebar = hintOf('view.toggleSidebar')
  assert.strictEqual(sidebar.filter((token) => token === controlLabel).length, 1)
  assert.strictEqual(hintOf('task.new')[0], modifierLabel)
})
