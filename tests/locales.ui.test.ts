import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import i18next from 'i18next'

type LocaleTree = { [key: string]: string | LocaleTree }

const localeNames = ['en', 'zh', 'ja', 'ko'] as const

async function loadLocale(name: string): Promise<LocaleTree> {
  const raw = await readFile(
    new URL(`../src/renderer/src/locales/${name}.json`, import.meta.url),
    'utf8'
  )
  return JSON.parse(raw) as LocaleTree
}

function flatKeys(tree: LocaleTree, prefix = ''): string[] {
  return Object.entries(tree).flatMap(([key, value]) =>
    typeof value === 'string' ? [prefix + key] : flatKeys(value, `${prefix}${key}.`)
  )
}

function flatValues(tree: LocaleTree, prefix = ''): Map<string, string> {
  return new Map(
    Object.entries(tree).flatMap(([key, value]) =>
      typeof value === 'string'
        ? ([[prefix + key, value]] as Array<[string, string]>)
        : [...flatValues(value, `${prefix}${key}.`)]
    )
  )
}

async function loadLocales(): Promise<Record<string, LocaleTree>> {
  const locales: Record<string, LocaleTree> = {}
  for (const name of localeNames) locales[name] = await loadLocale(name)
  return locales
}

test('locale key sets stay identical across en, zh, ja and ko', async () => {
  const locales = await loadLocales()
  const reference = flatKeys(locales.en).sort()
  for (const name of localeNames) {
    assert.deepEqual(flatKeys(locales[name]).sort(), reference, `${name} diverges from en`)
  }
})

test('unused onboarding, pair and dashboard keys are gone from every locale', async () => {
  const locales = await loadLocales()
  const removed = [
    'onboarding.allReadyDesc',
    'onboarding.allReadyDesc_plural',
    'onboarding.partialConfigDesc',
    'onboarding.partialConfigDesc_plural',
    'pair.failedChecks',
    'pair.failedChecks_plural',
    'dashboard.run',
    'dashboard.archived'
  ]
  for (const name of localeNames) {
    const keys = new Set(flatKeys(locales[name]))
    for (const key of removed) assert.ok(!keys.has(key), `${name} still has ${key}`)
    assert.ok(keys.has('pair.run'), `${name} must keep pair.run`)
    assert.ok(keys.has('onboarding.allReady'), `${name} must keep onboarding.allReady`)
    assert.ok(keys.has('onboarding.partialConfig'), `${name} must keep onboarding.partialConfig`)
  }
})

const expectedCopy: Record<string, Record<string, string>> = {
  en: {
    'console.iterUnit': 'iter {{count}}',
    'console.emptyFiltered': 'No messages match this filter.',
    'activity.time.justNow': 'just now',
    'activity.time.minutesAgo': '{{count}}m ago',
    'activity.time.hoursAgo': '{{count}}h ago',
    'activity.time.daysAgo': '{{count}}d ago',
    'chrome.noModels': 'No models configured yet',
    'recovery.more': '+{{count}} more',
    'status.stalledLabel': 'Stalled',
    'models.deleteAccountTitle': 'Remove this account?',
    'models.deleteAccountBody':
      'The stored credential is deleted and must be re-entered to use this endpoint again.',
    'common.confirm': 'Confirm',
    'common.loadFailed': 'Failed to load'
  },
  zh: {
    'console.iterUnit': '迭代 {{count}}',
    'console.emptyFiltered': '没有符合此筛选的消息。',
    'activity.time.justNow': '刚刚',
    'activity.time.minutesAgo': '{{count}}分钟前',
    'activity.time.hoursAgo': '{{count}}小时前',
    'activity.time.daysAgo': '{{count}}天前',
    'chrome.noModels': '尚未配置模型',
    'recovery.more': '还有 {{count}} 个',
    'status.stalledLabel': '停滞',
    'models.deleteAccountTitle': '移除该账户？',
    'models.deleteAccountBody': '存储的凭据将被删除，再次使用该端点需重新输入。',
    'common.confirm': '确认',
    'common.loadFailed': '加载失败'
  },
  ja: {
    'console.iterUnit': 'イテ {{count}}',
    'console.emptyFiltered': 'このフィルターに一致するメッセージはありません。',
    'activity.time.justNow': 'たった今',
    'activity.time.minutesAgo': '{{count}}分前',
    'activity.time.hoursAgo': '{{count}}時間前',
    'activity.time.daysAgo': '{{count}}日前',
    'chrome.noModels': 'モデルが未設定です',
    'recovery.more': '他 {{count}} 件',
    'status.stalledLabel': '停滞',
    'models.deleteAccountTitle': 'このアカウントを削除しますか？',
    'models.deleteAccountBody': '保存された認証情報は削除され、再利用には再入力が必要です。',
    'common.confirm': '確認',
    'common.loadFailed': '読み込みに失敗しました'
  },
  ko: {
    'console.iterUnit': '반복 {{count}}',
    'console.emptyFiltered': '이 필터와 일치하는 메시지가 없습니다.',
    'activity.time.justNow': '방금',
    'activity.time.minutesAgo': '{{count}}분 전',
    'activity.time.hoursAgo': '{{count}}시간 전',
    'activity.time.daysAgo': '{{count}}일 전',
    'chrome.noModels': '설정된 모델이 없습니다',
    'recovery.more': '{{count}}개 더',
    'status.stalledLabel': '중단됨',
    'models.deleteAccountTitle': '이 계정을 제거할까요?',
    'models.deleteAccountBody': '저장된 자격 증명이 삭제되며 다시 사용하려면 재입력해야 합니다.',
    'common.confirm': '확인',
    'common.loadFailed': '불러오지 못했습니다'
  }
}

