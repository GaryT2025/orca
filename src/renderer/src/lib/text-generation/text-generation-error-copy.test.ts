import { describe, expect, it } from 'vitest'
import { textGenerationErrorText } from './text-generation-error-copy'

const LEGACY_REASON =
  'This Claude CLI can’t run without tools under its MCP policy. Update Claude Code.'

describe('textGenerationErrorText fallback across client versions', () => {
  it('keeps the English reason when the code is absent or unknown to this client', () => {
    expect(textGenerationErrorText({ error: LEGACY_REASON })).toBe(LEGACY_REASON)
    expect(textGenerationErrorText({ error: LEGACY_REASON, errorCode: 'codeFromNewerHost' })).toBe(
      LEGACY_REASON
    )
  })

  it('renders the catalog copy for a known code instead of the wire English', () => {
    expect(
      textGenerationErrorText({ error: LEGACY_REASON, errorCode: 'claudeCliCannotRunToolFree' })
    ).toBe('Claude Code needs an update.')
  })
})
