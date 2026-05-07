import { useEffect } from 'react'
import { StyleSheet, View, type ViewStyle } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import { Text } from '@/components/ui/Text'
import { useTheme } from '@/contexts/ThemeContext'

type AnimatedCharacterProps = {
  icon: string
  name?: string
  title?: string
  size?: 'sm' | 'md' | 'lg'
  delay?: number
  style?: ViewStyle
}

const SIZES = {
  sm: { shell: 58, icon: 30, label: 10 },
  md: { shell: 78, icon: 42, label: 11 },
  lg: { shell: 104, icon: 58, label: 12 },
}

export function AnimatedCharacter({
  icon,
  name,
  title,
  size = 'md',
  delay = 0,
  style,
}: AnimatedCharacterProps) {
  const { palette, accent, accentLight } = useTheme()
  const pulse = useSharedValue(0)
  const bob = useSharedValue(0)
  const wink = useSharedValue(1)
  const dims = SIZES[size]

  useEffect(() => {
    pulse.value = withDelay(
      delay,
      withRepeat(withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.sin) }), -1, true)
    )
    bob.value = withDelay(
      delay + 120,
      withRepeat(withTiming(1, { duration: 2400, easing: Easing.inOut(Easing.sin) }), -1, true)
    )
    wink.value = withDelay(
      delay + 900,
      withRepeat(
        withSequence(
          withTiming(0.86, { duration: 120 }),
          withTiming(1.08, { duration: 180 }),
          withTiming(1, { duration: 2200 })
        ),
        -1,
        false
      )
    )
  }, [delay])

  const shellStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(bob.value, [0, 1], [0, -8]) },
      { rotate: `${interpolate(bob.value, [0, 1], [-2.5, 2.5])}deg` },
    ],
  }))

  const auraStyle = useAnimatedStyle(() => ({
    opacity: interpolate(pulse.value, [0, 1], [0.22, 0.55]),
    transform: [{ scale: interpolate(pulse.value, [0, 1], [0.92, 1.12]) }],
  }))

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: wink.value }],
  }))

  return (
    <View style={[styles.wrap, style]}>
      <Animated.View
        style={[
          styles.aura,
          {
            width: dims.shell + 24,
            height: dims.shell + 24,
            borderRadius: (dims.shell + 24) / 2,
            backgroundColor: accentLight,
          },
          auraStyle,
        ]}
      />
      <Animated.View style={[styles.shell, shellStyle]}>
        <LinearGradient
          colors={[accent, accentLight, accent]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.gradient,
            {
              width: dims.shell,
              height: dims.shell,
              borderRadius: dims.shell / 2,
            },
          ]}
        >
          <View
            style={[
              styles.inner,
              {
                width: dims.shell - 12,
                height: dims.shell - 12,
                borderRadius: (dims.shell - 12) / 2,
                backgroundColor: palette.surface,
              },
            ]}
          >
            <Animated.View style={iconStyle}>
              <Text style={{ fontSize: dims.icon }}>{icon}</Text>
            </Animated.View>
          </View>
        </LinearGradient>
      </Animated.View>
      {name && <Text style={[styles.name, { color: palette.textPrimary, fontSize: dims.label + 2 }]}>{name}</Text>}
      {title && <Text style={[styles.title, { color: accentLight, fontSize: dims.label }]}>{title}</Text>}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  aura: {
    position: 'absolute',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 18,
  },
  shell: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 14,
    elevation: 10,
  },
  gradient: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  inner: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  name: {
    marginTop: 8,
    fontWeight: '800',
    textAlign: 'center',
  },
  title: {
    marginTop: 1,
    fontWeight: '700',
    textAlign: 'center',
  },
})
