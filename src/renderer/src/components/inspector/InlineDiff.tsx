import React from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../../lib/utils'

function lineTone(line: string, inHunk: boolean): string {
  if (!inHunk && (line.startsWith('--- ') || line.startsWith('+++ ')))
    return 'text-muted-foreground-faint'
  if (line.startsWith('+')) return 'state-done bg-state-done'
  if (line.startsWith('-')) return 'state-error bg-state-error'
  if (line.startsWith('@@')) return 'text-muted-foreground'
  if (line.startsWith('diff ') || line.startsWith('index ')) return 'text-muted-foreground-faint'
  return 'text-foreground/80'
}

interface InlineDiffProps {
  diff: string | null
  loading: boolean
  error: string | null
  onRetry?: () => void
}

/** Shared diff body used inline in the inspector (and formerly the diff modal). */
export function InlineDiff({ diff, loading, error, onRetry }: InlineDiffProps): React.ReactNode {
  const { t } = useTranslation()
  if (loading) {
    return (
      <div className="flex items-baseline justify-start gap-2 px-2 py-2 font-mono text-[10px] text-muted-foreground">
        <span className="state-running tty-blink">●</span>
        <span>{t('pair.loadingDiff')}</span>
      </div>
    )
  }
  if (error) {
    return (
      <div className="flex items-baseline gap-2 px-2 py-1.5 font-mono text-[10px] state-error">
        <span className="[overflow-wrap:anywhere]">✗ {error}</span>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="shrink-0 cursor-pointer underline underline-offset-2 hover:text-foreground"
          >
            {t('common.retry')}
          </button>
        )}
      </div>
    )
  }
  if (!diff) return null
  const lines = diff.split('\n')
  const firstHunkIndex = lines.findIndex((line) => line.startsWith('@@'))
  return (
    <div className="overflow-x-auto py-1">
      {lines.map((line, i) => {
        const tone = lineTone(line, firstHunkIndex !== -1 && i > firstHunkIndex)
        return (
          <div
            key={i}
            className={cn('whitespace-pre font-mono text-[11px] leading-snug px-2 py-px', tone)}
          >
            {line || ' '}
          </div>
        )
      })}
    </div>
  )
}
