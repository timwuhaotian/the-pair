import React, { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Check,
  ChevronDown,
  CloudUpload,
  GitBranch,
  GitCommitHorizontal,
  Loader2,
  Pause,
  Play,
  SlidersHorizontal,
  Zap
} from 'lucide-react'
import { cn, extractErrorMessage } from '../lib/utils'
import { fieldInput, hoverTint } from '../lib/ui'
import { verdictTone } from '../lib/acceptanceTone'
import { getModelByQualifiedId } from '../lib/providerResolution'
import { usePairStore, type Message, type Pair } from '../store/usePairStore'
import type { ModelPrice, TurnTokenUsage } from '../types'
import { TaskHistoryPanel } from './TaskHistoryPanel'
import { TimelinePanel, TimelineActions } from './TimelinePanel'
import { ErrorDetailPanel } from './ErrorDetailPanel'
import { IterationProgress } from './IterationProgress'
import { GlassButton } from './ui/GlassButton'
import { Chip } from './ui/Chip'
import { buildTimeline } from '../lib/timeline'
import { dropDuplicatedLocalTurnCards } from '../lib/consoleMessages'
import { isPairActive, isPairBusy } from '../lib/pairStatus'
import { isAgentExecuting } from '../lib/helpers'
import { modifierLabel, shiftLabel } from '../lib/shortcuts'
import { ModelPicker } from './ModelPicker'
import { InspectorSection } from './inspector/InspectorSection'
import { InlineDiff } from './inspector/InlineDiff'
import { buildTimelineSource, resolveViewingRun } from './consoleView'

interface PairOperationsPanelProps {
  pair: Pair
  onPause: () => Promise<void>
  onResume: () => Promise<void>
  onRestoreTask: (spec: string, mentorModel: string, executorModel: string) => void
  className?: string
}

function fileStatusTone(status: string): string {
  if (status === 'A') return 'state-done'
  if (status === 'M') return 'state-running'
  if (status === 'D') return 'state-error'
  if (status === 'R') return 'text-muted-foreground'
  return 'text-muted-foreground-faint'
}

interface ModifiedFile {
  path: string
  displayPath: string
  status: string
}

function ModifiedFileRow({
  file,
  expanded,
  diff,
  loading,
  error,
  onToggle,
  onRetry
}: {
  file: ModifiedFile
  expanded: boolean
  diff: string | null
  loading: boolean
  error: string | null
  onToggle: () => void
  onRetry: () => void
}): React.ReactNode {
  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        aria-controls={expanded ? `ops-file-diff-${file.path}` : undefined}
        data-testid={`ops-file-row-${file.path}`}
        title={file.path}
        className={cn(
          'flex w-full cursor-pointer items-baseline gap-2 px-2 py-1.5 text-left font-mono text-[11px] text-muted-foreground transition-colors',
          hoverTint
        )}
      >
        <ChevronDown
          size={10}
          aria-hidden
          className={cn(
            'shrink-0 translate-y-px text-muted-foreground-faint transition-transform duration-150',
            !expanded && '-rotate-90'
          )}
        />
        <span className={cn('shrink-0 tabular-nums w-[1ch]', fileStatusTone(file.status))}>
          {file.status === '??' ? '?' : file.status}
        </span>
        <span className="min-w-0 flex-1 truncate" title={file.displayPath}>
          {file.displayPath}
        </span>
      </button>
      {expanded && (
        <div
          id={`ops-file-diff-${file.path}`}
          data-testid={`ops-file-diff-${file.path}`}
          className="border-t border-border/40 bg-background/40 max-h-[320px] overflow-auto scrollbar-thin"
        >
          <InlineDiff diff={diff} loading={loading} error={error} onRetry={onRetry} />
        </div>
      )}
    </div>
  )
}

// ── Usage (migration decision #16) ─────────────────────────────────────
// Per-agent CPU/memory sampling died with the agent-CLI layer: a turn is now an
// HTTP stream, so what an agent costs is tokens, latency and money.

interface UsageTotals {
  inputTokens: number
  outputTokens: number
}

/**
 * One turn lands in `messages` twice: the renderer commits its live turn card
 * (`turn-<role>-iter<N>`) and then appends the backend's own message for that
 * same turn. Shared with console/timeline via `dropDuplicatedLocalTurnCards`
 * so all three surfaces bill one turn once; the backend's message wins.
 */
const dropDuplicatedTurns = dropDuplicatedLocalTurnCards

/** Tokens one role reported across a run's messages. */
function sumUsage(
  messages: ReadonlyArray<Pick<Message, 'from' | 'tokenUsage'>>,
  role: 'mentor' | 'executor'
): UsageTotals {
  return messages.reduce<UsageTotals>(
    (totals, message) =>
      message.from === role
        ? {
            inputTokens: totals.inputTokens + (message.tokenUsage?.inputTokens ?? 0),
            outputTokens: totals.outputTokens + (message.tokenUsage?.outputTokens ?? 0)
          }
        : totals,
    { inputTokens: 0, outputTokens: 0 }
  )
}

/** One turn reports one usage event (the harness folds its tool loop into it),
 *  so the turns that reported usage are the requests the run made. */
