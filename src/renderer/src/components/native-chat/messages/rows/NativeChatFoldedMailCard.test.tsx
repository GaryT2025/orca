// @vitest-environment happy-dom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { TooltipProvider } from '@/components/ui/tooltip'
import { useAppStore } from '@/store/index'
import { replaceTabBuckets } from '@/store/record-transitions/keyed-record-transitions'
import { workerMailFixture } from '../../../../../../shared/agent-session/orchestration-mail.test-fixture'
import type { Tab } from '../../../../../../shared/workspace-layout/tab-groups/tab-types'
import { NativeChatAgentMessageCard } from './NativeChatAgentMessageCard'

const WORKTREE = 'wt-folded-live-name'
const SESSION = '67ce3f7e-0667-41d0-a430-d76829413016'

afterEach(() => {
  cleanup()
  useAppStore.setState((s) => ({
    unifiedTabsByWorktree: replaceTabBuckets<Tab>(s.unifiedTabsByWorktree, [[WORKTREE, []]])
  }))
})

it('speaks the folded mail sender by the live chat name it draws, not the saved one', () => {
  const mail = workerMailFixture(2, `orca_session_id:${SESSION}`)
  const sender = { ...mail.from.senders[0]!, name: 'Старое имя', relation: undefined }
  const from = { ...mail.from, senders: [sender] }
  const tab: Tab = {
    id: 'tab-folded-live-name',
    entityId: SESSION,
    worktreeId: WORKTREE,
    executionHostId: 'local',
    groupId: 'grp-1',
    contentType: 'agent-session',
    label: 'Старое имя',
    customLabel: 'Анна',
    color: null,
    sortOrder: 0,
    createdAt: 1
  }
  useAppStore.setState((s) => ({
    unifiedTabsByWorktree: replaceTabBuckets(s.unifiedTabsByWorktree, [[WORKTREE, [tab]]])
  }))
  render(
    <TooltipProvider>
      <NativeChatAgentMessageCard
        message={{ ...mail, from }}
        from={from}
        runtimeContext={{ target: { kind: 'local' }, worktreeId: WORKTREE, worktreePath: null }}
        onRefolded={() => {}}
      />
    </TooltipProvider>
  )
  expect(screen.getByTestId('folded-mail-names').textContent).toBe('Анна')
  const row = screen.getByRole('button', { name: /2 messages/ })
  expect(row.textContent).toContain('Анна')
  expect(row.textContent).not.toContain('Старое имя')
})
