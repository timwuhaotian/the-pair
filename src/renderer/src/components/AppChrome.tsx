import React, { useState, useEffect } from 'react'
import {
  ChevronLeft,
  Command,
  Eraser,
  GitBranch,
  Keyboard,
  Moon,
  Settings2,
  Sparkles,
  Sun,
  Volume2,
  VolumeX
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/utils'
import { Pair } from '../store/usePairStore'
import { StatusBadge } from './StatusBadge'
import { GlassButton } from './ui/GlassButton'
import { IconButton } from './ui/IconButton'
import { UpdateControls } from './UpdateControls'
import { LanguageSwitcher } from './LanguageSwitcher'
import { isPairBusy } from '../lib/pairStatus'
import { setMuted, isMuted } from '../lib/sound'
import { modifierLabel } from '../lib/shortcuts'
import { openExternalUrl } from '../lib/externalLinks'

interface AppChromeProps {
  selectedPair?: Pair | null
  readyModelCount: number
  totalModelCount: number
  modelsLoading?: boolean
  theme: 'light' | 'dark'
  onToggleTheme: () => void
  onNewTask: () => void
  onBack?: () => void
  onClearSession?: () => void
  onOpenSettings?: () => void
  onShowShortcuts?: () => void
  onOpenPalette?: () => void
}

function ChromeIconButton({
  onClick,
  title,
  children,
  testId
}: {
  onClick?: () => void
  title: string
  children: React.ReactNode
  testId?: string
}): React.ReactNode {
  return (
    <IconButton
      size="md"
      bordered
      onClick={onClick}
      aria-label={title}
      data-testid={testId}
      className="app-no-drag"
    >
      {children}
    </IconButton>
  )
}

export function AppChrome({
  selectedPair,
  readyModelCount,
  totalModelCount,
  modelsLoading = false,
  theme,
  onToggleTheme,
  onNewTask,
  onBack,
  onClearSession,
  onOpenSettings,
  onShowShortcuts,
  onOpenPalette
}: AppChromeProps): React.ReactNode {
  const { t } = useTranslation()
  const pairBusy = selectedPair ? isPairBusy(selectedPair.status) : false
  const hasMessages = (selectedPair?.messages.length ?? 0) > 0
  const canClearSession = Boolean(selectedPair) && !pairBusy && hasMessages
  const clearSessionTitle = !selectedPair
    ? undefined
    : pairBusy
      ? t('chrome.clearSessionDisabledBusy')
      : !hasMessages
        ? t('chrome.clearSessionDisabledEmpty')
        : t('chrome.clearSessionHint')
  const [soundMuted, setSoundMuted] = useState(isMuted())

  const toggleMute = (): void => {
    const next = !soundMuted
    setMuted(next)
    setSoundMuted(next)
  }

  const [appVersion, setAppVersion] = useState<string | null>(null)

  useEffect(() => {
    window.api?.config
      ?.getVersion?.()
      .then((v: string) => setAppVersion(v))
      .catch((e: Error) => {
        console.error('[AppChrome] getVersion error:', e)
      })
  }, [])

  return (
    <header className="app-chrome shrink-0">
      <div className="app-drag flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-2">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {selectedPair ? (
            <ChromeIconButton onClick={onBack} testId="chrome-back" title={t('common.back')}>
              <ChevronLeft size={14} />
            </ChromeIconButton>
          ) : (
            <span aria-hidden className="text-primary font-bold select-none">
              {'>_'}
            </span>
          )}

          <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <h1
              className="truncate text-[13px] font-semibold tracking-tight text-foreground"
              title={selectedPair?.name}
            >
              {selectedPair ? selectedPair.name : t('chrome.title')}
            </h1>
            {/* Version and byline belong to the app's home; inside a pair the
                row is the pair's own (name, status, branch, task). */}
            {!selectedPair && (
              <span className="font-mono text-[10px] tabular-nums text-muted-foreground-faint">
                v{appVersion ?? '…'}
              </span>
            )}
            {!selectedPair && (
              <a
                href="https://timwuhaotian.github.io/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={(event) => {
                  event.preventDefault()
                  void openExternalUrl(event.currentTarget.href).catch((error: unknown) => {
                    console.error('[AppChrome] Failed to open link:', error)
                  })
                }}
                className="app-no-drag text-[11px] text-muted-foreground-faint hover:text-foreground/80 transition-colors"
                title="timwuhaotian"
              >
                · by timwuhaotian
              </a>
            )}
            {selectedPair && (
              <StatusBadge
                status={selectedPair.status}
                stalled={
                  (selectedPair.turn === 'mentor' &&
                    selectedPair.mentorActivity.phase === 'stalled') ||
                  (selectedPair.turn === 'executor' &&
                    selectedPair.executorActivity.phase === 'stalled')
                }
              />
            )}
            {selectedPair && (selectedPair.worktreeBranch || selectedPair.branch) && (
              <span
                className="inline-flex items-baseline gap-1 rounded-full border border-border px-2 py-px font-mono text-[10px] text-muted-foreground"
                title={selectedPair.worktreePath}
                data-testid="chrome-branch-chip"
              >
                <GitBranch className="h-2.5 w-2.5 translate-y-px shrink-0" />
                <span className="truncate">
                  {selectedPair.worktreeBranch ?? selectedPair.branch}
                </span>
              </span>
            )}
            {(selectedPair?.pendingMentorModel || selectedPair?.pendingExecutorModel) && (
              <span className="inline-flex items-baseline gap-1 rounded-full border border-state-running/40 bg-state-running/12 px-2 py-px text-[10px] font-medium state-running">
                → {t('chrome.modelsQueued')}
              </span>
            )}
            <p
              className={cn(
                'mt-0.5 w-full min-w-0 truncate text-[12px] text-muted-foreground',
                'sm:mt-0 sm:w-auto sm:basis-auto'
              )}
              title={selectedPair?.spec || selectedPair?.directory}
            >
              {selectedPair
                ? selectedPair.spec || selectedPair.directory
                : modelsLoading && totalModelCount === 0
                  ? t('chrome.detectingModels')
                  : totalModelCount === 0
                    ? t('chrome.noModels')
                    : t('chrome.modelsReady', { ready: readyModelCount, total: totalModelCount })}
            </p>
          </div>
        </div>

        <div className="app-no-drag flex max-w-full min-w-0 flex-wrap items-center justify-end gap-1.5 overflow-x-auto">
          {!selectedPair && <UpdateControls />}

          {selectedPair && (
            <>
              <GlassButton
                variant="secondary"
                size="sm"
                onClick={onOpenSettings}
                icon={<Settings2 size={11} />}
                aria-label={t('modals.pairDefaults', { name: selectedPair.name })}
                title={t('modals.pairDefaults', { name: selectedPair.name })}
                data-testid="chrome-models"
              >
                <span className="hidden xl:inline">
                  {t('modals.pairDefaults', { name: selectedPair.name })}
                </span>
              </GlassButton>
              <GlassButton
                variant="secondary"
                size="sm"
                onClick={onClearSession}
                disabled={!canClearSession}
                aria-label={t('chrome.clearSession')}
                title={clearSessionTitle}
                icon={<Eraser size={11} />}
                data-testid="chrome-clear-session"
              >
                <span className="hidden xl:inline">{t('chrome.clearSession')}</span>
              </GlassButton>
              <GlassButton
                variant="primary"
                size="sm"
                onClick={onNewTask}
                disabled={pairBusy}
                title={
                  pairBusy
                    ? t('chrome.newTaskDisabledBusy')
                    : `${t('chrome.newTaskHint')} · ${modifierLabel}N`
                }
                aria-label={t('chrome.newTask')}
                icon={<Sparkles size={11} />}
                data-testid="chrome-new-task"
              >
                <span className="hidden xl:inline">{t('chrome.newTask')}</span>
              </GlassButton>
            </>
          )}

          {onOpenPalette && (
            <ChromeIconButton
              onClick={onOpenPalette}
              title={`${t('palette.title')} · ${modifierLabel}K`}
              testId="chrome-palette"
            >
              <Command size={13} />
            </ChromeIconButton>
          )}

          {onShowShortcuts && (
            <ChromeIconButton
              onClick={onShowShortcuts}
              title={`${t('shortcuts.title')} · ?`}
              testId="chrome-shortcuts"
            >
              <Keyboard size={13} />
            </ChromeIconButton>
          )}

          <ChromeIconButton
            onClick={toggleMute}
            title={soundMuted ? t('chrome.unmuteSounds') : t('chrome.muteSounds')}
            testId="chrome-mute-toggle"
          >
            {soundMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
          </ChromeIconButton>

          <LanguageSwitcher />

          <ChromeIconButton
            onClick={onToggleTheme}
            title={theme === 'light' ? t('chrome.switchToDark') : t('chrome.switchToLight')}
            testId="chrome-theme-toggle"
          >
            {theme === 'light' ? <Moon size={13} /> : <Sun size={13} />}
          </ChromeIconButton>
        </div>
      </div>
    </header>
  )
}
