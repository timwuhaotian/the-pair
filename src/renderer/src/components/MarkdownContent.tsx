import { memo, useMemo } from 'react'
import ReactMarkdown from 'react-markdown'
import type { Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { openExternalUrl } from '../lib/externalLinks'
import { rehypeHighlight } from '../lib/rehypeHighlight'
import { cn } from '../lib/utils'

/**
 * Hoisted to module scope so the object identity stays stable across renders.
 * None of the render functions capture instance state — they are pure.
 */
const MARKDOWN_COMPONENTS: Components = {
  // An agent's `#` sits inside the transcript, under the app's own headings:
  // shift its levels down so it never competes with the page outline, and
  // keep the rule glyphs out of the accessible name.
  h1: ({ children }) => (
    <h3 className="mb-1 text-[14px] font-bold uppercase tracking-[0.08em] text-foreground">
      <span aria-hidden>── </span>
      {children}
    </h3>
  ),
  h2: ({ children }) => (
    <h4 className="mb-1 mt-2 text-[13px] font-bold uppercase tracking-[0.06em] text-foreground">
      <span aria-hidden>─ </span>
      {children}
    </h4>
  ),
  h3: ({ children }) => (
    <h5 className="mb-1 mt-2 text-[12px] font-bold uppercase tracking-[0.04em] text-foreground/90">
      {children}
    </h5>
  ),
  p: ({ children }) => <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>,
  ul: ({ children }) => <ul className="mb-2 ml-1 space-y-0.5">{children}</ul>,
  ol: ({ children }) => (
    <ol className="mb-2 ml-1 space-y-0.5 list-decimal pl-5 [&>li::before]:content-none">
      {children}
    </ol>
  ),
  li: ({ children, className }) => {
    const isTaskItem = String(className ?? '').includes('task-list-item')
    return (
      <li
        className={cn(
          'leading-relaxed pl-4 relative',
          !isTaskItem &&
            "before:absolute before:left-0 before:top-0 before:text-muted-foreground-faint before:content-['·']"
        )}
      >
        {children}
      </li>
    )
  },
  blockquote: ({ children }) => (
    <blockquote className="my-2 border-l-2 border-border pl-3 text-foreground/75">
      {children}
    </blockquote>
  ),
  code: ({ className, children }) => {
    const isBlock = className?.includes('language-')
    if (isBlock) {
      return (
        <code className="block overflow-x-auto border border-border bg-background/40 px-3 py-2 text-[12px] leading-relaxed rounded-sm">
          {children}
        </code>
      )
    }
    return (
      <code className="border border-border bg-foreground/[0.06] px-1 py-px text-[12px] rounded-sm">
        {children}
      </code>
    )
  },
  pre: ({ children }) => <pre className="my-2 overflow-x-auto">{children}</pre>,
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      onClick={(event) => {
        event.preventDefault()
        void openExternalUrl(href).catch((error: unknown) => {
          console.error('[MarkdownContent] Failed to open link:', error)
        })
      }}
      className="text-muted-foreground underline underline-offset-2 hover:text-role-mentor"
    >
      {children}
    </a>
  ),
  table: ({ children }) => (
    <table className="my-2 w-full border-collapse text-[12px]">{children}</table>
  ),
  th: ({ children }) => (
    <th className="border border-border bg-foreground/[0.05] px-2 py-1 text-left font-bold uppercase tracking-[0.08em] text-[10px]">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border border-border px-2 py-1 align-baseline">{children}</td>
  ),
  hr: () => <hr className="my-2 tty-divider" />,
  img: ({ src, alt }) => (
    <img src={src} alt={alt ?? ''} loading="lazy" className="my-2 max-w-full rounded-sm" />
  ),
  strong: ({ children }) => <strong className="font-bold text-foreground">{children}</strong>,
  em: ({ children }) => <em className="not-italic text-foreground/85">{children}</em>
}

function buildComponents(searchQuery?: string): Components {
  if (!searchQuery?.trim()) return MARKDOWN_COMPONENTS
  return {
    ...MARKDOWN_COMPONENTS,
    mark: ({ children }) => (
      <mark className="bg-state-running/30 text-foreground rounded-[2px] px-px">{children}</mark>
    )
  }
}

/**
 * Terminal-flavored markdown renderer. No serif body fonts, no decorative
 * radii — everything reads as a typed log entry. Inline + block code keep
 * their own subtle surface treatment for legibility.
 *
 * Wrapped in `memo` with a shallow prop comparison: the only prop is a
 * `content` string, so re-renders only happen when the content actually
 * changes.
 */
export const MarkdownContent = memo(function MarkdownContent({
  content,
  searchQuery
}: {
  content: string
  searchQuery?: string
}): React.ReactNode {
  const components = useMemo(() => buildComponents(searchQuery), [searchQuery])
  const rehypePlugins = useMemo(
    () => (searchQuery?.trim() ? [rehypeHighlight({ query: searchQuery })] : []),
    [searchQuery]
  )
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={rehypePlugins}
      components={components}
    >
      {content}
    </ReactMarkdown>
  )
})
