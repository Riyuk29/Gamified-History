// ─── Core Palette Tokens ──────────────────────────────────────────────────────

export const lightPalette = {
  // Backgrounds
  bg: '#f4ecd8',       // Parchment
  surface: '#ebd8bd',  // Darker parchment
  surface2: '#e2c59d', // Even darker parchment
  surface3: 'rgba(42,35,29,0.06)',

  // Borders
  border: '#2a231d',
  borderActive: '#a93b3b',
  accentBorder: 'rgba(201,150,42,0.4)',

  // Text — all ink-on-parchment (high contrast ✓)
  textPrimary: '#2a231d',
  textSecondary: '#5a4d41',
  textTertiary: '#a93b3b',

  // Accent
  accentLight: '#c9962a',
  accentDim: 'rgba(201,150,42,0.12)',

  // Semantic
  success: '#487a55',
  error: '#a93b3b',
  warning: '#c9962a',

  // Tab bar
  tabActive: '#a93b3b',
  tabInactive: '#5a4d41',
}

export const darkPalette = {
  // Backgrounds — night sky, but dialog boxes stay parchment
  bg: '#1a120a',        // Deep ink night
  surface: '#f4ecd8',   // Dialog boxes always parchment
  surface2: '#ebd8bd',
  surface3: 'rgba(244,236,216,0.08)',

  // Borders — parchment elements still have ink borders
  border: '#2a231d',
  borderActive: '#a93b3b',
  accentBorder: 'rgba(201,150,42,0.4)',

  // Text — on dark bg, must be light!
  textPrimary: '#f4ecd8',    // Cream on dark bg ✓
  textSecondary: '#c9b99a',  // Warm lighter cream ✓
  textTertiary: '#c9962a',   // Gold accent on dark ✓

  // Accent
  accentLight: '#c9962a',
  accentDim: 'rgba(201,150,42,0.15)',

  // Semantic
  success: '#5aa86e',
  error: '#c04c4c',
  warning: '#c9962a',

  // Tab bar
  tabActive: '#c9962a',
  tabInactive: '#6b5b45',
}

export const accentColors = {
  gold: '#c9962a',
  green: '#487a55',
  red: '#a93b3b',
}

export const semanticColors = {
  success: '#487a55',
  error: '#a93b3b',
  warning: '#c9962a',
  info: '#3a5f7a',
}

// ─── Parchment tokens — for screens that use ink-on-parchment aesthetic ──────
export const parchment = {
  bg: '#f4ecd8',
  bg2: '#ebd8bd',
  ink: '#2a231d',
  inkDim: '#5a4d41',
  crimson: '#a93b3b',
  forest: '#487a55',
  gold: '#c9962a',
  creamLight: '#fdf6ea',
}

// ─── Named constants for backward-compat (ToastContext etc.) ──────────────────
export const TAB_HEIGHT = 64
export const SURFACE2  = '#ebd8bd'
export const BORDER    = '#2a231d'
export const SUCCESS   = '#487a55'
export const ERROR     = '#a93b3b'
export const ACCENT    = '#c9962a'

// ─── Helper ───────────────────────────────────────────────────────────────────
export function withAlpha(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

// Shared type so ThemeContext can derive Palette from either palette object
export type Palette = typeof lightPalette
