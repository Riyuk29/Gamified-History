import React, { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import * as Haptics from 'expo-haptics'
import { getLevelFromXp, getRank, getXpForLevel, getLessonById, type Lesson, type EraId, type RegionId } from '@/lib/historyData'

type GameState = {
  xp: number
  gems: number
  streak: number
  lastActiveDate: string
  completedLessons: string[]
  completedQuizzes: string[] // lesson ids where quiz was completed
  perfectQuizzes: string[] // lesson ids where quiz was 100%
  unlockedEras: EraId[]
  unlockedRegions: RegionId[]
  dailyChallengeCompleted: string[] // challenge ids
  storyChoices: Record<string, string> // lessonId -> choiceId
  rewardedAchievements: string[] // achievement ids that have been gem-claimed
}

type GameContextType = {
  state: GameState
  isLoading: boolean
  addXp: (amount: number) => void
  addGems: (amount: number) => void
  completeLesson: (lessonId: string) => void
  completeQuiz: (lessonId: string, score: number) => void
  completeDailyChallenge: (challengeId: string) => void
  recordStoryChoice: (lessonId: string, choiceId: string) => void
  unlockEra: (era: EraId) => void
  unlockRegion: (region: RegionId) => void
  updateStreak: () => void
  getLevel: () => { level: number; currentXp: number; xpToNext: number }
  getRankInfo: () => { name: string; color: string }
  isLessonCompleted: (id: string) => boolean
  isLessonUnlocked: (lesson: Lesson) => boolean
  isQuizPerfect: (id: string) => boolean
  getDailyChallengeStatus: (id: string) => boolean
  resetProgress: () => void
  claimAchievementReward: (id: string) => void
}

const STORAGE_KEY = 'historyquest_game_state'

const defaultState: GameState = {
  xp: 0,
  gems: 50,
  streak: 0,
  lastActiveDate: '',
  completedLessons: [],
  completedQuizzes: [],
  perfectQuizzes: [],
  unlockedEras: ['ancient'],
  unlockedRegions: ['europe', 'asia', 'africa', 'middle-east'],
  dailyChallengeCompleted: [],
  storyChoices: {},
  rewardedAchievements: [],
}

const GameContext = createContext<GameContextType | null>(null)

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>(defaultState)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadState()
  }, [])

  const loadState = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY)
      if (stored) {
        try {
          const parsed = JSON.parse(stored) as GameState
          setState({ ...defaultState, ...parsed })
        } catch (parseError) {
          // Corrupted JSON — back it up and start fresh so user isn't silently stuck
          console.warn('[GameContext] Corrupted save data, resetting:', parseError)
          await AsyncStorage.setItem(STORAGE_KEY + '_backup', stored)
          await AsyncStorage.removeItem(STORAGE_KEY)
          setState(defaultState)
        }
      }
    } catch (e) {
      console.warn('Failed to load game state:', e)
    } finally {
      setIsLoading(false)
    }
  }

  const saveState = useCallback(async (newState: GameState) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newState))
    } catch (e) {
      console.warn('Failed to save game state:', e)
    }
  }, [])

  const updateState = useCallback((updater: (prev: GameState) => GameState) => {
    setState((prev) => {
      const next = updater(prev)
      saveState(next)
      return next
    })
  }, [saveState])

  const addXp = useCallback((amount: number) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    updateState((prev) => ({ ...prev, xp: prev.xp + amount }))
  }, [updateState])

  const addGems = useCallback((amount: number) => {
    updateState((prev) => ({ ...prev, gems: prev.gems + amount }))
  }, [updateState])

  const completeLesson = useCallback((lessonId: string) => {
    updateState((prev) => {
      if (prev.completedLessons.includes(lessonId)) return prev
      return { ...prev, completedLessons: [...prev.completedLessons, lessonId] }
    })
  }, [updateState])

  const completeQuiz = useCallback((lessonId: string, score: number) => {
    updateState((prev) => {
      const newQuizzes = prev.completedQuizzes.includes(lessonId)
        ? prev.completedQuizzes
        : [...prev.completedQuizzes, lessonId]
      const lesson = getLessonById(lessonId)
      const total = lesson?.quiz.length ?? 0
      const isPerfect = total > 0 && score === total
      const newPerfect = isPerfect && !prev.perfectQuizzes.includes(lessonId)
        ? [...prev.perfectQuizzes, lessonId]
        : prev.perfectQuizzes
      return { ...prev, completedQuizzes: newQuizzes, perfectQuizzes: newPerfect }
    })
  }, [updateState])

  const completeDailyChallenge = useCallback((challengeId: string) => {
    updateState((prev) => {
      if (prev.dailyChallengeCompleted.includes(challengeId)) return prev
      return { ...prev, dailyChallengeCompleted: [...prev.dailyChallengeCompleted, challengeId] }
    })
  }, [updateState])

  const recordStoryChoice = useCallback((lessonId: string, choiceId: string) => {
    updateState((prev) => ({
      ...prev,
      storyChoices: { ...prev.storyChoices, [lessonId]: choiceId },
    }))
  }, [updateState])

  const unlockEra = useCallback((era: EraId) => {
    updateState((prev) => {
      if (prev.unlockedEras.includes(era)) return prev
      return { ...prev, unlockedEras: [...prev.unlockedEras, era] }
    })
  }, [updateState])

  const unlockRegion = useCallback((region: RegionId) => {
    updateState((prev) => {
      if (prev.unlockedRegions.includes(region)) return prev
      return { ...prev, unlockedRegions: [...prev.unlockedRegions, region] }
    })
  }, [updateState])

  const updateStreak = useCallback(() => {
    // Use local date (not UTC) to avoid timezone-caused streak resets
    const today = new Date().toLocaleDateString('en-CA') // YYYY-MM-DD in local tz
    updateState((prev) => {
      if (prev.lastActiveDate === today) return prev
      const yesterday = new Date(Date.now() - 86400000).toLocaleDateString('en-CA')
      const newStreak = prev.lastActiveDate === yesterday ? prev.streak + 1 : 1
      return { ...prev, streak: newStreak, lastActiveDate: today }
    })
  }, [updateState])

  const getLevel = useCallback(() => {
    return getLevelFromXp(state.xp)
  }, [state.xp])

  const getRankInfo = useCallback(() => {
    return getRank(state.xp)
  }, [state.xp])

  const isLessonCompleted = useCallback((id: string) => {
    return state.completedLessons.includes(id)
  }, [state.completedLessons])

  const isLessonUnlocked = useCallback((lesson: Lesson) => {
    if (lesson.prerequisiteIds && lesson.prerequisiteIds.length > 0) {
      return lesson.prerequisiteIds.every((id) => state.completedLessons.includes(id))
    }
    return true
  }, [state.completedLessons])

  const isQuizPerfect = useCallback((id: string) => {
    return state.perfectQuizzes.includes(id)
  }, [state.perfectQuizzes])

  const getDailyChallengeStatus = useCallback((id: string) => {
    return state.dailyChallengeCompleted.includes(id)
  }, [state.dailyChallengeCompleted])

  const resetProgress = useCallback(() => {
    // Use updateState so the save is always in sync with the new state
    updateState(() => defaultState)
  }, [updateState])

  const claimAchievementReward = useCallback((id: string) => {
    updateState((prev) => {
      if (prev.rewardedAchievements.includes(id)) return prev
      return { ...prev, gems: prev.gems + 25, rewardedAchievements: [...prev.rewardedAchievements, id] }
    })
  }, [updateState])

  return (
    <GameContext.Provider
      value={{
        state,
        isLoading,
        addXp,
        addGems,
        completeLesson,
        completeQuiz,
        completeDailyChallenge,
        recordStoryChoice,
        unlockEra,
        unlockRegion,
        updateStreak,
        getLevel,
        getRankInfo,
        isLessonCompleted,
        isLessonUnlocked,
        isQuizPerfect,
        getDailyChallengeStatus,
        resetProgress,
        claimAchievementReward,
      }}
    >
      {children}
    </GameContext.Provider>
  )
}

export function useGame(): GameContextType {
  const ctx = useContext(GameContext)
  if (!ctx) throw new Error('useGame must be used inside GameProvider')
  return ctx
}
