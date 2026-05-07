import { useEffect, useMemo } from 'react'
import React from 'react'
import { StyleSheet, View, type ViewStyle } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { AnimatedCharacter } from '@/components/game/AnimatedCharacter'
import { Text } from '@/components/ui/Text'
import { useTheme } from '@/contexts/ThemeContext'

type SplineStageProps = {
  url?: string
  style?: ViewStyle
}

const SPLINE_SCRIPT_ID = 'spline-viewer-script'
const SPLINE_SCRIPT_SRC = 'https://unpkg.com/@splinetool/viewer@1.12.91/build/spline-viewer.js'

function isValidSplineUrl(url?: string) {
  return !!url && url !== 'undefined' && /^https?:\/\//.test(url)
}

export function SplineStage({ url, style }: SplineStageProps) {
  const { palette, accent, accentLight } = useTheme()
  const canRenderSpline = isValidSplineUrl(url)

  useEffect(() => {
    if (!canRenderSpline || typeof document === 'undefined') return
    if (document.getElementById(SPLINE_SCRIPT_ID)) return

    const script = document.createElement('script')
    script.id = SPLINE_SCRIPT_ID
    script.type = 'module'
    script.src = SPLINE_SCRIPT_SRC
    document.head.appendChild(script)
  }, [canRenderSpline])

  const splineViewer = useMemo(() => {
    if (!canRenderSpline) return null
    return React.createElement('spline-viewer', {
      url,
      style: {
        width: '100%',
        height: '100%',
        display: 'block',
      },
    })
  }, [canRenderSpline, url])

  return (
    <View style={[styles.wrap, { borderColor: palette.accentBorder }, style]}>
      {splineViewer ? (
        <View style={styles.splineHost}>{splineViewer}</View>
      ) : (
        <>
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
            Spline stage ready. Set EXPO_PUBLIC_SPLINE_SCENE_URL to load your 3D scene.
          </Text>
        </>
      )}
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
  splineHost: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#05070d',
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
