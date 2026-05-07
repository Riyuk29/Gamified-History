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
  withTiming,
} from 'react-native-reanimated'
import { useTheme } from '@/contexts/ThemeContext'

type GameBackdropProps = {
  style?: ViewStyle
}

type ParticleProps = {
  index: number
  color: string
}

function Particle({ index, color }: ParticleProps) {
  const progress = useSharedValue(0)

  useEffect(() => {
    progress.value = withDelay(
      index * 260,
      withRepeat(
        withTiming(1, {
          duration: 3200 + index * 420,
          easing: Easing.inOut(Easing.sin),
        }),
        -1,
        true
      )
    )
  }, [index])

  const style = useAnimatedStyle(() => {
    const y = interpolate(progress.value, [0, 1], [0, -18 - index * 3])
    const opacity = interpolate(progress.value, [0, 0.5, 1], [0.18, 0.7, 0.2])
    const scale = interpolate(progress.value, [0, 1], [0.7, 1.25])
    return {
      opacity,
      transform: [{ translateY: y }, { scale }],
    }
  })

  return (
    <Animated.View
      style={[
        styles.particle,
        {
          left: `${8 + ((index * 17) % 82)}%`,
          top: `${10 + ((index * 23) % 72)}%`,
          backgroundColor: color,
        },
        style,
      ]}
    />
  )
}

export function GameBackdrop({ style }: GameBackdropProps) {
  const { palette, accent, accentLight } = useTheme()

  return (
    <View pointerEvents="none" style={[styles.root, style]}>
      <LinearGradient
        colors={[palette.bg, 'rgba(201,150,42,0.12)', 'rgba(201,150,42,0.08)', palette.bg]}
        locations={[0, 0.32, 0.68, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.gridLine, { top: '24%' }]} />
      <View style={[styles.gridLine, { top: '62%' }]} />
      <View style={[styles.glow, styles.glowOne, { backgroundColor: accentLight }]} />
      <View style={[styles.glow, styles.glowTwo, { backgroundColor: accent }]} />
      {Array.from({ length: 14 }).map((_, index) => (
        <Particle
          key={index}
          index={index}
          color={index % 3 === 0 ? accent : accentLight}
        />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  glow: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    opacity: 0.1,
  },
  glowOne: {
    top: 40,
    right: -90,
  },
  glowTwo: {
    bottom: 130,
    left: -120,
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(148,163,184,0.14)',
  },
  particle: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
  },
})
