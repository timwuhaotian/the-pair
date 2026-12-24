import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'

const read = (path: string): Promise<string> =>
  readFile(new URL(`../src/renderer/src/components/${path}`, import.meta.url), 'utf8')

test('RecoveryBanner surfaces the overflowed recovered pairs as a chip', async () => {
  const banner = await read('RecoveryBanner.tsx')
  assert.match(banner, /pairs\.slice\(0, 5\)/)
  assert.match(banner, /recovery\.more/)
  assert.match(banner, /count: pairs\.length - 5/)
})

test('ActivityItem localizes relative times instead of hardcoding English', async () => {
  const item = await read('ActivityItem.tsx')
  assert.doesNotMatch(item, /'just now'/)
  assert.doesNotMatch(item, /m ago|h ago|d ago/)
  assert.match(item, /t\('activity\.time\.justNow'/)
  assert.match(item, /t\('activity\.time\.minutesAgo', \{ count: minutes \}\)/)
  assert.match(item, /t\('activity\.time\.hoursAgo', \{ count: hours \}\)/)
  assert.match(item, /t\('activity\.time\.daysAgo', \{ count: Math\.floor\(hours \/ 24\) \}\)/)
})

test('ActivityItem clamps the name — description wrapper, not the inline span', async () => {
  const item = await read('ActivityItem.tsx')
  assert.match(item, /<div className="line-clamp-2 text-foreground\/90">/)
  assert.doesNotMatch(item, /<span className="line-clamp-2/)
})

test('AppShell keeps a signal for every badge in the collapsed rail', async () => {
  const shell = await read('AppShell.tsx')
  assert.match(shell, /absolute right-1 top-1 h-1\.5 w-1\.5 rounded-full/)
  assert.doesNotMatch(shell, /!collapsed && badge !== null/)
  assert.doesNotMatch(shell, /!collapsed && key === 'activity'/)
  for (const id of ['shell-nav-running-badge', 'shell-nav-credential-badge']) {
    assert.match(shell, new RegExp(id))
  }
  assert.match(shell, /shell-nav-attention-badge/)
})

test('AppChrome labels the pair-settings button with the modal title key', async () => {
  const chrome = await read('AppChrome.tsx')
  assert.match(chrome, /t\('modals\.pairDefaults', \{ name: selectedPair\.name \}\)/)
  const button = chrome.slice(
    chrome.indexOf('chrome-models') - 600,
    chrome.indexOf('chrome-models')
  )
  assert.doesNotMatch(button, /common\.models/)
})

test('AppChrome reports an empty registry instead of 0/0 ready', async () => {
  const chrome = await read('AppChrome.tsx')
  assert.match(chrome, /totalModelCount === 0\s*\? t\('chrome\.noModels'\)/)
})

test('StatusBadge names a stalled turn instead of color-only signalling', async () => {
  const badge = await read('StatusBadge.tsx')
  assert.match(badge, /t\('status\.stalledLabel'/)
  assert.match(badge, /displayLabel = stalledLabel\.startsWith\(label\)/)
  assert.match(badge, /\{displayLabel\}/)
})

test('RecentActivityPanel surfaces load failures with a retry instead of the empty state', async () => {
  const panel = await read('RecentActivityPanel.tsx')
  assert.match(panel, /setFailed\(true\)/)
  assert.match(panel, /setFailed\(false\)/)
  assert.match(panel, /t\('common\.loadFailed'\)/)
  assert.match(panel, /t\('common\.retry'\)/)
  assert.match(panel, /data-testid="activity-retry"/)
  assert.match(panel, /failed \? \(\s*failureHint/)
  assert.match(panel, /\{failed && failureHint\}/)
})

test('hub heading is a second-level heading and cards respect reduced motion', async () => {
  const hub = await read('PairsHub.tsx')
  assert.doesNotMatch(hub, /<h1/)
  assert.match(hub, /<h2 className="text-\[17px\] font-semibold tracking-tight text-foreground">/)
  assert.match(hub, /motion-reduce:animate-none/)
})
