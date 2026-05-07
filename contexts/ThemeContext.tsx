import React, { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import { useColorScheme } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import {
  lightPalette,
  darkPalette,
  accentColors,
  semanticColors,
  type Palette,
} from '@/lib/theme'

export type ColorMode = 'light' | 'dark'

type ThemeContextType = {
  mode: ColorMode
  palette: Palette
  isDark: boolean
  toggleTheme: () => void
  setTheme: (mode: ColorMode) => void
  accent: string
  accentLight: string
  error: string
  success: string
  warning: string
}

const STORAGE_KEY = 'historyquest_theme'

const ThemeContext = createContext<ThemeContextType | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme()
  const [mode, setMode] = useState<ColorMode>('dark')

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((stored) => {
      if (stored === 'dark' || stored === 'light') {
        setMode(stored)
      } else {
        setMode(systemScheme === 'light' ? 'light' : 'dark')
      }
    })
  }, [])

  const toggleTheme = useCallback(() => {
    const next = mode === 'dark' ? 'light' : 'dark'
    setMode(next)
    AsyncStorage.setItem(STORAGE_KEY, next)
  }, [mode])

  const setTheme = useCallback((m: ColorMode) => {
    setMode(m)
    AsyncStorage.setItem(STORAGE_KEY, m)
  }, [])

  const palette = mode === 'dark' ? darkPalette : lightPalette

  return (
    <ThemeContext.Provider
      value={{
        mode,
        palette,
        isDark: mode === 'dark',
        toggleTheme,
        setTheme,
        accent: accentColors.gold,
        accentLight: palette.accentLight,
        error: semanticColors.error,
        success: semanticColors.success,
        warning: semanticColors.warning,
      }}
    >
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme(): ThemeContextType {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider')
  return ctx
}
