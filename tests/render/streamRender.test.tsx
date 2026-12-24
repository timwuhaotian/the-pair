/**
 * Render-level fixes across the conversation stream: markdown list markers,
 * the shared token formatter in TokenChip, localized timeline risk chips,
 * expand-focus handoff in MessageCard, and TurnCardView placeholders and
 * activity-text localization.
 */
import './setup-dom.ts'
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import React from 'react'
import assert from 'node:assert/strict'
import test, { afterEach } from 'node:test'
import { I18nextProvider } from 'react-i18next'
import { cleanup, fireEvent, render } from '@testing-library/react'
import i18n from '../../src/renderer/src/i18n.ts'
import { MarkdownContent } from '../../src/renderer/src/components/MarkdownContent.tsx'
import { TokenChip } from '../../src/renderer/src/components/TokenChip.tsx'
import { TimelineEventItem } from '../../src/renderer/src/components/TimelineEventItem.tsx'
import { TimelineIterationGroup } from '../../src/renderer/src/components/TimelineIterationGroup.tsx'
import { MessageCard } from '../../src/renderer/src/components/MessageCard.tsx'
import { TurnCardView } from '../../src/renderer/src/components/TurnCardView.tsx'
import type { IterationGroup, TimelineEvent } from '../../src/renderer/src/lib/timeline.ts'
import type { Message, TurnCard } from '../../src/renderer/src/store/usePairStore.ts'
import type { AcceptanceVerdict } from '../../src/renderer/src/types.ts'

afterEach(cleanup)

const BULLET = "before:content-['·']"

test('ul items keep the bullet, ol items drop it for the decimal marker, task items drop it for the checkbox', () => {
  const { container: ulBox } = render(<MarkdownContent content={'- one\n- two'} />)
  for (const li of ulBox.querySelectorAll('li')) {
    assert.ok(li.className.includes(BULLET), 'ul item carries the bullet marker')
  }

  const { container: olBox } = render(<MarkdownContent content={'1. one\n2. two'} />)
  assert.ok(
    (olBox.querySelector('ol')?.className ?? '').includes('[&>li::before]:content-none'),
    'ol suppresses the bullet so only the number renders'
  )

  const { container: taskBox } = render(<MarkdownContent content={'- [ ] todo\n- [x] done'} />)
  assert.ok(taskBox.querySelector('input'), 'checkbox renders')
  for (const li of taskBox.querySelectorAll('li')) {
    assert.ok(!li.className.includes(BULLET), 'task item has no bullet before the checkbox')
  }
})

test('markdown links are neutral with an accent hover', () => {
  const { container } = render(<MarkdownContent content="[docs](https://example.com)" />)
  const link = container.querySelector('a')
  assert.ok(link, 'link renders')
  const classes = link.className.split(/\s+/)
  assert.ok(classes.includes('text-muted-foreground'), 'neutral at rest')
  assert.ok(classes.includes('hover:text-role-mentor'), 'accent on hover')
  assert.ok(!classes.includes('role-mentor'), 'no hardcoded mentor accent at rest')
})

test('TokenChip uses the shared formatter that rolls over to the next unit', () => {
  const { container } = render(
    <TokenChip
      usage={{ outputTokens: 999960, inputTokens: 0, lastUpdatedAt: 1, source: 'final' }}
    />
  )
  const text = container.textContent ?? ''
  assert.ok(text.includes('1.0M'), '999,960 tokens read as 1.0M')
  assert.ok(!text.includes('1000.0k'), 'never renders 1000.0k')
})

const acceptanceVerdict: AcceptanceVerdict = {
  verdict: 'pass',
  risk: 'high',
  confidence: 0.9,
  issues: [],
  evidence: ['tests pass'],
  reasoning: 'All checks green.',
  summary: 'All good.',
  nextStep: { action: 'finish', instructions: [] }
}

const baseEvent: TimelineEvent = {
  id: 'ev-1',
  type: 'acceptance-gate',
  iteration: 2,
  from: 'mentor',
  timestamp: 1000,
  title: 'Acceptance',
  summary: 'All good.',
  content: '{}'
}

