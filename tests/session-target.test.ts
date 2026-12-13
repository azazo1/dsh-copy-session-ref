/** 会话行 hover 卡片的目标解析: 哪些行有可引用的身份. */
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { sessionTarget, type SessionSummary } from '../src/client/sessions.ts'
import { sessionMenu } from '../src/client/menu-row.tsx'
import { formatSessionReferenceMention } from '../src/mention.ts'

/**
 * 造一行会话摘要, 只写关心的字段.
 * @param partial - 要覆盖的字段.
 * @returns 补齐默认值的一行.
 */
function row(partial: Partial<SessionSummary>): SessionSummary {
  return { id: 's-1', displayTitle: '', blank: false, updatedAt: 0, ...partial }
}

describe('sessionTarget', () => {
  it('取到会话的显示标题', () => {
    assert.deepEqual(sessionTarget(row({ displayTitle: '会话 引用' })), { id: 's-1', label: '会话 引用' })
  })

  it('空会话没有可引用的身份', () => {
    assert.equal(sessionTarget(row({ blank: true })), undefined)
  })

  it('快照里没有这一行时返回 undefined', () => {
    assert.equal(sessionTarget(undefined), undefined)
  })
})

it('菜单捕获原会话, 复制时读取最新规则并上报剪贴板结果', async () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'navigator')
  const copied: string[] = []
  const feedback: boolean[] = []
  let prefix = ''
  const clipboard = { writeText: async (text: string) => { copied.push(text) } }
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { clipboard } })
  try {
    const menu = sessionMenu({ notify: (_, ok) => { feedback.push(Boolean(ok)) } },
      { getSnapshot: () => 'zh', subscribe: () => () => {} }, key => key, title => prefix + title)
    const target = { sessionId: 'a', displayTitle: 'A' }
    const [action] = await menu.resolve(target, new AbortController().signal)
    assert.ok(action?.run)
    target.sessionId = 'b'
    prefix = 'new-'
    await action.run()
    assert.deepEqual(copied, [formatSessionReferenceMention('a', 'new-A')])
    clipboard.writeText = async () => { throw new Error() }
    await action.run()
    assert.deepEqual(feedback, [true, false])
  } finally {
    if (previous) Object.defineProperty(globalThis, 'navigator', previous)
    else Reflect.deleteProperty(globalThis, 'navigator')
  }
})