function countUsageRequests(
  messages: ReadonlyArray<Pick<Message, 'from' | 'tokenUsage'>>,
  role: 'mentor' | 'executor'
): number {
  return messages.filter((message) => message.from === role && message.tokenUsage).length
}

/** USD estimate from the registry's static per-million prices. `null` when the
 *  model carries no price — the panel shows a dash instead of guessing (#17). */
function estimateCost(price: ModelPrice | undefined, totals: UsageTotals): number | null {
  if (!price) return null
  return (
    (totals.inputTokens / 1_000_000) * price.inputPerMillion +
    (totals.outputTokens / 1_000_000) * price.outputPerMillion
  )
}

/**
 * Tokens of the last turn this role completed. The pair's own aggregate
 * (`mentorTokenUsage`) is not it: the broker only writes `AgentState.tokenUsage`
 * on the mock path, so on the direct connection that aggregate stays empty and
 * the row would never show a number. The message the backend published for the
 * turn carries the usage it reported.
 */
function lastTurnUsage(
  messages: ReadonlyArray<Pick<Message, 'from' | 'tokenUsage'>>,
  role: 'mentor' | 'executor'
): TurnTokenUsage | undefined {
  return [...messages].reverse().find((message) => message.from === role)?.tokenUsage
}

function formatTokens(count: number): string {
  return count.toLocaleString()
}

/** Section-header badge stays short, never a full digit string. */
function formatCompactTokens(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}k`
  return count.toString()
}

function formatCost(usd: number): string {
  return `$${usd < 1 ? usd.toFixed(4) : usd.toFixed(2)}`
}

function formatAge(seconds: number): string {
  if (seconds < 60) return `${seconds}s`
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`
  return `${Math.floor(seconds / 3600)}h`
}

/**
 * Age of the last streamed line — the only latency/progress signal a turn
 * leaves behind. Ticks on its own so the clock only runs while the section is
 * open (it is collapsed by default).
 */
function LastOutputAge({ timestamp }: { timestamp?: number }): React.ReactNode {
  const { t } = useTranslation()
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!timestamp) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [timestamp])
  if (!timestamp) return '—'
  const seconds = Math.max(0, Math.floor((now - timestamp) / 1000))
  return t('pair.usageAgo', { value: formatAge(seconds) })
}

interface UsageRow {
  role: 'mentor' | 'executor'
  /** The model the run actually talked to — a queued model is the next run's. */
  model: string
  /** Tokens of the turn that just ended. */
  turn?: TurnTokenUsage
  /** Whether this role's turn is streaming right now. */
  inFlight: boolean
  totals: UsageTotals
  requests: number
  lastOutputAt?: number
  cost: number | null
}

function UsageRoleRow({ row }: { row: UsageRow }): React.ReactNode {
  const { t } = useTranslation()
  const turn = row.turn

  return (
    <div className="space-y-1 px-2 py-1.5" data-testid={`ops-usage-${row.role}`}>
      <div className="flex items-center gap-1.5">
        <Chip tone={row.role}>{t(`common.${row.role}`)}</Chip>
        <span
          className="min-w-0 flex-1 truncate font-mono text-[10px] text-muted-foreground-faint"
          title={row.model}
        >
          {row.model}
        </span>
        {row.inFlight && (
          <Chip tone="running" className="tty-blink">
            {t('pair.usageLive')}
          </Chip>
        )}
      </div>
      <dl className="grid grid-cols-[4.5rem_1fr] gap-x-2 gap-y-0.5 text-[11px]">
        <dt className="text-muted-foreground">{t('pair.usageTurn')}</dt>
        <dd className="tabular-nums text-foreground/85">
          {turn
            ? t('pair.usageTokens', {
                input: formatTokens(turn.inputTokens ?? 0),
                output: formatTokens(turn.outputTokens)
              })
            : '—'}
        </dd>
        <dt className="text-muted-foreground">{t('pair.usageRun')}</dt>
        <dd className="tabular-nums text-foreground/85">
          {t('pair.usageTokens', {
            input: formatTokens(row.totals.inputTokens),
            output: formatTokens(row.totals.outputTokens)
          })}
        </dd>
        <dt className="text-muted-foreground">{t('pair.usageCost')}</dt>
        <dd className="tabular-nums text-foreground/85">
          {row.cost === null ? '—' : t('pair.usageCostEstimate', { value: formatCost(row.cost) })}
        </dd>
        <dt className="text-muted-foreground">{t('pair.usageRequests')}</dt>
        <dd className="tabular-nums text-foreground/85">{row.requests}</dd>
        <dt className="text-muted-foreground">{t('pair.usageLastOutput')}</dt>
        <dd className="tabular-nums text-foreground/85">
          <LastOutputAge timestamp={row.lastOutputAt} />
        </dd>
      </dl>
    </div>
  )
}

