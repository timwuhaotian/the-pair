import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import { cn } from '../lib/utils'

export type ActivityType = 'status_change' | 'handoff' | 'result' | 'acceptance'

export interface Activity {
  pairId: string
  pairName: string
  type: ActivityType
  description: string
  timestamp: number
  role?: string
}

const GLYPH: Record<ActivityType, { char: string; tone: string }> = {
  status_change: { char: '✓', tone: 'state-done' },
  handoff: { char: '⇄', tone: 'role-mentor' },
  result: { char: '▸', tone: 'role-executor' },
  acceptance: { char: '◇', tone: 'state-running' }
}

function formatRelativeTime(t: TFunction, timestamp: number): string {
  const now = Date.now()
  const diff = now - timestamp
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)

  if (minutes < 1) return t('activity.time.justNow')
  if (minutes < 60) return t('activity.time.minutesAgo', { count: minutes })
  if (hours < 24) return t('activity.time.hoursAgo', { count: hours })
  return t('activity.time.daysAgo', { count: Math.floor(hours / 24) })
}

interface ActivityItemProps {
  activity: Activity
  className?: string
}

export function ActivityItem({ activity, className }: ActivityItemProps): React.ReactNode {
  const { t } = useTranslation()
  const g = GLYPH[activity.type]
  return (
    <div className={cn('flex items-baseline gap-2 py-1.5 text-[13px]', className)}>
      <span aria-hidden className={cn('shrink-0 select-none w-[1ch] tabular-nums', g.tone)}>
        {g.char}
      </span>
      <div className="min-w-0 flex-1">
        <div className="line-clamp-2 text-foreground/90">
          <span className="font-medium">{activity.pairName}</span>
          <span className="text-muted-foreground"> — {activity.description}</span>
        </div>
        <div className="font-mono text-[11px] text-muted-foreground-faint">
          · {formatRelativeTime(t, activity.timestamp)}
        </div>
      </div>
    </div>
  )
}
