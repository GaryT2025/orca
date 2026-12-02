// @vitest-environment happy-dom
import { act } from 'react'
import { create, type ReactTestRenderer } from 'react-test-renderer'
import { expect, it, vi } from 'vitest'
import { workerMailFixture } from '../../../../../../src/shared/agent-session/orchestration-mail.test-fixture'
import { MobileNativeChatAgentMessageCard } from './MobileNativeChatAgentMessageCard'
import {
  createMobileAgentMessageSource,
  MobileAgentMessageContext
} from './mobile-agent-message-context'

vi.mock('react-native', () => vi.importActual('react-native-web'))
vi.mock('@react-native-async-storage/async-storage', () => ({
  default: { getItem: async () => null }
}))
vi.mock('../message-content/MobileNativeChatMarkdown', () => ({
  MobileNativeChatMarkdown: () => null
}))
vi.mock('../../../../components/code-presentation/MobileSourceCopyButton', () => ({
  MobileSourceCopyButton: () => null
}))
vi.mock('../../../../platform/accessibility/use-reduced-motion', () => ({
  useReducedMotionEnabled: () => true
}))

it('speaks the folded mail sender by the live chat name it draws, not the saved one', () => {
  const sessionId = '67ce3f7e-0667-41d0-a430-d76829413016'
  const mail = workerMailFixture(2, `orca_session_id:${sessionId}`)
  const sender = { ...mail.from.senders[0]!, name: 'Старое имя', relation: undefined }
  const from = { ...mail.from, senders: [sender] }
  const source = createMobileAgentMessageSource()
  const spokenLabels = () =>
    tree.root
      .findAll(({ props }) => typeof props.accessibilityLabel === 'string')
      .flatMap(({ props }) => {
        const label: unknown = props.accessibilityLabel
        return typeof label === 'string' && label.includes('2 messages') ? [label] : []
      })
  const drawn = () => JSON.stringify(tree.toJSON())
  let tree!: ReactTestRenderer
  try {
    act(() => {
      tree = create(
        <MobileAgentMessageContext.Provider value={source}>
          <MobileNativeChatAgentMessageCard
            message={{ ...mail, from }}
            from={from}
            fontScale={1}
            attachments={null}
          />
        </MobileAgentMessageContext.Provider>
      )
    })
    expect(spokenLabels().some((label) => label.includes('Старое имя'))).toBe(true)
    act(() =>
      source.update(
        [
          {
            type: 'agent-session',
            id: 'renamed-tab',
            sessionId,
            title: 'Анна',
            agent: 'codex',
            isActive: true
          }
        ],
        [],
        1
      )
    )
    expect(drawn()).toContain('Анна')
    expect(drawn()).not.toContain('Старое имя')
    const labels = spokenLabels()
    expect(labels.length).toBeGreaterThan(0)
    for (const label of labels) {
      expect(label).toContain('Анна')
      expect(label).not.toContain('Старое имя')
    }
  } finally {
    act(() => tree?.unmount())
  }
})
