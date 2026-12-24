import './setup-dom.ts'
import './mock-ipc.ts'
import React from 'react'
import assert from 'node:assert/strict'
import test, { afterEach } from 'node:test'
import { mockIPC } from '@tauri-apps/api/mocks'
import { I18nextProvider } from 'react-i18next'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import i18n from '../../src/renderer/src/i18n.ts'
import {
  CreatePairModal,
  PresetHintBar
} from '../../src/renderer/src/components/CreatePairModal.tsx'
import { AssignTaskModal } from '../../src/renderer/src/components/AssignTaskModal.tsx'
import { usePairStore, type Pair } from '../../src/renderer/src/store/usePairStore.ts'
import type { PairPreset } from '../../src/renderer/src/types.ts'
import { mockRepoState, state } from './mock-ipc.ts'

const SKILL = { name: 'code-review', description: 'Reviews a diff', source: 'project' }

let skillBody = 'THE SKILL BODY'
let skillReadFails = false

mockIPC((cmd) => {
  switch (cmd) {
    case 'repo_check_state':
      return state.repo
    case 'get_recommendation':
      return []
    case 'discover_skills':
      return [SKILL]
    case 'skill_read_content':
      if (skillReadFails) return Promise.reject(new Error('skill body unreadable'))
      return skillBody
    case 'file_list_files':
      return []
    default:
      return undefined
  }
})

const providerStub = {
  id: 'xai-1',
  protocol: 'openaiChat',
  baseUrl: 'https://api.x.ai/v1',
  vendor: 'xai',
  displayName: 'xAI',
  readyAccountCount: 1,
  accounts: [
    {
      id: 'xai-1-a',
      kind: 'apiKey',
      label: 'xai',
      source: 'manual',
      status: 'ready',
      headers: [],
      hasSecret: true
    }
  ],
  models: [{ id: 'fast', displayName: 'Fast', efforts: [], source: 'manual' }]
}

function seedStore(overrides: Record<string, unknown> = {}): void {
  usePairStore.setState({
    providers: [providerStub],
    loadAvailableModels: async () => undefined,
    createPair: async () => undefined,
    assignTask: async () => undefined,
    restoringSpec: null,
    setRestoringSpec: () => undefined,
    isLoading: false,
    error: null,
    modelsError: null,
    ...overrides
  } as never)
}

function makePair(overrides: Partial<Pair> = {}): Pair {
  return {
    id: 'pair-skills',
    name: 'Skills Pair',
    directory: '/repo',
    createdAt: 1_000,
    status: 'Finished',
    iterations: 1,
    maxIterations: 0,
    spec: 'some task',
    mentorProvider: 'grok',
    mentorModel: 'grok:fast',
    executorProvider: 'grok',
    executorModel: 'grok:fast',
    messages: [],
    mentorActivity: {
      phase: 'idle',
      label: 'Mentor idle',
      startedAt: 1_000,
      updatedAt: 1_000,
      outputLineCount: 0
    },
    executorActivity: {
      phase: 'idle',
      label: 'Executor idle',
      startedAt: 1_000,
      updatedAt: 1_000,
      outputLineCount: 0
    },
    modifiedFiles: [],
    gitTracking: { available: false },
    automationMode: 'full-auto',
    turn: 'mentor',
    runCount: 1,
    runHistory: [],
    currentRunStartedAt: 1_000,
    ...overrides
  }
}

function makePreset(overrides: Partial<PairPreset> = {}): PairPreset {
  return {
    id: 'custom',
    name: 'Custom',
    description: 'a preset',
    icon: 'Sparkles',
    mentorPromptTemplate: 'TASK:\n{task}',
    executorPromptTemplate: 'execute',
    recommendedSkills: [],
    pauseOnIteration: 0,
    ...overrides
  }
}

function setLocale(): void {
  void i18n.changeLanguage('en')
}

function wrap(node: React.ReactNode): React.ReactNode {
  return <I18nextProvider i18n={i18n}>{node}</I18nextProvider>
}

function skillInsertion(name: string): string {
  return `${i18n.t('modals.loadSkill', { name: `/${name}` })} `
}

async function openSkillPicker(): Promise<void> {
  fireEvent.click(screen.getByRole('button', { name: 'Add skill' }))
  await screen.findByText('code-review')
}

afterEach(() => {
  cleanup()
  skillBody = 'THE SKILL BODY'
  skillReadFails = false
  state.repo = mockRepoState.emptyRepo
})

test('CreatePairModal: picking a skill inserts its /name token and restores the caret', async () => {
  setLocale()
  state.repo = mockRepoState.emptyRepo
  seedStore()
  render(wrap(<CreatePairModal isOpen onClose={() => undefined} />))

  fireEvent.change(screen.getByTestId('pair-name-input'), { target: { value: 'Pair' } })
  fireEvent.change(screen.getByTestId('pair-directory-input'), { target: { value: '/repo' } })
  fireEvent.blur(screen.getByTestId('pair-directory-input'))
  const spec = (await screen.findByTestId('pair-task-spec')) as HTMLTextAreaElement
  fireEvent.change(spec, { target: { value: 'hello world' } })
  spec.setSelectionRange(5, 5)

  await openSkillPicker()
  fireEvent.click(screen.getByRole('option', { name: /code-review/ }))

  const insertion = skillInsertion('code-review')
  await waitFor(() =>
    assert.equal(spec.value, `hello${insertion} world`, 'the /name token lands at the caret')
  )
  await waitFor(() =>
    assert.equal(spec.selectionStart, 5 + insertion.length, 'the caret follows the insertion')
  )
})

