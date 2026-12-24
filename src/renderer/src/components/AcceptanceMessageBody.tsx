import {
  parseAcceptanceVerdictForDisplay,
  parseAcceptanceRecordForDisplay,
  isAcceptanceRecordContent
} from '../lib/acceptance'
import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import { verdictTone } from '../lib/acceptanceTone'
import { MarkdownContent } from './MarkdownContent'
import { Chip } from './ui/Chip'

// Parsed enums are validated upstream; unknown values still render as-is.
function verdictLabel(verdict: string, t: TFunction): string {
  if (verdict === 'pass') return t('console.verdict.pass')
  if (verdict === 'fail') return t('console.verdict.fail')
  return verdict
}

function riskLabel(risk: string, t: TFunction): string {
  if (risk === 'low') return t('console.risk.low')
  if (risk === 'medium') return t('console.risk.medium')
  if (risk === 'high') return t('console.risk.high')
  return risk
}

function nextActionLabel(action: string, t: TFunction): string {
  if (action === 'continue') return t('console.nextAction.continue')
  if (action === 'finish') return t('console.nextAction.finish')
  return action
}

function VerdictChip({ verdict }: { verdict: string }): React.ReactNode {
  const { t } = useTranslation()
  return (
    <Chip tone={verdictTone(verdict)}>
      <span aria-hidden>{verdict === 'pass' ? '✓' : verdict === 'fail' ? '✗' : '·'}</span>
      {verdictLabel(verdict, t)}
    </Chip>
  )
}

function CheckGlyph({ status }: { status: string }): React.ReactNode {
  if (status === 'passed') return <span className="state-done">✓</span>
  if (status === 'failed') return <span className="state-error">✗</span>
  return <span className="text-muted-foreground-faint">·</span>
}

function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`
  return `${(ms / 1000).toFixed(1)}s`
}

export function AcceptanceMessageBody({ content }: { content: string }): React.ReactNode {
  const { t } = useTranslation()
  if (isAcceptanceRecordContent(content)) {
    return <AcceptanceRecordBody content={content} />
  }

  let verdict
  try {
    verdict = parseAcceptanceVerdictForDisplay(content)
  } catch (err) {
    console.warn('[AcceptanceMessageBody] Failed to parse acceptance verdict:', err)
    return <MarkdownContent content={content} />
  }

  return (
    <div className="space-y-2 font-mono">
      <div className="flex flex-wrap items-baseline gap-1.5">
        <VerdictChip verdict={verdict.verdict} />
        <Chip>{riskLabel(verdict.risk, t)}</Chip>
        <Chip>{nextActionLabel(verdict.nextStep.action, t)}</Chip>
      </div>

      <p className="text-[12px] leading-relaxed text-foreground">{verdict.summary}</p>

      <div className="space-y-0.5">
        <div className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
          ── {t('console.evidenceHeading')} ──
        </div>
        <ul className="space-y-0.5 text-[11px] leading-relaxed text-foreground">
          {verdict.evidence.map((item) => (
            <li key={item} className="flex items-baseline gap-1.5">
              <span className="text-muted-foreground-faint select-none">·</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {verdict.nextStep.instructions.length > 0 && (
        <div className="space-y-0.5">
          <div className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            ── {t('console.nextStepsHeading')} ──
          </div>
          <ol className="space-y-0.5 text-[11px] leading-relaxed text-foreground">
            {verdict.nextStep.instructions.map((step, index) => (
              <li key={`${index}-${step}`} className="flex items-baseline gap-1.5">
                <span className="text-muted-foreground-faint tabular-nums">{index + 1}.</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}

function AcceptanceRecordBody({ content }: { content: string }): React.ReactNode {
  const { t } = useTranslation()
  let record
  try {
    record = parseAcceptanceRecordForDisplay(content)
  } catch (err) {
    console.warn('[AcceptanceRecordBody] Failed to parse acceptance record:', err)
    return <MarkdownContent content={content} />
  }

  const passedCount = record.checks.filter((c) => c.status === 'passed').length
  const failedCount = record.checks.filter((c) => c.status === 'failed').length

  return (
    <div className="space-y-2 font-mono">
      <div className="flex flex-wrap items-baseline gap-1.5">
        <Chip>{riskLabel(record.risk, t)}</Chip>
        <Chip>{t('console.iteration', { value: record.iteration })}</Chip>
        <Chip tone={failedCount === 0 ? 'done' : 'error'}>
          {t('console.checksPassed', { passed: passedCount, total: record.checks.length })}
        </Chip>
      </div>

      <p className="text-[12px] leading-relaxed text-foreground">{record.summary}</p>

      <div className="space-y-1">
        <div className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
          ── {t('console.checksHeading')} ──
        </div>
        <div className="space-y-0.5">
          {record.checks.map((check, index) => (
            <div key={`${check.name}-${index}`} className="flex items-baseline gap-2 text-[11px]">
              <span aria-hidden className="select-none w-[1ch] tabular-nums">
                <CheckGlyph status={check.status} />
              </span>
              <span className="sr-only">
                {t(`console.checkStatus.${check.status}`, { defaultValue: check.status })}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="text-foreground truncate" title={check.name}>
                    {check.name}
                  </span>
                  <span className="text-muted-foreground-faint text-[10px] shrink-0">
                    {formatDuration(check.durationMs)}
                  </span>
                </div>
                {check.summary && (
                  <p className="text-[10px] text-muted-foreground mt-0.5">{check.summary}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {record.verdict && (
        <div className="flex flex-wrap items-baseline gap-1.5 pt-1 border-t border-border/40">
          <VerdictChip verdict={record.verdict.verdict} />
          <span className="text-[11px] text-foreground">{record.verdict.summary}</span>
        </div>
      )}
    </div>
  )
}
