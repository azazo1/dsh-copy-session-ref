import type { ObservableSnapshot } from '@deepseek-ai/dsh-client-store'
import type { ContextMenus, MenuContribution } from '@deepseek-ai/dsh-client-ui-context-menu/client'
import { PLUGIN_ID } from '../shared.ts'
import { copySessionReference, type TitleFormatter } from './copy-reference.ts'
import type { CopySessionRefLocaleKey } from './locales.ts'

/** 省略号和右键菜单共享同一目标. 菜单关闭后通过宿主通知反馈结果. */
export function sessionMenu(
  menus: Pick<ContextMenus, 'notify'>,
  locale: ObservableSnapshot<unknown>,
  t: (key: CopySessionRefLocaleKey) => string,
  formatTitle: TitleFormatter,
): MenuContribution<'session'> {
  return {
    id: PLUGIN_ID,
    target: 'session',
    order: 650,
    observe: () => [locale],
    resolve: ({ sessionId, displayTitle }) => [{
      id: 'copy-reference', label: t('copy'), icon: { key: 'workspace.copy' }, afterContent: true,
      run: async () => {
        const ok = await copySessionReference({ id: sessionId, label: displayTitle }, formatTitle)
        menus.notify(t(ok ? 'copied' : 'copyFailed'), ok)
      },
    }],
  }
}
