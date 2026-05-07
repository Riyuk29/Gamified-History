import { StyleSheet, View, type ViewStyle } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { AnimatedCharacter } from '@/components/game/AnimatedCharacter'
import { Text } from '@/components/ui/Text'
import { useTheme } from '@/contexts/ThemeContext'

type SplineStageProps = {
  url?: string
  style?: ViewStyle
}

export function SplineStage({ style }: SplineStageProps) {
  const { palette, accent, accentLight } = useTheme()

  return (
    <View style={[styles.wrap, { borderColor: palette.accentBorder }, style]}>
      <LinearGradient
        colors={['rgba(34,211,238,0.28)', 'rgba(236,72,153,0.16)', 'rgba(255,183,3,0.18)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.ring, styles.ringOne, { borderColor: accentLight }]} />
      <View style={[styles.ring, styles.ringTwo, { borderColor: accent }]} />
      <AnimatedCharacter icon="🧭" name="Time Rift" title="3D Portal" size="lg" />
      <Text style={[styles.caption, { color: palette.textSecondary }]}>
        Add EXPO_PUBLIC_SPLINE_SCENE_URL to replace this portal with your Spline scene.
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    minHeight: 250,
    borderRadius: 30,
    overflow: 'hidden',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
  },
  ring: {
    position: 'absolute',
    borderWidth: 2,
    opacity: 0.26,
  },
  ringOne: {
    width: 230,
    height: 230,
    borderRadius: 115,
    right: -70,
    top: -20,
  },
  ringTwo: {
    width: 300,
    height: 300,
    borderRadius: 150,
    left: -140,
    bottom: -110,
  },
  caption: {
    marginTop: 12,
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
    fontWeight: '700',
  },
})
