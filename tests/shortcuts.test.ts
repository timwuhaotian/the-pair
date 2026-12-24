import { describe, it } from 'node:test'
import assert from 'node:assert'
import {
  matchesShortcut,
  formatShortcutLabel,
  formatShortcutParts,
  isInputFocused,
  canOpenConsoleSearch,
  type ConsoleSearchBlockers,
  type ShortcutDef
} from '../src/renderer/src/lib/shortcuts.ts'

function makeKeyEvent(
  key: string,
  opts: { metaKey?: boolean; ctrlKey?: boolean; shiftKey?: boolean; altKey?: boolean }
): KeyboardEvent {
  return {
    key,
    metaKey: opts.metaKey ?? false,
    ctrlKey: opts.ctrlKey ?? false,
    shiftKey: opts.shiftKey ?? false,
    altKey: opts.altKey ?? false
  } as unknown as KeyboardEvent
}

describe('matchesShortcut', () => {
  it('matches simple key without modifiers', () => {
    const shortcut: ShortcutDef = {
      key: 'Escape',
      modifiers: [],
      handler: () => {},
      description: 'test'
    }
    const event = makeKeyEvent('Escape', {})
    assert.strictEqual(matchesShortcut(event, shortcut), true)
  })

  it('matches Cmd+P', () => {
    const shortcut: ShortcutDef = {
      key: 'p',
      modifiers: ['meta'],
      handler: () => {},
      description: 'test'
    }
    const event = makeKeyEvent('p', { metaKey: true })
    assert.strictEqual(matchesShortcut(event, shortcut), true)
  })

  it('does not match if extra modifier pressed', () => {
    const shortcut: ShortcutDef = {
      key: 'p',
      modifiers: ['meta'],
      handler: () => {},
      description: 'test'
    }
    const event = makeKeyEvent('p', { metaKey: true, shiftKey: true })
    assert.strictEqual(matchesShortcut(event, shortcut), false)
  })

  it('does not match wrong key', () => {
    const shortcut: ShortcutDef = {
      key: 'p',
      modifiers: ['meta'],
      handler: () => {},
      description: 'test'
    }
    const event = makeKeyEvent('n', { metaKey: true })
    assert.strictEqual(matchesShortcut(event, shortcut), false)
  })

  it('matches Ctrl+Shift+P', () => {
    const shortcut: ShortcutDef = {
      key: 'p',
      modifiers: ['ctrl', 'shift'],
      handler: () => {},
      description: 'test'
    }
    const event = makeKeyEvent('P', { ctrlKey: true, shiftKey: true })
    assert.strictEqual(matchesShortcut(event, shortcut), true)
  })

  it('case-insensitive key matching', () => {
    const shortcut: ShortcutDef = {
      key: 'n',
      modifiers: ['meta'],
      handler: () => {},
      description: 'test'
    }
    const event = makeKeyEvent('N', { metaKey: true })
    assert.strictEqual(matchesShortcut(event, shortcut), true)
  })
})

describe('formatShortcutLabel', () => {
  it('formats Cmd+P', () => {
    const shortcut: ShortcutDef = {
      key: 'p',
      modifiers: ['meta'],
      handler: () => {},
      description: 'test'
    }
    const label = formatShortcutLabel(shortcut)
    assert.ok(label.includes('P'))
  })

  it('formats Cmd+Shift+P', () => {
    const shortcut: ShortcutDef = {
      key: 'p',
      modifiers: ['meta', 'shift'],
      handler: () => {},
      description: 'test'
    }
    const label = formatShortcutLabel(shortcut)
    assert.ok(label.includes('P'))
  })

  it('drops the redundant Shift token for symbol keys like "?"', () => {
    const shortcut: ShortcutDef = {
      key: '?',
      modifiers: ['shift'],
      handler: () => {},
      description: 'test'
    }
    // "?" already implies Shift, so the label should be just "?" — no ⇧/Shift prefix.
    assert.strictEqual(formatShortcutLabel(shortcut), '?')
    assert.deepStrictEqual(formatShortcutParts(shortcut), ['?'])
  })

  it('keeps the Shift token for alphanumeric keys', () => {
    const shortcut: ShortcutDef = {
      key: 'p',
      modifiers: ['shift'],
      handler: () => {},
      description: 'test'
    }
    const parts = formatShortcutParts(shortcut)
    assert.strictEqual(parts.length, 2)
    assert.strictEqual(parts[parts.length - 1], 'P')
  })

  it('joins parts into the same string formatShortcutLabel returns', () => {
    const shortcut: ShortcutDef = {
      key: 'n',
      modifiers: ['meta'],
      handler: () => {},
      description: 'test'
    }
    assert.strictEqual(formatShortcutParts(shortcut).join(''), formatShortcutLabel(shortcut))
  })
})

