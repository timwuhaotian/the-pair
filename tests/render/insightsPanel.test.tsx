import './setup-dom.ts'
import './mock-ipc.ts'
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import React from 'react'
import assert from 'node:assert/strict'
import test, { afterEach } from 'node:test'
import { I18nextProvider } from 'react-i18next'
import { mockIPC } from '@tauri-apps/api/mocks'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import i18n from '../../src/renderer/src/i18n.ts'
import { InsightsPanel } from '../../src/renderer/src/components/InsightsPanel.tsx'
import { assertAbsent } from './assert-dom.ts'

function setLocale(): void {
  void i18n.changeLanguage('en')
}

const script: { outcome: 'fail' | 'cold' | 'populated' } = { outcome: 'fail' }

mockIPC((cmd) => {
  if (cmd !== 'get_insights_summary') return undefined
  if (script.outcome === 'fail') throw new Error('intelligence db locked')
  if (script.outcome === 'cold') {
    return { totalRuns: 2, successfulRuns: 1, successRate: 0.5, combos: [] }
  }
  return {
    totalRuns: 9,
    successfulRuns: 7,
    successRate: 7 / 9,
    combos: [
      {
        mentorModel: 'mentor-model',
        executorModel: 'executor-model',
        runs: 6,
        successRate: 1,
        avgIterations: 2.5,
        avgTokens: 12345
      }
    ]
  }
})

function renderPanel(): void {
  render(
    <I18nextProvider i18n={i18n}>
      <InsightsPanel />
    </I18nextProvider>
  )
}

afterEach(() => {
  cleanup()
})

test('Insights: first load shows a loading hint, not the cold-start copy', async () => {
  setLocale()
  script.outcome = 'fail'
  renderPanel()

  assert.ok(screen.getByTestId('insights-loading'))
  assertAbsent(screen.queryByTestId('insights-cold-start'))
  assertAbsent(screen.queryByTestId('insights-load-failed'))
})

test('Insights: a failed load renders a failure hint with retry', async () => {
  setLocale()
  script.outcome = 'fail'
  renderPanel()

  await waitFor(() => assert.ok(screen.getByTestId('insights-load-failed')), { timeout: 5000 })
  assertAbsent(screen.queryByTestId('insights-cold-start'))
  assert.ok(screen.getByRole('button', { name: i18n.t('common.retry') }))
})

test('Insights: retry refetches and renders the summary', async () => {
  setLocale()
  script.outcome = 'fail'
  renderPanel()
  await waitFor(() => assert.ok(screen.getByTestId('insights-load-failed')), { timeout: 5000 })

  script.outcome = 'populated'
  fireEvent.click(screen.getByRole('button', { name: i18n.t('common.retry') }))
  await waitFor(() => assert.ok(screen.getByTestId('insights-panel')), { timeout: 5000 })
  assertAbsent(screen.queryByTestId('insights-load-failed'))
  assert.ok(screen.getByText('mentor-model'))
  assert.ok(screen.getByText('executor-model'))
})

test('Insights: a successful load below the run threshold shows the cold-start hint', async () => {
  setLocale()
  script.outcome = 'cold'
  renderPanel()

  await waitFor(() => assert.ok(screen.getByTestId('insights-cold-start')), { timeout: 5000 })
  assertAbsent(screen.queryByTestId('insights-loading'))
})