test('CreatePairModal: a skill whose body cannot be read is not inserted', async () => {
  setLocale()
  state.repo = mockRepoState.emptyRepo
  seedStore()
  render(wrap(<CreatePairModal isOpen onClose={() => undefined} />))

  fireEvent.change(screen.getByTestId('pair-directory-input'), { target: { value: '/repo' } })
  fireEvent.blur(screen.getByTestId('pair-directory-input'))
  const spec = (await screen.findByTestId('pair-task-spec')) as HTMLTextAreaElement
  fireEvent.change(spec, { target: { value: 'do it' } })
  skillReadFails = true

  await openSkillPicker()
  fireEvent.click(screen.getByRole('option', { name: /code-review/ }))

  await waitFor(() => assert.ok(!screen.queryByRole('listbox'), 'menu closed'))
  assert.equal(spec.value, 'do it')
})

test('CreatePairModal: the submitted spec inlines the picked skill body', async () => {
  setLocale()
  state.repo = mockRepoState.emptyRepo
  skillBody = 'THE SKILL BODY'
  const created: Array<Record<string, unknown>> = []
  seedStore({
    createPair: async (input: Record<string, unknown>) => {
      created.push(input)
    }
  })
  render(wrap(<CreatePairModal isOpen onClose={() => undefined} />))

  fireEvent.change(screen.getByTestId('pair-name-input'), { target: { value: 'Pair' } })
  fireEvent.change(screen.getByTestId('pair-directory-input'), { target: { value: '/repo' } })
  fireEvent.blur(screen.getByTestId('pair-directory-input'))
  const spec = (await screen.findByTestId('pair-task-spec')) as HTMLTextAreaElement
  fireEvent.change(spec, { target: { value: 'do the thing' } })

  await openSkillPicker()
  fireEvent.click(screen.getByRole('option', { name: /code-review/ }))
  await waitFor(() => assert.match(spec.value, /\/code-review/))

  fireEvent.click(screen.getByTestId('pair-submit-btn'))
  await waitFor(() => assert.equal(created.length, 1))
  const finalSpec = String(created[0].spec)
  assert.match(finalSpec, /--- SKILLS LOADED ---/)
  assert.match(finalSpec, /## \/code-review/)
  assert.match(finalSpec, /Reviews a diff/)
  assert.match(finalSpec, /THE SKILL BODY/)
  assert.match(finalSpec, /--- TASK ---/)
  assert.match(finalSpec, /do the thing/)
})

test('AssignTaskModal: picking a skill inserts its /name token and the body reaches the spec', async () => {
  setLocale()
  state.repo = mockRepoState.emptyRepo
  const assigned: Array<unknown[]> = []
  seedStore({
    assignTask: async (...args: unknown[]) => {
      assigned.push(args)
    }
  })
  render(wrap(<AssignTaskModal pair={makePair()} isOpen onClose={() => undefined} />))

  const spec = screen.getByTestId('assign-task-spec') as HTMLTextAreaElement
  fireEvent.change(spec, { target: { value: 'do the thing' } })

  await openSkillPicker()
  fireEvent.click(screen.getByRole('option', { name: /code-review/ }))
  const insertion = skillInsertion('code-review')
  await waitFor(() => assert.match(spec.value, /\/code-review/))
  assert.equal(spec.value, `do the thing${insertion}`)

  fireEvent.click(screen.getByTestId('assign-submit-btn'))
  await waitFor(() => assert.equal(assigned.length, 1))
  const finalSpec = String(assigned[0][1])
  assert.match(finalSpec, /--- SKILLS LOADED ---/)
  assert.match(finalSpec, /THE SKILL BODY/)
})

test('AssignTaskModal: the skill and file buttons sit in a row below the spec field', () => {
  setLocale()
  state.repo = mockRepoState.emptyRepo
  seedStore()
  render(wrap(<AssignTaskModal pair={makePair()} isOpen onClose={() => undefined} />))

  const spec = screen.getByTestId('assign-task-spec')
  const addSkill = screen.getByRole('button', { name: 'Add skill' })
  const group = spec.parentElement as HTMLElement
  assert.ok(group.contains(addSkill), 'the buttons belong to the spec field group')
  assert.ok(
    !group.querySelector('[class*="absolute"]'),
    'the buttons must not float over the field'
  )
  assert.ok(
    spec.compareDocumentPosition(addSkill) & Node.DOCUMENT_POSITION_FOLLOWING,
    'the buttons must sit below the textarea, not over it'
  )
})

test('PresetHintBar: pauses without skills render no dangling separator', () => {
  setLocale()
  render(wrap(<PresetHintBar preset={makePreset({ pauseOnIteration: 3 })} />))

  const hint = screen.getByText('Auto-pause at iteration 3')
  assert.equal(hint.textContent, 'Auto-pause at iteration 3')
})

test('PresetHintBar: skills and pause join with a middle dot', () => {
  setLocale()
  render(
    wrap(
      <PresetHintBar
        preset={makePreset({ recommendedSkills: ['alpha', 'beta'], pauseOnIteration: 3 })}
      />
    )
  )

  const hint = screen.getByText(/Skills: alpha, beta/)
  assert.equal(hint.textContent, 'Skills: alpha, beta · Auto-pause at iteration 3')
})
