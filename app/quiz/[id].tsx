import { useState, useRef } from 'react'
import { View, StyleSheet, Pressable, ScrollView, ImageBackground } from 'react-native'
import { useLocalSearchParams, router, Stack } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Animated, {
  FadeIn, FadeInDown, useSharedValue, useAnimatedStyle,
  withSequence, withTiming, withSpring,
} from 'react-native-reanimated'
import * as Haptics from 'expo-haptics'
import { Text } from '@/components/ui/Text'
import { useGame } from '@/contexts/GameContext'
import { getLessonById } from '@/lib/historyData'
import { getEraBackground } from '@/lib/utils'
import { parchment as P } from '@/lib/theme'

// ─── Color constants — always legible regardless of theme ────────────────────
const PARCHMENT   = P.bg
const PARCHMENT2  = P.bg2
const INK         = P.ink
const INK_DIM     = P.inkDim
const CRIMSON     = P.crimson
const FOREST      = P.forest
const GOLD        = P.gold
const CREAM_LIGHT = P.creamLight

export default function QuizScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const insets = useSafeAreaInsets()
  const { addXp, completeQuiz } = useGame()

  const lesson = getLessonById(id || '')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showExplanation, setShowExplanation] = useState(false)
  const [quizComplete, setQuizComplete] = useState(false)
  const scoreRef = useRef(0)
  const xpEarnedRef = useRef(0)

  const characterScale     = useSharedValue(1)
  const characterTranslateY = useSharedValue(0)
  const characterRotate    = useSharedValue(0)

  const characterAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: characterScale.value },
      { translateY: characterTranslateY.value },
      { rotate: `${characterRotate.value}deg` },
    ],
  }))

  if (!lesson || !lesson.quiz || lesson.quiz.length === 0) {
    return (
      <View style={s.errorScreen}>
        <Stack.Screen options={{ headerShown: false }} />
        <Text style={s.errorText}>No quiz available for this lesson.</Text>
        <Pressable onPress={() => router.back()} style={s.errorBtn}>
          <Text style={s.errorBtnText}>← Go Back</Text>
        </Pressable>
      </View>
    )
  }

  const bgSource   = getEraBackground(lesson.era)
  const question   = lesson.quiz[currentIndex]
  const isCorrect  = selectedAnswer === question?.correctIndex

  const triggerReaction = (correct: boolean) => {
    if (correct) {
      characterScale.value = withSequence(
        withTiming(1.15, { duration: 120 }),
        withSpring(1, { damping: 4 }),
      )
      characterTranslateY.value = withSequence(
        withTiming(-18, { duration: 160 }),
        withSpring(0, { damping: 3 }),
      )
    } else {
      characterRotate.value = withSequence(
        withTiming(-12, { duration: 60 }),
        withTiming(12, { duration: 110 }),
        withTiming(-10, { duration: 110 }),
        withSpring(0, { damping: 5 }),
      )
    }
  }

  const handleAnswer = (index: number) => {
    if (selectedAnswer !== null) return
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    setSelectedAnswer(index)
    const correct = index === question.correctIndex
    if (correct) {
      scoreRef.current += 1
      xpEarnedRef.current += question.xpReward
      addXp(question.xpReward)
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
    }
    triggerReaction(correct)
    setTimeout(() => setShowExplanation(true), 500)
  }

  const handleNext = () => {
    if (currentIndex < lesson.quiz.length - 1) {
      setCurrentIndex(currentIndex + 1)
      setSelectedAnswer(null)
      setShowExplanation(false)
    } else {
      completeQuiz(lesson.id, scoreRef.current)
      setQuizComplete(true)
    }
  }

  // ─── Complete Screen ───────────────────────────────────────────────────────
  if (quizComplete) {
    const finalScore = scoreRef.current
    const perfect    = finalScore === lesson.quiz.length
    const percent    = Math.round((finalScore / lesson.quiz.length) * 100)

    return (
      <ImageBackground source={bgSource} style={s.screen} blurRadius={12}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={s.completeOverlay}>
          <Animated.View entering={FadeInDown.duration(700).springify()} style={s.completeCard}>
            <Text style={s.completeEmoji}>{perfect ? '🏆' : percent >= 70 ? '⭐' : '📜'}</Text>
            <Text style={s.completeTitle}>
              {perfect ? 'PERFECT SCORE' : percent >= 70 ? 'CHAPTER SEALED' : 'ARCHIVE CLOSED'}
            </Text>
            <Text style={s.completeLesson}>{lesson.title}</Text>

            <View style={s.scoreRow}>
              <View style={[s.scoreCircle, { borderColor: percent >= 70 ? FOREST : CRIMSON }]}>
                <Text style={[s.scoreNum, { color: percent >= 70 ? FOREST : CRIMSON }]}>{percent}%</Text>
              </View>
              <Text style={s.scoreSub}>{finalScore} of {lesson.quiz.length} correct</Text>
            </View>

            {perfect && (
              <View style={s.perfectBadge}>
                <Text style={s.perfectText}>🌟 Absolute mastery achieved</Text>
              </View>
            )}

            <View style={s.xpRow}>
              <Text style={s.xpLabel}>XP Earned</Text>
              <Text style={s.xpValue}>+{xpEarnedRef.current}{perfect ? ' + 25 bonus' : ''}</Text>
            </View>

            <Pressable
              onPress={() => router.replace('/(tabs)/learn')}
              style={({ pressed }) => [s.doneBtn, pressed && { opacity: 0.8 }]}
            >
              <Text style={s.doneBtnText}>RETURN TO ARCHIVES</Text>
            </Pressable>

            {!perfect && (
              <Pressable
                onPress={() => {
                  scoreRef.current = 0
                  xpEarnedRef.current = 0
                  setCurrentIndex(0)
                  setSelectedAnswer(null)
                  setShowExplanation(false)
                  setQuizComplete(false)
                }}
                style={({ pressed }) => [s.retryBtn, pressed && { opacity: 0.7 }]}
              >
                <Text style={s.retryText}>↺ RETRY EXAM</Text>
              </Pressable>
            )}
          </Animated.View>
        </View>
      </ImageBackground>
    )
  }

  // ─── Question Screen ───────────────────────────────────────────────────────
  const progress = ((currentIndex + (showExplanation ? 1 : 0)) / lesson.quiz.length) * 100

  return (
    <ImageBackground source={bgSource} style={s.screen} blurRadius={8}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Dark overlay for readability */}
      <View style={[s.screen, s.overlay]} />

      <View style={[s.container, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 16 }]}>
        {/* ── Header ── */}
        <View style={s.header}>
          <Pressable onPress={() => router.back()} style={s.backBtn}>
            <Text style={s.backBtnText}>←</Text>
          </Pressable>
          <View style={s.headerInfo}>
            <Text style={s.headerTitle} numberOfLines={1}>EXAM: {lesson.title.toUpperCase()}</Text>
            <Text style={s.headerSub}>Question {currentIndex + 1} of {lesson.quiz.length}</Text>
          </View>
          <View style={s.scoreBadge}>
            <Text style={s.scoreBadgeText}>{scoreRef.current}/{lesson.quiz.length}</Text>
          </View>
        </View>

        {/* ── Progress bar ── */}
        <View style={s.progressBg}>
          <Animated.View style={[s.progressFill, { width: `${progress}%` }]} />
        </View>

        {/* ── Scrollable content ── */}
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View key={currentIndex} entering={FadeIn.duration(500)}>
            {/* Character */}
            {lesson.characterImage && (
              <View style={s.charWrap}>
                <Animated.Image
                  source={lesson.characterImage}
                  style={[s.charImg, characterAnimatedStyle]}
                  resizeMode="contain"
                />
              </View>
            )}

            {/* Question card */}
            <View style={s.questionCard}>
              <Text style={s.questionText}>{question.question}</Text>
            </View>

            {/* Options */}
            <View style={s.optionsWrap}>
              {question.options.map((option, index) => {
                const isSelected      = selectedAnswer === index
                const isCorrectOption = index === question.correctIndex

                let cardBg     = PARCHMENT
                let cardBorder = INK
                let textColor  = INK
                let indexBg    = PARCHMENT2
                let indexColor = INK_DIM

                if (showExplanation) {
                  if (isCorrectOption) {
                    cardBg     = '#d6f0dd'
                    cardBorder = FOREST
                    textColor  = '#1f4d2a'
                    indexBg    = FOREST
                    indexColor = PARCHMENT
                  } else if (isSelected && !isCorrectOption) {
                    cardBg     = '#f5d5d5'
                    cardBorder = CRIMSON
                    textColor  = '#6b1111'
                    indexBg    = CRIMSON
                    indexColor = PARCHMENT
                  } else {
                    cardBg    = '#f0e8d8'
                    textColor = '#8a7a6a'
                  }
                } else if (isSelected) {
                  cardBg     = '#e8d5b0'
                  cardBorder = GOLD
                }

                return (
                  <Animated.View key={index} entering={FadeInDown.delay(index * 80).springify().damping(14)}>
                    <Pressable
                      onPress={() => handleAnswer(index)}
                      disabled={showExplanation}
                      style={({ pressed }) => [
                        s.optionBtn,
                        { backgroundColor: cardBg, borderColor: cardBorder },
                        pressed && !showExplanation && { opacity: 0.8, transform: [{ scale: 0.98 }] },
                      ]}
                    >
                      <View style={[s.optionIndex, { backgroundColor: indexBg, borderColor: cardBorder }]}>
                        <Text style={[s.optionIndexText, { color: indexColor }]}>
                          {String.fromCharCode(65 + index)}
                        </Text>
                      </View>
                      <Text style={[s.optionText, { color: textColor }]}>{option}</Text>
                      {showExplanation && isCorrectOption && (
                        <Text style={{ fontSize: 20 }}>✓</Text>
                      )}
                      {showExplanation && isSelected && !isCorrectOption && (
                        <Text style={{ fontSize: 20 }}>✗</Text>
                      )}
                    </Pressable>
                  </Animated.View>
                )
              })}
            </View>

            {/* Explanation */}
            {showExplanation && (
              <Animated.View entering={FadeInDown.springify().damping(12)} style={s.explanationWrap}>
                <View style={[
                  s.explanationCard,
                  { borderTopColor: isCorrect ? FOREST : CRIMSON },
                ]}>
                  <Text style={[s.explanationVerdict, { color: isCorrect ? FOREST : CRIMSON }]}>
                    {isCorrect ? '✓ CORRECT — Well done, Scholar!' : '✗ INCORRECT — Study this carefully'}
                  </Text>
                  <Text style={s.explanationBody}>{question.explanation}</Text>
                  {isCorrect && (
                    <Text style={s.xpEarned}>+{question.xpReward} XP earned</Text>
                  )}
                </View>

                <Pressable
                  onPress={handleNext}
                  style={({ pressed }) => [s.nextBtn, pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] }]}
                >
                  <Text style={s.nextBtnText}>
                    {currentIndex < lesson.quiz.length - 1
                      ? 'NEXT QUESTION →'
                      : 'COMPLETE EXAM ✓'}
                  </Text>
                </Pressable>
              </Animated.View>
            )}
          </Animated.View>
        </ScrollView>
      </View>
    </ImageBackground>
  )
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#1a120a' },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(10,6,3,0.55)' },
  container: { flex: 1, zIndex: 1 },

  // Error state
  errorScreen: { flex: 1, backgroundColor: PARCHMENT, alignItems: 'center', justifyContent: 'center', gap: 20 },
  errorText: { fontSize: 20, fontWeight: '700', color: INK },
  errorBtn: { backgroundColor: CRIMSON, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12 },
  errorBtnText: { color: PARCHMENT, fontFamily: 'Cinzel_700Bold', fontSize: 16 },

  // Header
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 16, paddingVertical: 10,
  },
  backBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: PARCHMENT, borderWidth: 2, borderColor: INK,
    alignItems: 'center', justifyContent: 'center',
  },
  backBtnText: { fontSize: 22, fontWeight: '800', color: INK },
  headerInfo: { flex: 1 },
  headerTitle: {
    fontSize: 13, fontFamily: 'Cinzel_700Bold', color: PARCHMENT,
    letterSpacing: 1.5,
    textShadowColor: 'rgba(0,0,0,0.9)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4,
  },
  headerSub: {
    fontSize: 13, fontWeight: '600', color: '#c9b99a',
    textShadowColor: 'rgba(0,0,0,0.8)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3,
  },
  scoreBadge: {
    backgroundColor: PARCHMENT, borderWidth: 2, borderColor: INK,
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 6,
  },
  scoreBadgeText: { fontSize: 15, fontWeight: '800', color: INK },

  // Progress
  progressBg: {
    marginHorizontal: 16, height: 6, borderRadius: 3,
    backgroundColor: 'rgba(244,236,216,0.25)', overflow: 'hidden', marginBottom: 12,
  },
  progressFill: { height: '100%', backgroundColor: GOLD, borderRadius: 3 },

  // Scroll
  scrollContent: { paddingHorizontal: 16, paddingBottom: 40, gap: 14 },

  // Character
  charWrap: { alignItems: 'center', height: 130, marginBottom: 4 },
  charImg:  { width: 130, height: 130 },

  // Question card — always parchment bg + ink text = guaranteed legibility
  questionCard: {
    backgroundColor: PARCHMENT,
    borderWidth: 3, borderColor: INK,
    borderRadius: 16, padding: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 10,
  },
  questionText: {
    fontSize: 22, lineHeight: 30,
    fontWeight: '700',
    color: INK,
  },

  // Options
  optionsWrap: { gap: 10 },
  optionBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 14, borderWidth: 2, borderRadius: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.25, shadowRadius: 5,
  },
  optionIndex: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, flexShrink: 0,
  },
  optionIndexText: { fontSize: 16, fontWeight: '800' },
  optionText: {
    flex: 1, fontSize: 18, fontWeight: '700',
    lineHeight: 23,
  },

  // Explanation
  explanationWrap: { gap: 14, marginTop: 6 },
  explanationCard: {
    backgroundColor: CREAM_LIGHT, borderWidth: 2, borderColor: INK,
    borderTopWidth: 5, borderRadius: 14, padding: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 6,
  },
  explanationVerdict: {
    fontSize: 15, fontFamily: 'Cinzel_700Bold', letterSpacing: 1, marginBottom: 10,
  },
  explanationBody: {
    fontSize: 18, lineHeight: 26,
    fontWeight: '600',
    color: INK,
  },
  xpEarned: {
    fontSize: 15, fontFamily: 'Cinzel_700Bold', color: FOREST,
    marginTop: 12, letterSpacing: 0.5,
  },

  nextBtn: {
    backgroundColor: CRIMSON, borderWidth: 2, borderColor: INK,
    borderRadius: 14, paddingVertical: 16, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.35, shadowRadius: 8,
  },
  nextBtnText: { fontSize: 16, fontWeight: '800', color: PARCHMENT, letterSpacing: 2 },

  // Complete screen
  completeOverlay: {
    flex: 1, backgroundColor: 'rgba(10,6,3,0.65)',
    alignItems: 'center', justifyContent: 'center', padding: 20,
  },
  completeCard: {
    backgroundColor: PARCHMENT, borderWidth: 4, borderColor: INK,
    borderRadius: 20, padding: 28, alignItems: 'center', width: '100%', maxWidth: 440,
    shadowColor: '#000', shadowOffset: { width: 0, height: 14 }, shadowOpacity: 0.5, shadowRadius: 20,
  },
  completeEmoji: { fontSize: 64, marginBottom: 12 },
  completeTitle: {
    fontSize: 26, fontWeight: '800', color: INK,
    letterSpacing: 2, marginBottom: 4, textAlign: 'center',
  },
  completeLesson: {
    fontSize: 18, fontWeight: '700', color: CRIMSON,
    marginBottom: 20, textAlign: 'center',
  },
  scoreRow: { alignItems: 'center', gap: 8, marginBottom: 16 },
  scoreCircle: {
    width: 96, height: 96, borderRadius: 48,
    alignItems: 'center', justifyContent: 'center', borderWidth: 3,
  },
  scoreNum: { fontSize: 28, fontWeight: '800' },
  scoreSub: { fontSize: 16, fontWeight: '600', color: INK_DIM },

  perfectBadge: {
    borderWidth: 2, borderColor: GOLD, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 8, marginBottom: 12,
  },
  perfectText: { fontSize: 14, fontFamily: 'Cinzel_700Bold', color: GOLD },

  xpRow: {
    flexDirection: 'row', justifyContent: 'space-between', width: '100%',
    borderTopWidth: 2, borderTopColor: INK, paddingTop: 14, marginTop: 8, marginBottom: 24,
  },
  xpLabel: { fontSize: 16, fontWeight: '700', color: INK_DIM },
  xpValue: { fontSize: 18, fontWeight: '800', color: FOREST },

  doneBtn: {
    backgroundColor: CRIMSON, borderWidth: 2, borderColor: INK,
    borderRadius: 14, paddingVertical: 16, paddingHorizontal: 32,
    alignItems: 'center', width: '100%', marginBottom: 10,
  },
  doneBtnText: { fontSize: 16, fontWeight: '800', color: PARCHMENT, letterSpacing: 2 },
  retryBtn: { paddingVertical: 12, alignItems: 'center', width: '100%' },
  retryText: { fontSize: 14, fontFamily: 'Cinzel_700Bold', color: INK_DIM, letterSpacing: 1.5 },
})