const isMacPlatform = /Mac|iPhone|iPad|iPod/.test(navigator.platform)

describe('formatShortcutParts modifier tokens', () => {
  const make = (key: string, modifiers: string[]): ShortcutDef => ({
    key,
    modifiers,
    handler: () => {},
    description: 'test'
  })

  it('gives ctrl its own platform token instead of the command token', () => {
    if (isMacPlatform) {
      assert.deepStrictEqual(formatShortcutParts(make('b', ['ctrl'])), ['\u2303', 'B'])
      assert.deepStrictEqual(formatShortcutParts(make('b', ['meta', 'ctrl'])), [
        '\u2318',
        '\u2303',
        'B'
      ])
    } else {
      assert.deepStrictEqual(formatShortcutParts(make('b', ['ctrl'])), ['Ctrl', 'B'])
    }
  })

  it('dedupes repeated tokens (meta+ctrl collapses off-mac)', () => {
    if (isMacPlatform) {
      assert.deepStrictEqual(formatShortcutParts(make('b', ['meta', 'ctrl', 'meta'])), [
        '\u2318',
        '\u2303',
        'B'
      ])
    } else {
      assert.deepStrictEqual(formatShortcutParts(make('b', ['meta', 'ctrl'])), ['Ctrl', 'B'])
      assert.deepStrictEqual(formatShortcutParts(make('b', ['ctrl', 'ctrl'])), ['Ctrl', 'B'])
    }
    const chord = formatShortcutParts(make('b', ['meta', 'ctrl']))
    assert.strictEqual(new Set(chord).size, chord.length)
  })
})

describe('isInputFocused', () => {
  it('returns true for INPUT element', () => {
    assert.strictEqual(isInputFocused({ target: { tagName: 'INPUT' } } as KeyboardEvent), true)
  })

  it('returns true for TEXTAREA element', () => {
    assert.strictEqual(isInputFocused({ target: { tagName: 'TEXTAREA' } } as KeyboardEvent), true)
  })

  it('returns true for contenteditable element', () => {
    assert.strictEqual(
      isInputFocused({
        target: { tagName: 'DIV', isContentEditable: true }
      } as KeyboardEvent),
      true
    )
  })

  it('returns false for non-input element', () => {
    assert.strictEqual(isInputFocused({ target: { tagName: 'DIV' } } as KeyboardEvent), false)
  })

  it('returns false when target is null', () => {
    assert.strictEqual(isInputFocused({ target: null } as KeyboardEvent), false)
  })
})

const noBlockers: ConsoleSearchBlockers = {
  createPairOpen: false,
  assignTaskOpen: false,
  pairSettingsOpen: false,
  paletteOpen: false,
  shortcutsOpen: false,
  confirmDeletePairOpen: false,
  confirmClearSessionOpen: false,
  updateModalOpen: false
}

describe('canOpenConsoleSearch', () => {
  it('allows the shortcut with a selected pair and nothing over the console', () => {
    assert.strictEqual(canOpenConsoleSearch(true, noBlockers), true)
  })

  it('blocks without a selected pair', () => {
    assert.strictEqual(canOpenConsoleSearch(false, noBlockers), false)
  })

  it('blocks while any modal over the console is open', () => {
    const keys = Object.keys(noBlockers) as Array<keyof ConsoleSearchBlockers>
    for (const key of keys) {
      assert.strictEqual(
        canOpenConsoleSearch(true, { ...noBlockers, [key]: true }),
        false,
        `expected ${key} to block the search shortcut`
      )
    }
  })
})