function PairOperationsPanel({
  pair,
  onPause,
  onResume,
  onRestoreTask,
  className
}: PairOperationsPanelProps): React.ReactNode {
  const { t } = useTranslation()
  const retryTurn = usePairStore((s) => s.retryTurn)
  const setPairSyncError = usePairStore((s) => s.setPairSyncError)
  // Pair-scoped loading gives per-pair mutual exclusion: another pair's
  // control call never disables this inspector.
  const isStoreBusy = usePairStore((s) => s.loadingPairs.includes(pair.id))
  const viewingRunId = usePairStore((s) => s.viewingRunId)
  const setViewingRunId = usePairStore((s) => s.setViewingRunId)
  const providers = usePairStore((s) => s.providers)
  const updatePairModels = usePairStore((s) => s.updatePairModels)

  // Expanded file with its cached diff. One open at a time keeps the inspector
  // compact; the diff cache survives toggling so re-opening is instant.
  const [expandedPath, setExpandedPath] = useState<string | null>(null)
  const [diffCache, setDiffCache] = useState<Record<string, string>>({})
  const [diffErrorCache, setDiffErrorCache] = useState<Record<string, string>>({})
  const [diffLoadingPath, setDiffLoadingPath] = useState<string | null>(null)
  // Monotonic token so a slow diff for an earlier file can't render under a later file.
  const diffRequestRef = useRef(0)
  useEffect(() => {
    diffRequestRef.current += 1
    setExpandedPath(null)
    setDiffCache({})
    setDiffErrorCache({})
    setDiffLoadingPath(null)
  }, [pair.id, pair.directory, pair.gitTracking.baseline, pair.modifiedFiles])
  const [isRetrying, setIsRetrying] = useState(false)
  const [retryError, setRetryError] = useState<string | null>(null)

  // Commit + push state for the Modified Files section. Statuses auto-clear
  // like saveStatus so a stale "committed abc123" doesn't linger next run.
  const [commitMessage, setCommitMessage] = useState('')
  const [commitStatus, setCommitStatus] = useState<'idle' | 'committing' | 'success' | 'error'>(
    'idle'
  )
  const [commitDetail, setCommitDetail] = useState<string | null>(null)
  const [pushStatus, setPushStatus] = useState<'idle' | 'pushing' | 'success' | 'error'>('idle')
  const [pushDetail, setPushDetail] = useState<string | null>(null)
  const commitStatusRef = useRef(commitStatus)
  commitStatusRef.current = commitStatus
  const pushStatusRef = useRef(pushStatus)
  pushStatusRef.current = pushStatus

  const pushBranch = pair.worktreeBranch ?? pair.branch ?? null
  const hasChanges = pair.gitTracking.available && pair.modifiedFiles.length > 0
  // The tracked file list only refreshes while the pair runs, so after a
  // manual commit the panel still shows the old files. The commit controls
  // stay disabled until the backend sends a fresh list.
  const [awaitingFreshList, setAwaitingFreshList] = useState(false)
  useEffect(() => {
    setAwaitingFreshList(false)
  }, [pair.modifiedFiles])
  // Machine-generated commit subject: it lands in the user's git history, so
  // it stays English and locale-independent.
  const defaultCommitMessage = `the-pair: commit ${pair.modifiedFiles.length} file${
    pair.modifiedFiles.length === 1 ? '' : 's'
  }`

  const handleCommit = async (): Promise<void> => {
    if (commitStatus === 'committing' || !hasChanges) return
    const message = commitMessage.trim() || defaultCommitMessage
    setCommitStatus('committing')
    setCommitDetail(null)
    try {
      const outcome = await window.api.repo.commitChanges(pair.directory, message)
      setCommitDetail(t('pair.committed', { sha: outcome.sha }))
      setCommitStatus('success')
      setCommitMessage('')
      setAwaitingFreshList(true)
    } catch (err) {
      setCommitDetail(extractErrorMessage(err, t('pair.commitFailed')))
      setCommitStatus('error')
    }
  }

  const handlePush = async (): Promise<void> => {
    if (pushStatus === 'pushing' || !pushBranch) return
    setPushStatus('pushing')
    setPushDetail(null)
    try {
      const outcome = await window.api.repo.pushChanges(pair.directory)
      setPushDetail(
        outcome.upToDate
          ? t('pair.pushedUpToDate', { branch: outcome.branch })
          : t('pair.pushed', { branch: outcome.branch })
      )
      setPushStatus('success')
    } catch (err) {
      setPushDetail(extractErrorMessage(err, t('pair.pushFailed')))
      setPushStatus('error')
    }
  }

  useEffect(() => {
    if (commitStatus !== 'success' && commitStatus !== 'error') return
    const timer = setTimeout(() => {
      if (commitStatusRef.current === 'success' || commitStatusRef.current === 'error') {
        setCommitStatus('idle')
        setCommitDetail(null)
      }
    }, 4000)
    return () => clearTimeout(timer)
  }, [commitStatus])

  useEffect(() => {
    if (pushStatus !== 'success' && pushStatus !== 'error') return
    const timer = setTimeout(() => {
      if (pushStatusRef.current === 'success' || pushStatusRef.current === 'error') {
        setPushStatus('idle')
        setPushDetail(null)
      }
    }, 4000)
    return () => clearTimeout(timer)
  }, [pushStatus])

  const effectiveMentorModel = pair.pendingMentorModel ?? pair.mentorModel
  const effectiveExecutorModel = pair.pendingExecutorModel ?? pair.executorModel
  const [panelMentorModel, setPanelMentorModel] = useState(effectiveMentorModel)
  const [panelExecutorModel, setPanelExecutorModel] = useState(effectiveExecutorModel)
  const [panelMentorEffort, setPanelMentorEffort] = useState<string | undefined>(
    pair.mentorReasoningEffort
  )
  const [panelExecutorEffort, setPanelExecutorEffort] = useState<string | undefined>(
    pair.executorReasoningEffort
  )
  // Picking the same model under another endpoint changes no id, but it is
  // still a change to save: the backend moves the role when the update lands.
  const [endpointRepicked, setEndpointRepicked] = useState(false)
  const pickMentorModel = (modelId: string): void => {
    setPanelMentorModel(modelId)
    setEndpointRepicked(true)
  }
  const pickExecutorModel = (modelId: string): void => {
    setPanelExecutorModel(modelId)
    setEndpointRepicked(true)
  }
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle')
  const saveStatusRef = useRef(saveStatus)
  saveStatusRef.current = saveStatus

  // Re-sync local panel state when the pair's effective models change externally
  // (e.g., from another component or after a successful server-side update).
  useEffect(() => {
    setPanelMentorModel(effectiveMentorModel)
    setPanelExecutorModel(effectiveExecutorModel)
    setPanelMentorEffort(pair.mentorReasoningEffort)
    setPanelExecutorEffort(pair.executorReasoningEffort)
  }, [
    effectiveMentorModel,
    effectiveExecutorModel,
    pair.mentorReasoningEffort,
    pair.executorReasoningEffort
  ])

  const modelsChanged =
    endpointRepicked ||
    panelMentorModel !== effectiveMentorModel ||
    panelExecutorModel !== effectiveExecutorModel ||
    panelMentorEffort !== pair.mentorReasoningEffort ||
    panelExecutorEffort !== pair.executorReasoningEffort

  const handleSaveModels = async (): Promise<void> => {
    setSaveStatus('saving')
    try {
      await updatePairModels(pair.id, {
        mentorModel: panelMentorModel,
        executorModel: panelExecutorModel,
        mentorReasoningEffort: panelMentorEffort,
        executorReasoningEffort: panelExecutorEffort
      })
      setEndpointRepicked(false)
      setSaveStatus('success')
    } catch {
      setSaveStatus('error')
    }
  }

  useEffect(() => {
    if (saveStatus === 'success' || saveStatus === 'error') {
      const timer = setTimeout(() => {
        if (saveStatusRef.current === 'success' || saveStatusRef.current === 'error') {
          setSaveStatus('idle')
        }
      }, 2500)
      return () => clearTimeout(timer)
    }
  }, [saveStatus])

  // An id that isn't in this pair's history is treated as "live".
  const viewingRun = resolveViewingRun(pair.runHistory, viewingRunId)

  // Usage follows the run on screen: the live run, or the archived one being
  // viewed. Turn tokens only exist live, so an archive shows its totals only.
  const rawUsageMessages = viewingRun?.messages ?? pair.messages
  // A turn the renderer committed and the backend then reported is one turn,
  // not two: summing the raw list would bill every turn twice. The transcript
  // keeps its identity across state events that didn't change it, so these
  // passes over it run only when it did.
  const usageMessages = React.useMemo(
    () => dropDuplicatedTurns(rawUsageMessages),
    [rawUsageMessages]
  )
  const usageByRole = React.useMemo(() => {
    const aggregate = (role: 'mentor' | 'executor') => ({
      totals: sumUsage(usageMessages, role),
      turn: lastTurnUsage(usageMessages, role),
      requests: countUsageRequests(usageMessages, role)
    })
    return { mentor: aggregate('mentor'), executor: aggregate('executor') }
  }, [usageMessages])
  const usageRowModels = {
    mentor: viewingRun?.mentorModel ?? pair.mentorModel,
    executor: viewingRun?.executorModel ?? pair.executorModel
  }
  const usageRows: UsageRow[] = (['mentor', 'executor'] as const).map((role) => {
    const totals = usageByRole[role].totals
    const turn = viewingRun ? undefined : usageByRole[role].turn
    const lastOutputAt = viewingRun
      ? undefined
      : role === 'mentor'
        ? pair.mentorActivity.lastOutputAt
        : pair.executorActivity.lastOutputAt
    return {
      role,
      model: usageRowModels[role],
      turn,
      inFlight:
        !viewingRun &&
        (role === 'mentor'
          ? isAgentExecuting(pair.mentorActivity.phase)
          : isAgentExecuting(pair.executorActivity.phase)),
      totals,
      requests: usageByRole[role].requests,
      lastOutputAt,
      cost: estimateCost(getModelByQualifiedId(providers, usageRowModels[role])?.price, totals)
    }
  })
  const usageTotal = usageRows.reduce<UsageTotals>(
    (totals, row) => ({
      inputTokens: totals.inputTokens + row.totals.inputTokens,
      outputTokens: totals.outputTokens + row.totals.outputTokens
    }),
    { inputTokens: 0, outputTokens: 0 }
  )
  // One role without a price makes the whole estimate unverifiable, so the
  // total degrades to a dash rather than under-reporting the spend.
  const usageTotalCost = usageRows.some((row) => row.cost === null)
    ? null
    : usageRows.reduce((sum, row) => sum + (row.cost ?? 0), 0)
  const hasUsage =
    usageTotal.inputTokens + usageTotal.outputTokens > 0 ||
    usageRows.some((row) => row.turn !== undefined)

  // Depend on the fields the timeline reads, not the pair object, which is new
  // on every state event while the pair runs.
  const {
    name: pairName,
    spec: pairSpec,
    mentorModel: liveMentorModel,
    executorModel: liveExecutorModel,
    status: pairStatus,
    messages: pairMessages,
    latestAcceptance,
    modifiedFiles,
    currentRunStartedAt,
    currentRunFinishedAt
  } = pair
  const timelineData = React.useMemo(() => {
    // Archived runs map their own dates/status explicitly — never the live run's.
    const source = buildTimelineSource(
      {
        name: pairName,
        spec: pairSpec,
        mentorModel: liveMentorModel,
        executorModel: liveExecutorModel,
        status: pairStatus,
        messages: pairMessages,
        latestAcceptance,
        modifiedFiles,
        currentRunStartedAt,
        currentRunFinishedAt
      },
      viewingRun
    )
    const messages = source.messages
    if (messages.length === 0) return null
    return buildTimeline(
      messages.map((m) => ({
        id: m.id,
        timestamp: m.timestamp,
        from: m.from,
        to: m.to,
        type: m.type,
        content: m.content,
        iteration: m.iteration,
        tokenUsage: m.tokenUsage
      })),
      source
    )
  }, [
    pairName,
    pairSpec,
    liveMentorModel,
    liveExecutorModel,
    pairStatus,
    pairMessages,
    latestAcceptance,
    modifiedFiles,
    currentRunStartedAt,
    currentRunFinishedAt,
    viewingRun
  ])

  const reviewReason =
    pair.status === 'Paused' || pair.status === 'Awaiting Human Review'
      ? (pair.pauseMessage ??
        pair.mentorActivity.detail ??
        pair.executorActivity.detail ??
        pair.currentTurnCard?.content ??
        (pair.status === 'Awaiting Human Review' ? t('pair.humanReview') : t('common.paused')))
      : null

  const canPause = isPairActive(pair.status)
  const handleRetryTurn = async (): Promise<void> => {
    if (isRetrying) return
    setIsRetrying(true)
    setRetryError(null)
    try {
      await retryTurn(pair.id)
    } catch (error) {
      setRetryError(extractErrorMessage(error, t('pair.retryFailed')))
    } finally {
      setIsRetrying(false)
    }
  }

  const fetchDiff = (file: ModifiedFile): void => {
    if (diffCache[file.path] || diffLoadingPath === file.path) return
    setDiffErrorCache((prev) => {
      if (!prev[file.path]) return prev
      const next = { ...prev }
      delete next[file.path]
      return next
    })
    const requestId = ++diffRequestRef.current
    setDiffLoadingPath(file.path)
    void window.api.repo
      .getFileDiff(pair.directory, file.path, file.status, pair.gitTracking.baseline)
      .then((diff) => {
        if (requestId !== diffRequestRef.current) return
        setDiffCache((prev) => ({ ...prev, [file.path]: diff }))
      })
      .catch((err: unknown) => {
        if (requestId !== diffRequestRef.current) return
        setDiffErrorCache((prev) => ({
          ...prev,
          [file.path]: err instanceof Error ? err.message : t('pair.failedToLoadDiff')
        }))
      })
      .finally(() => {
        if (requestId === diffRequestRef.current) setDiffLoadingPath(null)
      })
  }

  const handleToggleFile = (file: ModifiedFile): void => {
    if (expandedPath === file.path) {
      setExpandedPath(null)
      return
    }
    setExpandedPath(file.path)
    fetchDiff(file)
  }

  const formatRunStamp = (ts?: number): string => {
    if (!ts) return t('pair.stillActive')
    const d = new Date(ts)
    return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
  }

  // "Still running" only while a turn can actually be in flight; a pair that
  // stopped (paused, waiting on a human, errored, idle) says so instead.
  const runStateText =
    pair.status === 'Paused'
      ? pair.currentRunFinishedAt
        ? `${t('common.paused')} ${formatRunStamp(pair.currentRunFinishedAt)}`
        : t('common.paused')
      : pair.currentRunFinishedAt
        ? `${t('pair.finishedAt', { date: formatRunStamp(pair.currentRunFinishedAt) })}`
        : isPairActive(pair.status)
          ? t('pair.stillRunning')
          : t(`status.${pair.status}`, { defaultValue: pair.status })

  const mentorIsExecuting = isAgentExecuting(pair.mentorActivity.phase)
  const executorIsExecuting = isAgentExecuting(pair.executorActivity.phase)
  const failedChecks = pair.latestAcceptance
    ? pair.latestAcceptance.checks.filter((c) => c.status === 'failed').length
    : 0

  return (
    <aside
      className={cn(
        'flex h-full flex-col gap-4 overflow-y-auto border-l border-border bg-background px-4 py-4 text-[13px] scrollbar-thin',
        className
      )}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        {pair.status === 'Paused' && (
          <GlassButton
            variant="secondary"
            size="sm"
            icon={<Play size={11} />}
            onClick={() => void onResume()}
            disabled={isStoreBusy}
            data-testid="ops-resume-btn"
          >
            {t('pair.resumePair')}
            <span className="ml-1 text-[10px] opacity-60">
              {modifierLabel}
              {shiftLabel}P
            </span>
          </GlassButton>
        )}
        {canPause && (
          <GlassButton
            variant="secondary"
            size="sm"
            icon={<Pause size={11} />}
            onClick={() => void onPause()}
            disabled={!canPause || isStoreBusy}
            data-testid="ops-pause-btn"
          >
            {t('pair.pausePair')}
            <span className="ml-1 text-[10px] opacity-60">{modifierLabel}P</span>
          </GlassButton>
        )}
        {pair.automationMode === 'full-auto' && (
          <Chip tone="running">
            <Zap size={10} aria-hidden />
            {t('pair.fullAuto')}
          </Chip>
        )}
      </div>

      {(pair.status === 'Paused' || pair.status === 'Awaiting Human Review') && reviewReason && (
        <div className="border-l-2 border-state-running pl-2 text-[11px] leading-relaxed">
          <div className="mb-0.5 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            {t('pair.pauseReason')}
          </div>
          <div className="whitespace-pre-wrap text-foreground/80 [overflow-wrap:anywhere]">
            {reviewReason}
          </div>
        </div>
      )}

      {pair.handoffError && (
        <ErrorDetailPanel
          error={pair.handoffError}
          onRetry={() => void handleRetryTurn()}
          isRetrying={isRetrying}
        />
      )}

      {pair.syncError && <ErrorDetailPanel error={pair.syncError} />}

      {pair.status === 'Error' && (
        <ErrorDetailPanel
          error={
            (pair.mentorActivity.phase === 'error' ? pair.mentorActivity.detail : null) ??
            (pair.executorActivity.phase === 'error' ? pair.executorActivity.detail : null) ??
            t('errors.agentError')
          }
          onRetry={() => void handleRetryTurn()}
          isRetrying={isRetrying}
        />
      )}

      {retryError && (
        <div
          role="alert"
          data-testid="ops-retry-error"
          className="border-l-2 border-state-error pl-2 text-[11px] leading-relaxed state-error [overflow-wrap:anywhere]"
        >
          ✗ {retryError}
        </div>
      )}

      {pair.latestAcceptance && (
        <InspectorSection
          id="acceptance"
          label={t('pair.latestAcceptance')}
          defaultOpen={false}
          badge={
            pair.latestAcceptance.verdict && (
              <Chip tone={verdictTone(pair.latestAcceptance.verdict.verdict)}>
                {t(`console.verdict.${pair.latestAcceptance.verdict.verdict}`, {
                  defaultValue: pair.latestAcceptance.verdict.verdict
                })}
              </Chip>
            )
          }
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <Chip>
              {t(`console.risk.${pair.latestAcceptance.risk}`, {
                defaultValue: pair.latestAcceptance.risk
              })}
            </Chip>
            <Chip tone={failedChecks > 0 ? 'error' : 'neutral'}>
              {t('pair.acceptanceFailedChecks', { count: failedChecks })}
            </Chip>
            {pair.latestAcceptance.error && <Chip tone="error">{t('pair.verdictError')}</Chip>}
          </div>
          <p className="text-foreground/80 leading-relaxed [overflow-wrap:anywhere]">
            {pair.latestAcceptance.summary}
          </p>
        </InspectorSection>
      )}

      <InspectorSection
        id="models"
        label={t('common.models')}
        badge={
          (pair.pendingMentorModel || pair.pendingExecutorModel) && (
            <Chip tone="running">{t('panel.modelsQueuedBadge')}</Chip>
          )
        }
      >
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5">
              <Chip tone="mentor">{t('common.mentor')}</Chip>
              <span className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground-faint">
                {t('panel.modelsActiveBadge')}
              </span>
            </span>
            {mentorIsExecuting && <Chip tone="running">{t('common.active')}</Chip>}
          </div>
          <ModelPicker
            value={panelMentorModel}
            providers={providers}
            onChange={pickMentorModel}
            role="mentor"
            variant="inline"
            reasoningEffort={panelMentorEffort}
            onReasoningEffortChange={setPanelMentorEffort}
          />
          {pair.pendingMentorModel && (
            <div className="flex items-center gap-1.5 text-[11px]">
              <Chip tone="running">{t('panel.modelsQueuedBadge')}</Chip>
              <span
                className="min-w-0 truncate text-foreground/80"
                title={t('pair.nextTask', { model: pair.pendingMentorModel })}
              >
                {t('pair.nextTask', { model: pair.pendingMentorModel })}
              </span>
            </div>
          )}
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5">
              <Chip tone="executor">{t('common.executor')}</Chip>
              <span className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground-faint">
                {t('panel.modelsActiveBadge')}
              </span>
            </span>
            {executorIsExecuting && <Chip tone="running">{t('common.active')}</Chip>}
          </div>
          <ModelPicker
            value={panelExecutorModel}
            providers={providers}
            onChange={pickExecutorModel}
            role="executor"
            variant="inline"
            reasoningEffort={panelExecutorEffort}
            onReasoningEffortChange={setPanelExecutorEffort}
          />
          {pair.pendingExecutorModel && (
            <div className="flex items-center gap-1.5 text-[11px]">
              <Chip tone="running">{t('panel.modelsQueuedBadge')}</Chip>
              <span
                className="min-w-0 truncate text-foreground/80"
                title={t('pair.nextTask', { model: pair.pendingExecutorModel })}
              >
                {t('pair.nextTask', { model: pair.pendingExecutorModel })}
              </span>
            </div>
          )}
          {(modelsChanged || saveStatus === 'success' || saveStatus === 'error') && (
            <div className="flex flex-col gap-1">
              <div className="flex min-h-[28px] items-center gap-2">
                {saveStatus === 'success' ? (
                  <span className="flex items-center gap-1 text-[10px] font-semibold state-done animate-in fade-in">
                    <Check size={10} />
                    {isPairActive(pair.status) ? t('panel.savedQueued') : t('panel.saved')}
                  </span>
                ) : saveStatus === 'error' ? (
                  <span className="flex items-center gap-1 text-[10px] font-semibold state-error animate-in fade-in">
                    ✗ {t('panel.saveFailed')}
                  </span>
                ) : (
                  <GlassButton
                    variant="primary"
                    size="sm"
                    onClick={handleSaveModels}
                    disabled={isStoreBusy || saveStatus !== 'idle'}
                    icon={
                      saveStatus === 'saving' ? (
                        <Loader2 size={11} className="animate-spin" />
                      ) : (
                        <SlidersHorizontal size={11} />
                      )
                    }
                  >
                    {saveStatus === 'saving'
                      ? t('common.saving')
                      : isPairActive(pair.status)
                        ? t('panel.saveActionRunning')
                        : t('panel.saveActionIdle')}
                  </GlassButton>
                )}
              </div>
              {saveStatus === 'idle' && (
                <span className="text-[10px] text-muted-foreground-faint leading-snug [overflow-wrap:anywhere]">
                  {isPairActive(pair.status)
                    ? t('panel.modelsUpdateHintRunning')
                    : t('panel.modelsUpdateHintIdle')}
                </span>
              )}
            </div>
          )}
        </div>
      </InspectorSection>

      <InspectorSection
        id="run-state"
        label={t('pair.runState')}
        badge={<Chip>{t(`status.${pair.status}`, { defaultValue: pair.status })}</Chip>}
      >
        <div className="flex items-baseline justify-between">
          <span className="text-muted-foreground">{t('pair.run', { count: pair.runCount })}</span>
        </div>
        <div className="text-[10px] text-muted-foreground">
          {t('pair.started', { date: formatRunStamp(pair.currentRunStartedAt) })} · {runStateText}
        </div>
        <IterationProgress
          current={pair.iterations}
          max={pair.maxIterations}
          adaptiveBudget={pair.adaptiveBudget}
        />
      </InspectorSection>

      <InspectorSection
        id="usage"
        label={t('pair.usage')}
        defaultOpen={false}
        badge={
          hasUsage ? (
            <span className="shrink-0 tabular-nums text-[10px] text-muted-foreground">
              {formatCompactTokens(usageTotal.inputTokens + usageTotal.outputTokens)}
            </span>
          ) : undefined
        }
      >
        {!hasUsage ? (
          <div className="text-[11px] text-muted-foreground-faint">{t('pair.usageEmpty')}</div>
        ) : (
          <div className="shell-card divide-y divide-border/40 overflow-hidden">
            {usageRows.map((row) => (
              <UsageRoleRow key={row.role} row={row} />
            ))}
            <div
              className="flex items-baseline gap-2 px-2 py-1.5 text-[11px]"
              data-testid="ops-usage-total"
            >
              <span className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                {t('pair.usageTotal')}
              </span>
              <span className="ml-auto tabular-nums text-foreground/85">
                {t('pair.usageTokens', {
                  input: formatTokens(usageTotal.inputTokens),
                  output: formatTokens(usageTotal.outputTokens)
                })}
              </span>
              <span className="tabular-nums text-muted-foreground">
                {usageTotalCost === null
                  ? '—'
                  : t('pair.usageCostEstimate', { value: formatCost(usageTotalCost) })}
              </span>
            </div>
          </div>
        )}
      </InspectorSection>

      <InspectorSection
        id="files"
        label={t('pair.modifiedFiles')}
        badge={
          hasChanges ? (
            <span className="shrink-0 tabular-nums text-[10px] text-muted-foreground">
              {pair.modifiedFiles.length}
            </span>
          ) : undefined
        }
        actions={
          pushBranch && pair.gitTracking.available ? (
            <span
              className="inline-flex min-w-0 items-baseline gap-1 rounded-full border border-border px-2 py-px font-mono text-[10px] text-muted-foreground"
              title={t('pair.branchLabel', { branch: pushBranch })}
              data-testid="ops-branch-chip"
            >
              <GitBranch size={10} aria-hidden className="translate-y-px shrink-0" />
              <span className="truncate">{pushBranch}</span>
            </span>
          ) : undefined
        }
      >
        {!pair.gitTracking.available ? (
          <div className="text-[11px] state-running">{t('pair.gitUnavailable')}</div>
        ) : (
          <>
            {/* Commit + push come first: the action is the first thing in the
                block, not the last thing under the file list. */}
            <div className="flex flex-col gap-1.5">
              <div className="flex gap-1.5">
                <input
                  value={commitMessage}
                  onChange={(e) => setCommitMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') void handleCommit()
                  }}
                  placeholder={hasChanges ? defaultCommitMessage : t('pair.commitMessage')}
                  aria-label={t('pair.commitMessage')}
                  disabled={!hasChanges || commitStatus === 'committing' || awaitingFreshList}
                  data-testid="ops-commit-input"
                  className={cn(
                    fieldInput,
                    'min-h-[28px] min-w-0 flex-1 py-1 font-mono text-[11px]'
                  )}
                />
                <GlassButton
                  variant="secondary"
                  size="sm"
                  icon={
                    commitStatus === 'committing' ? (
                      <Loader2 size={11} className="animate-spin" />
                    ) : (
                      <GitCommitHorizontal size={11} />
                    )
                  }
                  onClick={() => void handleCommit()}
                  disabled={
                    !hasChanges ||
                    commitStatus === 'committing' ||
                    pushStatus === 'pushing' ||
                    awaitingFreshList
                  }
                  title={t('pair.commitActionHint')}
                  data-testid="ops-commit-btn"
                >
                  {t('pair.commit')}
                </GlassButton>
              </div>
              {commitDetail && (commitStatus === 'success' || commitStatus === 'error') && (
                <div
                  role={commitStatus === 'error' ? 'alert' : 'status'}
                  data-testid="ops-commit-detail"
                  className={cn(
                    'text-[10px] leading-relaxed [overflow-wrap:anywhere]',
                    commitStatus === 'success' ? 'state-done' : 'state-error'
                  )}
                >
                  {commitStatus === 'success' ? `✓ ${commitDetail}` : `✗ ${commitDetail}`}
                </div>
              )}
              {pushBranch && (
                <>
                  <GlassButton
                    variant="secondary"
                    size="sm"
                    icon={
                      pushStatus === 'pushing' ? (
                        <Loader2 size={11} className="animate-spin" />
                      ) : (
                        <CloudUpload size={11} />
                      )
                    }
                    onClick={() => void handlePush()}
                    disabled={pushStatus === 'pushing' || commitStatus === 'committing'}
                    title={t('pair.pushActionHint', { branch: pushBranch })}
                    data-testid="ops-push-btn"
                    className="self-start"
                  >
                    {t('pair.pushTo', { branch: pushBranch })}
                  </GlassButton>
                  {pushDetail && (pushStatus === 'success' || pushStatus === 'error') && (
                    <div
                      role={pushStatus === 'error' ? 'alert' : 'status'}
                      data-testid="ops-push-detail"
                      className={cn(
                        'text-[10px] leading-relaxed [overflow-wrap:anywhere]',
                        pushStatus === 'success' ? 'state-done' : 'state-error'
                      )}
                    >
                      {pushStatus === 'success' ? `✓ ${pushDetail}` : `✗ ${pushDetail}`}
                    </div>
                  )}
                </>
              )}
            </div>

            {pair.modifiedFiles.length === 0 ? (
              <div className="text-[11px] text-muted-foreground-faint">
                {t('pair.noModifiedFiles')}
              </div>
            ) : (
              <div className="shell-card divide-y divide-border/40 overflow-hidden">
                {pair.modifiedFiles.map((file) => (
                  <ModifiedFileRow
                    key={file.path}
                    file={file}
                    expanded={expandedPath === file.path}
                    diff={diffCache[file.path] ?? null}
                    loading={diffLoadingPath === file.path}
                    error={diffErrorCache[file.path] ?? null}
                    onToggle={() => handleToggleFile(file)}
                    onRetry={() => fetchDiff(file)}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </InspectorSection>

      {/* Restoring starts a new run, which would kill the one in progress. */}
      <InspectorSection
        id="history"
        label={t('pair.taskHistory')}
        defaultOpen={pair.runHistory.length > 0}
        badge={
          pair.runHistory.length > 0 ? (
            <span className="shrink-0 tabular-nums text-[10px] text-muted-foreground">
              {pair.runHistory.length}
            </span>
          ) : undefined
        }
      >
        <TaskHistoryPanel
          runHistory={pair.runHistory}
          viewingRunId={viewingRun?.id ?? null}
          onSelectTask={(runId) => setViewingRunId(runId)}
          onBackToCurrent={() => setViewingRunId(null)}
          onRestoreTask={(run) => onRestoreTask(run.spec, run.mentorModel, run.executorModel)}
          restoreDisabled={isPairBusy(pair.status)}
          bare
        />
      </InspectorSection>

      <InspectorSection
        id="timeline"
        label={t('pair.timeline')}
        defaultOpen={false}
        actions={
          timelineData ? (
            <TimelineActions
              timeline={timelineData}
              onError={(message) => setPairSyncError(pair.id, message)}
            />
          ) : undefined
        }
      >
        <TimelinePanel timeline={timelineData} bare />
      </InspectorSection>
    </aside>
  )
}

export default PairOperationsPanel
