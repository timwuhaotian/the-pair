import React from 'react'
import { cn } from '../../lib/utils'

interface ModalFooterProps {
  children: React.ReactNode
  /** Optional leading control (e.g. a rescan button); actions stay right-aligned. */
  start?: React.ReactNode
  className?: string
}

/**
 * In-flow dialog footer: sits below the scroll region, never sticky, so long
 * content scrolls clear of it. Actions are right-aligned.
 */
export function ModalFooter({ children, start, className }: ModalFooterProps): React.ReactNode {
  return (
    <div
      className={cn(
        'bg-surface-raised -mx-5 -mb-5 mt-3 flex shrink-0 items-center gap-2 rounded-b-[calc(var(--radius)+6px)] border-t border-border px-5 pt-3 pb-5',
        start ? 'justify-between' : 'justify-end',
        className
      )}
    >
      {start ? (
        <>
          {start}
          <div className="flex items-center gap-2">{children}</div>
        </>
      ) : (
        children
      )}
    </div>
  )
}
