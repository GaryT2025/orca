import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { MobileNativeChatMarkdown } from '../../session/native-chat/transcript/message-content/MobileNativeChatMarkdown'
import { useMobileTranslation } from '../../i18n/use-mobile-translation'
import { INLINE_TEXT_SELECTION } from '../../platform/text-selection/inline-text-selection'
import { spacing } from '../../theme/mobile-theme'
import { themedStyleSheet, useThemedStyles } from '../../theme/themed-styles'

const DESCRIPTION_LINES_HEIGHT = 3 * 20
// Show more is one 16pt line; padding takes its tap box to 44pt and an equal negative margin keeps it
// where it sits. hitSlop would do this on native only, and this page also renders on the web.
// The 14 below stays inside the head's bottom pad plus the page's gap, so it ends above the first card.
const SHOW_MORE_LINE_HEIGHT = 16
const SHOW_MORE_TAP_PAD = (44 - SHOW_MORE_LINE_HEIGHT) / 2

/** The description's first three lines, then Show more; Markdown, as the desktop draws it, in the
 *  secondary text color so the title leads. */
export function MobileBotItemDescription({ text }: { text: string }) {
  const styles = useThemedStyles(stylesSheet)
  const t = useMobileTranslation()
  const [open, setOpen] = useState(false)
  const [height, setHeight] = useState(0)
  const clamps = height > DESCRIPTION_LINES_HEIGHT + 4
  return (
    <View style={styles.description}>
      <View style={!open && clamps ? styles.clamped : undefined}>
        <View onLayout={(event) => setHeight(event.nativeEvent.layout.height)}>
          <MobileNativeChatMarkdown
            content={text}
            rangeSelectable={INLINE_TEXT_SELECTION}
            tone="quiet"
          />
        </View>
      </View>
      {clamps ? (
        <Pressable
          onPress={() => setOpen(!open)}
          accessibilityRole="button"
          style={styles.showMoreTap}
        >
          <Text style={styles.showMore}>
            {open
              ? t('bots.items.view.showLess', 'Show less')
              : t('bots.items.view.showMore', 'Show more')}
          </Text>
        </Pressable>
      ) : null}
    </View>
  )
}

const stylesSheet = themedStyleSheet((colors) => ({
  description: { marginTop: spacing.xs, gap: spacing.xs },
  clamped: { maxHeight: DESCRIPTION_LINES_HEIGHT, overflow: 'hidden' },
  showMoreTap: { paddingVertical: SHOW_MORE_TAP_PAD, marginVertical: -SHOW_MORE_TAP_PAD },
  showMore: {
    fontSize: 13,
    lineHeight: SHOW_MORE_LINE_HEIGHT,
    fontWeight: '600',
    color: colors.textSecondary
  }
}))
