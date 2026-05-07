import React, { useEffect } from 'react'
import { View, Pressable, StyleSheet, Platform } from 'react-native'
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs'
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { BlurView } from 'expo-blur'
import { TAB_HEIGHT } from '@/lib/theme'
import { useTheme } from '@/contexts/ThemeContext'
import { Text } from '@/components/ui/Text'

// ─── Tab icon definitions ─────────────────────────────────────────────────────
// Add new tabs here after creating the corresponding app/(tabs)/<name>.tsx file.

const ICON_SIZE = 26
const INDICATOR_W = 40
const EASE_OUT = Easing.out(Easing.cubic)
const EASE_IN = Easing.in(Easing.cubic)

export const TAB_BAR_HEIGHT = TAB_HEIGHT
export const TAB_BAR_CLEARANCE = TAB_HEIGHT + 4

// ─── Single tab item ──────────────────────────────────────────────────────────

function TabItem({
  label,
  isActive,
  onPress,
  icon,
}: {
  label: string
  isActive: boolean
  onPress: () => void
  icon?: React.ReactNode
}) {
  const { palette } = useTheme()
  const indicatorW = useSharedValue(isActive ? INDICATOR_W : 0)
  const pressOpacity = useSharedValue(1)
  const lift = useSharedValue(isActive ? 1 : 0)

  useEffect(() => {
    indicatorW.value = withTiming(isActive ? INDICATOR_W : 0, {
      duration: isActive ? 200 : 150,
      easing: isActive ? EASE_OUT : EASE_IN,
    })
    lift.value = withTiming(isActive ? 1 : 0, {
      duration: 220,
      easing: EASE_OUT,
    })
  }, [isActive])

  const indicatorStyle = useAnimatedStyle(() => ({ width: indicatorW.value }))
  const pressStyle = useAnimatedStyle(() => ({ opacity: pressOpacity.value }))
  const liftStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: -4 * lift.value },
      { scale: 1 + lift.value * 0.08 },
    ],
  }))

  return (
    <Pressable
      style={s.tab}
      onPress={onPress}
      onPressIn={() => { pressOpacity.value = withTiming(0.45, { duration: 70 }) }}
      onPressOut={() => { pressOpacity.value = withTiming(1, { duration: 160, easing: EASE_OUT }) }}
      accessibilityRole="tab"
      accessibilityState={{ selected: isActive }}
    >
      {/* Active indicator line at top */}
      <Animated.View style={[s.indicator, { backgroundColor: palette.tabActive }, indicatorStyle]} />

      <Animated.View style={[s.tabInner, pressStyle, liftStyle]}>
        {icon}
        <Text style={[s.label, { color: palette.tabInactive }, isActive && { color: palette.tabActive, fontWeight: '600' }]} numberOfLines={1}>
          {label}
        </Text>
      </Animated.View>
    </Pressable>
  )
}

// ─── TabBar ───────────────────────────────────────────────────────────────────

export default function TabBar({ state, navigation, descriptors }: BottomTabBarProps) {
  const insets = useSafeAreaInsets()
  const { palette } = useTheme()

  function handlePress(name: string, key: string, i: number) {
    if (state.index === i) return
    const ev = navigation.emit({ type: 'tabPress', target: key, canPreventDefault: true })
    if (!ev.defaultPrevented) navigation.navigate(name as never)
  }

  const tabs = (
    <View style={s.bar}>
      {state.routes.map((route, i) => {
        const { options } = descriptors[route.key]
        const isActive = state.index === i
        const label = typeof options.tabBarLabel === 'string'
          ? options.tabBarLabel
          : (options.title ?? route.name)
        const icon = options.tabBarIcon?.({
          color: isActive ? palette.tabActive : palette.tabInactive,
          size: ICON_SIZE,
          focused: isActive,
        })

        return (
          <TabItem
            key={route.key}
            label={label}
            isActive={isActive}
            icon={icon}
            onPress={() => handlePress(route.name, route.key, i)}
          />
        )
      })}
    </View>
  )

  if (Platform.OS === 'ios') {
    return (
      <View style={s.wrapper}>
        <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={[s.overlay, { backgroundColor: palette.bg + 'B8' }]} />
        {tabs}
        {insets.bottom > 0 && (
          <View style={{ height: insets.bottom, backgroundColor: 'transparent' }} />
        )}
      </View>
    )
  }

  return (
    <View style={[s.wrapper, s.wrapperAndroid, { backgroundColor: palette.bg }]}>
      {tabs}
      {insets.bottom > 0 && (
        <View style={{ height: insets.bottom, backgroundColor: palette.bg }} />
      )}
    </View>
  )
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  wrapper: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    borderTopLeftRadius: 20, borderTopRightRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.3, shadowRadius: 12,
    elevation: 20,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  wrapperAndroid: {},
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  bar: {
    flexDirection: 'row', height: TAB_HEIGHT, alignItems: 'stretch',
  },
  tab: {
    flex: 1, alignItems: 'center', justifyContent: 'flex-start',
  },
  indicator: {
    height: 3, borderRadius: 2,
    marginBottom: 6,
  },
  tabInner: {
    alignItems: 'center', justifyContent: 'center', gap: 5,
  },
  label: {
    fontSize: 10.5, textAlign: 'center', fontWeight: '500',
  },
})