test('new UI keys carry the agreed copy in every locale', async () => {
  const locales = await loadLocales()
  for (const name of localeNames) {
    const values = flatValues(locales[name])
    for (const [key, expected] of Object.entries(expectedCopy[name])) {
      assert.equal(values.get(key), expected, `${name}.${key}`)
    }
    assert.equal(values.get('common.cancel') !== undefined, true, `${name}.common.cancel`)
    assert.equal(values.get('common.retry') !== undefined, true, `${name}.common.retry`)
  }
})

test('english plurals resolve to correct grammar for 1 vs 2+', async () => {
  const en = await loadLocale('en')
  const i18n = i18next.createInstance()
  await i18n.init({
    resources: { en: { translation: en } },
    lng: 'en',
    interpolation: { escapeValue: false }
  })
  assert.equal(
    i18n.t('recovery.description', { count: 1 }),
    '1 restored pair needs a human decision — pick one to continue.'
  )
  assert.equal(
    i18n.t('recovery.description', { count: 2 }),
    '2 restored pairs need a human decision — pick one to continue.'
  )
  assert.equal(
    i18n.t('activity.attentionHint', { count: 1 }),
    '1 pair needs a human decision — select one above to jump in.'
  )
  assert.equal(
    i18n.t('activity.attentionHint', { count: 2 }),
    '2 pairs need a human decision — select one above to jump in.'
  )
  assert.equal(i18n.t('models.modelCount', { count: 1 }), '1 model')
  assert.equal(i18n.t('models.modelCount', { count: 2 }), '2 models')
  assert.equal(i18n.t('pickers.daysAgo', { count: 1 }), '1 day ago')
  assert.equal(i18n.t('pickers.daysAgo', { count: 3 }), '3 days ago')
  assert.equal(i18n.t('pickers.weeksAgo', { count: 1 }), '1 week ago')
  assert.equal(i18n.t('pickers.weeksAgo', { count: 2 }), '2 weeks ago')
})

test('completed group label matches the finished stat; zh uses 配对 consistently', async () => {
  const locales = await loadLocales()
  for (const name of localeNames) {
    const locale = locales[name]
    const dashboard = locale.dashboard as LocaleTree
    const groups = dashboard.groups as LocaleTree
    const stats = dashboard.stats as LocaleTree
    assert.equal(groups.completed, stats.finished, `${name} groups.completed`)
  }
  const zh = locales.zh
  assert.equal((zh.hub as LocaleTree).title as string, '配对')
  assert.equal(((zh.dashboard as LocaleTree).pairs as LocaleTree).title as string, '配对')
  assert.equal(((zh.palette as LocaleTree).groups as LocaleTree).pair as string, '配对')
  assert.equal((zh.shell as LocaleTree).pairs, '配对')
})