test('acceptance risk chip is localized and toned by risk level', () => {
  const { container } = render(
    <I18nextProvider i18n={i18n}>
      <TimelineEventItem event={{ ...baseEvent, acceptanceVerdict }} isFirst isLast />
    </I18nextProvider>
  )
  const text = container.textContent ?? ''
  assert.ok(text.includes('High risk'), 'uses the console.risk labels')
  assert.ok(!/(^|[^A-Za-z])high([^A-Za-z]|$)/.test(text), 'no raw risk enum')
  assert.ok(container.innerHTML.includes('state-error'), 'high risk tones as error')
})

test('TimelineEventItem hides the token chip when no usage was recorded', () => {
  const { container } = render(
    <I18nextProvider i18n={i18n}>
      <TimelineEventItem
        event={{ ...baseEvent, id: 'ev-2', type: 'executor-result', from: 'executor' }}
        isFirst
        isLast
      />
    </I18nextProvider>
  )
  assert.ok(!(container.textContent ?? '').includes('—'), 'no empty "— tok" chip')
})

test('iteration group header comes from console.iterUnit', () => {
  const group: IterationGroup = {
    iteration: 2,
    events: [baseEvent],
    startedAt: 1,
    endedAt: 2,
    durationMs: 1000,
    totalTokens: 0,
    totalInputTokens: 0
  }
  const { container } = render(
    <I18nextProvider i18n={i18n}>
      <TimelineIterationGroup group={group} isLast />
    </I18nextProvider>
  )
  const expected = i18n.t('console.iterUnit', { count: 2 })
  assert.ok((container.textContent ?? '').includes(expected), 'header uses the localized unit')
})

test('expanding a collapsed message hands focus to the unified toggle', () => {
  const longMessage: Message = {
    id: 'msg-focus',
    timestamp: 1000,
    from: 'executor',
    to: 'human',
    type: 'result',
    content: `intro ${'x'.repeat(1300)} tail`,
    iteration: 1
  }
  const { container } = render(
    <I18nextProvider i18n={i18n}>
      <MessageCard msg={longMessage} />
    </I18nextProvider>
  )
  const overlay = container.querySelector('button[aria-label]') as HTMLButtonElement | null
  assert.ok(overlay, 'collapse overlay present')
  const toggle = container.querySelector('button[aria-expanded]') as HTMLButtonElement | null
  assert.ok(toggle, 'unified toggle present')
  fireEvent.click(overlay)
  assert.ok(document.activeElement === toggle, 'focus lands on the unified toggle')
})

test('empty-body placeholder only spins while the turn is running', () => {
  const card: TurnCard = {
    id: 'tc-1',
    role: 'executor',
    state: 'final',
    content: '',
    activity: { phase: 'error', label: '', startedAt: 1, updatedAt: 1 },
    startedAt: 1,
    updatedAt: 1,
    cognitiveEvents: []
  }
  const { container, rerender } = render(
    <I18nextProvider i18n={i18n}>
      <TurnCardView card={card} />
    </I18nextProvider>
  )
  assert.ok(
    !(container.textContent ?? '').includes('Thinking...'),
    'no thinking placeholder on an errored card'
  )
  rerender(
    <I18nextProvider i18n={i18n}>
      <TurnCardView card={{ ...card, activity: { ...card.activity, phase: 'thinking' } }} />
    </I18nextProvider>
  )
  assert.ok(
    (container.textContent ?? '').includes('Thinking...'),
    'placeholder shows while running'
  )
})

test('known store activity strings render localized, unknown ones fall back', () => {
  const card: TurnCard = {
    id: 'tc-act',
    role: 'executor',
    state: 'final',
    content: '',
    activity: { phase: 'error', label: 'Agent error', startedAt: 1, updatedAt: 1 },
    startedAt: 1,
    updatedAt: 1,
    cognitiveEvents: []
  }
  const { container, rerender } = render(
    <I18nextProvider i18n={i18n}>
      <TurnCardView card={card} />
    </I18nextProvider>
  )
  assert.ok(
    (container.textContent ?? '').includes('Agent encountered an error during execution'),
    'known store literal renders localized'
  )
  rerender(
    <I18nextProvider i18n={i18n}>
      <TurnCardView card={{ ...card, activity: { ...card.activity, label: 'bash: npm test' } }} />
    </I18nextProvider>
  )
  assert.ok((container.textContent ?? '').includes('bash: npm test'), 'unknown text falls back raw')
})
