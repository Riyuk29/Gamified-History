import React, { useEffect, useState } from 'react'
import { View, StyleSheet, Platform } from 'react-native'
import { Stack, useNavigationContainerRef } from 'expo-router'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '@/lib/queryClient'

import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { StatusBar } from 'expo-status-bar'
import { useFonts } from 'expo-font'
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing } from 'react-native-reanimated'

import {
  Cinzel_400Regular,
  Cinzel_600SemiBold,
  Cinzel_700Bold,
  Cinzel_900Black,
} from '@expo-google-fonts/cinzel'

import {
  CinzelDecorative_400Regular,
  CinzelDecorative_700Bold,
  CinzelDecorative_900Black,
} from '@expo-google-fonts/cinzel-decorative'

import {
  CormorantGaramond_300Light,
  CormorantGaramond_300Light_Italic,
  CormorantGaramond_400Regular,
  CormorantGaramond_400Regular_Italic,
  CormorantGaramond_600SemiBold,
  CormorantGaramond_600SemiBold_Italic,
  CormorantGaramond_700Bold,
  CormorantGaramond_700Bold_Italic,
} from '@expo-google-fonts/cormorant-garamond'

import { ThemeProvider } from '@/contexts/ThemeContext'
import { GameProvider, useGame } from '@/contexts/GameContext'
import { ToastProvider } from '@/contexts/ToastContext'
import { useTheme } from '@/contexts/ThemeContext'
import OfflineBanner from '@/components/OfflineBanner'
import OfflineOverlay from '@/components/OfflineOverlay'
import { Text } from '@/components/ui/Text'

// ─── Branded splash ───────────────────────────────────────────────────────────
function SplashScreen() {
  const pulse = useSharedValue(1)
  useEffect(() => {
    pulse.value = withRepeat(withTiming(0.4, { duration: 1000, easing: Easing.inOut(Easing.ease) }), -1, true)
  }, [])
  const glowStyle = useAnimatedStyle(() => ({ opacity: pulse.value }))

  return (
    <View style={splash.screen}>
      <Animated.View style={[splash.glow, glowStyle]} />
      <Text style={splash.title}>AETERNA</Text>
      <Text style={splash.sub}>Loading the Archives…</Text>
    </View>
  )
}

const splash = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#1a120a', alignItems: 'center', justifyContent: 'center', gap: 16 },
  glow: { position: 'absolute', width: 260, height: 260, borderRadius: 130, backgroundColor: 'rgba(201,150,42,0.18)' },
  title: { fontSize: 48, fontFamily: 'Cinzel_900Black', color: '#f4ecd8', letterSpacing: 4 },
  sub: { fontSize: 16, fontFamily: 'CormorantGaramond_400Regular_Italic', color: '#c9b99a', letterSpacing: 1 },
})

function ErrorFallback() {
  return (
    <View style={eb.container}>
      <Text style={eb.title}>System Archival Error</Text>
      <Text style={eb.subtitle}>The timeline has fractured. Please recalibrate the neural engine (Restart App).</Text>
    </View>
  )
}

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false }
  static getDerivedStateFromError() { return { hasError: true } }
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[ErrorBoundary]', error, info)
  }
  render() {
    if (this.state.hasError) return <ErrorFallback />
    return this.props.children
  }
}

const eb = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#070503', alignItems: 'center', justifyContent: 'center', padding: 32 },
  title: { color: '#c9962a', fontSize: 24, fontWeight: '700', marginBottom: 10, textAlign: 'center', fontFamily: 'Cinzel_700Bold' },
  subtitle: { color: '#a08860', fontSize: 16, textAlign: 'center', lineHeight: 24, fontFamily: 'CormorantGaramond_400Regular' },
})

function RootLayoutInner() {
  const { palette, isDark } = useTheme()
  const { isLoading } = useGame()

  if (isLoading) return <SplashScreen />

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg }}>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          contentStyle: { backgroundColor: palette.bg },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="lesson/[id]" />
        <Stack.Screen name="quiz/[id]" />
        <Stack.Screen name="daily-challenge/[id]" />
        <Stack.Screen name="settings" />
      </Stack>
      <OfflineBanner />
      <OfflineOverlay />
      <StatusBar style="light" translucent={Platform.OS === 'android'} backgroundColor={Platform.OS === 'android' ? palette.bg : undefined} />
    </View>
  )
}

function RootLayout() {
  const navigationRef = useNavigationContainerRef()
  const [fontsLoaded] = useFonts({
    Cinzel_400Regular,
    Cinzel_600SemiBold,
    Cinzel_700Bold,
    Cinzel_900Black,
    CinzelDecorative_400Regular,
    CinzelDecorative_700Bold,
    CinzelDecorative_900Black,
    CormorantGaramond_300Light,
    CormorantGaramond_300Light_Italic,
    CormorantGaramond_400Regular,
    CormorantGaramond_400Regular_Italic,
    CormorantGaramond_600SemiBold,
    CormorantGaramond_600SemiBold_Italic,
    CormorantGaramond_700Bold,
    CormorantGaramond_700Bold_Italic,
  })

  if (!fontsLoaded) return <SplashScreen />

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <GameProvider>
            <ToastProvider>
              <SafeAreaProvider>
              <GestureHandlerRootView style={{ flex: 1 }}>
                <BottomSheetModalProvider>
                  <RootLayoutInner />
                </BottomSheetModalProvider>
              </GestureHandlerRootView>
              </SafeAreaProvider>
            </ToastProvider>
          </GameProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  )
}

export default RootLayout
