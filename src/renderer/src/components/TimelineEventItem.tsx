import React from 'react'
import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import { cn } from '../lib/utils'
import { TokenChip } from './TokenChip'
import { Chip } from './ui/Chip'
import { toneClasses, type Tone } from '../lib/ui'
import { verdictTone } from '../lib/acceptanceTone'
import type { TimelineEvent } from '../lib/timeline'
import { formatTimestamp, formatDuration } from '../lib/timeline'

interface TimelineEventItemProps {
  event: TimelineEvent
  isFirst: boolean
  isLast: boolean
}

function eventGlyph(event: TimelineEvent): { char: string; tone: string } {
  switch (event.type) {
    case 'mentor-plan':
    case 'mentor-review':
      return { char: '●', tone: 'role-mentor' }
    case 'executor-result':
      return { char: '●', tone: 'role-executor' }
    case 'human-feedback':
      return { char: '>', tone: 'role-human' }
    case 'acceptance-gate':
      return {
        char: '◇',
        tone: toneClasses(verdictTone(event.acceptanceVerdict?.verdict)).fg
      }
    case 'handoff':
      return { char: '·', tone: 'text-muted-foreground-faint' }
  }
}

function riskTone(risk: string): Tone {
  if (risk === 'low') return 'done'
  if (risk === 'medium') return 'running'
  if (risk === 'high') return 'error'
  return 'neutral'
}

function riskLabel(risk: string, t: TFunction): string {
  if (risk === 'low') return t('console.risk.low')
  if (risk === 'medium') return t('console.risk.medium')
  if (risk === 'high') return t('console.risk.high')
  return risk
}

/** Terse, lowercase TTY labels in the reader's locale (lowercasing is a no-op for CJK). */
function eventLabel(event: TimelineEvent, t: TFunction): string {
  const mentor = t('common.mentor').toLowerCase()
  switch (event.type) {
    case 'mentor-plan':
      return `${mentor}·${t('console.messageType.plan')}`
    case 'mentor-review':
      return `${mentor}·${t('console.messageType.review')}`
    case 'executor-result':
      return t('common.executor').toLowerCase()
    case 'human-feedback':
      return t('console.you').toLowerCase()
    case 'acceptance-gate':
      return event.acceptanceVerdict
        ? `[${t(`console.verdict.${event.acceptanceVerdict.verdict.toLowerCase()}`, {
            defaultValue: event.acceptanceVerdict.verdict.toLowerCase()
          }).toLowerCase()}]`
        : t('console.acceptance')
    case 'handoff':
      return `· ${t('common.handoff').toLowerCase()}`
  }
}

export function TimelineEventItem({
  event,
  isFirst,
  isLast
}: TimelineEventItemProps): React.JSX.Element {
  const { t } = useTranslation()
  const g = eventGlyph(event)
  return (
    <div className="relative flex gap-2 pb-2 last:pb-0 font-mono">
      <div className="relative flex w-3 shrink-0 flex-col items-center">
        {!isFirst && <div className="w-px flex-1 bg-border/55" />}
        <span aria-hidden className={cn('select-none tabular-nums leading-none mt-0.5', g.tone)}>
          {g.char}
        </span>
        {!isLast && <div className="w-px flex-1 bg-border/55" />}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className={cn('text-[11px] font-bold', g.tone)}>{eventLabel(event, t)}</span>
          <span className="text-[10px] tabular-nums text-muted-foreground-faint">
            {formatTimestamp(event.timestamp)}
          </span>
          {event.durationMs != null && event.durationMs > 1000 && (
            <span className="text-[10px] text-muted-foreground-faint">
              {formatDuration(event.durationMs)}
            </span>
          )}
          {event.from !== 'human' && event.tokenUsage && (
            <TokenChip usage={event.tokenUsage} compact />
          )}
        </div>

        {event.acceptanceVerdict && (
          <div className="mt-0.5 flex items-baseline gap-1.5">
            <Chip tone={riskTone(event.acceptanceVerdict.risk)}>
              {riskLabel(event.acceptanceVerdict.risk, t)}
            </Chip>
          </div>
        )}

        {event.summary && (
          <p className="mt-0.5 text-[10px] leading-relaxed text-muted-foreground line-clamp-2 [overflow-wrap:anywhere]">
            {event.summary}
          </p>
        )}
      </div>
    </div>
  )
}
