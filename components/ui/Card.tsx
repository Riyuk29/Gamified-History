import { View, StyleSheet, type ViewProps } from 'react-native'
import { useTheme } from '@/contexts/ThemeContext'

interface CardProps extends ViewProps {
  /** Tighter padding */
  compact?: boolean
}

/**
 * Generic container card.
 * Use as a surface for list items, form sections, info panels, etc.
 */
export function Card({ compact, style, children, ...rest }: CardProps) {
  const { palette } = useTheme()

  return (
    <View
      style={[
        {
          backgroundColor: palette.surface,
          borderRadius: 18,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: palette.border,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.2,
          shadowRadius: 8,
          elevation: 6,
        },
        compact ? styles.compact : styles.normal,
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  normal:  { padding: 16 },
  compact: { padding: 10 },
})
