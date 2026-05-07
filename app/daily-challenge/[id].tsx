import { useState, useEffect, useRef } from 'react'
import { View, StyleSheet, Pressable, ImageBackground, ScrollView } from 'react-native'
import { useLocalSearchParams, router, Stack } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Animated, { FadeIn, FadeInDown, useSharedValue, useAnimatedStyle, withSequence, withTiming, withSpring } from 'react-native-reanimated'
import * as Haptics from 'expo-haptics'
import { Text } from '@/components/ui/Text'
import { useTheme } from '@/contexts/ThemeContext'
import { useGame } from '@/contexts/GameContext'
import { DAILY_CHALLENGES } from '@/lib/historyData'
import { parchment as P } from '@/lib/theme'

export default function DailyChallengeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const insets = useSafeAreaInsets()
  const { palette } = useTheme()
  const { addXp, completeDailyChallenge, updateStreak } = useGame()

  const challenge = DAILY_CHALLENGES.find((c) => c.id === id)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showExplanation, setShowExplanation] = useState(false)
  const [timeLeft, setTimeLeft] = useState(challenge?.timeLimit || 60)
  const [isComplete, setIsComplete] = useState(false)
  const [isStarted, setIsStarted] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const scoreRef = useRef(0)

  // Character reaction animations
  const characterScale = useSharedValue(1)
  const characterRotate = useSharedValue(0)
  const characterTranslateY = useSharedValue(0)

  const characterAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: characterScale.value },
        { rotate: `${characterRotate.value}deg` },
        { translateY: characterTranslateY.value }
      ],
    }
  })

  useEffect(() => {
    if (!isStarted || isComplete || showExplanation) return
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!)
          handleTimeout()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [isStarted, currentIndex, isComplete, showExplanation])

  if (!challenge) {
    return (
      <View style={{ flex: 1, backgroundColor: palette.bg, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: palette.textPrimary }}>Challenge not found</Text>
      </View>
    )
  }

  const question = challenge.questions[currentIndex]

  const triggerReaction = (correct: boolean) => {
    if (correct) {
      characterScale.value = withSequence(
        withTiming(1.1, { duration: 100 }),
        withSpring(1, { damping: 4 })
      )
      characterTranslateY.value = withSequence(
        withTiming(-15, { duration: 150 }),
        withSpring(0, { damping: 3 })
      )
    } else {
      characterRotate.value = withSequence(
        withTiming(-10, { duration: 50 }),
        withTiming(10, { duration: 100 }),
        withTiming(-10, { duration: 100 }),
        withSpring(0, { damping: 5 })
      )
    }
  }

  const handleTimeout = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
    setSelectedAnswer(-1)
    setShowExplanation(true)
    triggerReaction(false)
  }

  const handleAnswer = (index: number) => {
    if (selectedAnswer !== null) return
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    setSelectedAnswer(index)
    const correct = index === question.correctIndex
    if (correct) {
      scoreRef.current += 1
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
    }
    triggerReaction(correct)
    setShowExplanation(true)
  }

  const handleNext = () => {
    if (currentIndex < challenge.questions.length - 1) {
      setCurrentIndex((prev) => prev + 1)
      setSelectedAnswer(null)
      setShowExplanation(false)
      setTimeLeft(challenge.timeLimit)
    } else {
      const finalScore = scoreRef.current
      const passed = finalScore >= challenge.questions.length * 0.7
      if (passed) {
        addXp(challenge.xpReward)
      }
      completeDailyChallenge(challenge.id)
      updateStreak()
      setIsComplete(true)
    }
  }

  const handleStart = () => {
    setIsStarted(true)
    setTimeLeft(challenge.timeLimit)
  }

  if (!isStarted) {
    return (
      <ImageBackground source={require('@/assets/images/main_menu_bg.png')} style={{ flex: 1, paddingTop: insets.top }} blurRadius={10}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.overlay}>
          <View style={styles.startContainer}>
            <Animated.View entering={FadeIn.duration(600)} style={styles.startCard}>
              <Text style={styles.startIcon}>👑</Text>
              <Text style={styles.startTitle}>{challenge.title}</Text>
              <Text style={styles.startDesc}>{challenge.description}</Text>
              
              <View style={styles.startMeta}>
                <View style={styles.startMetaItem}>
                  <Text style={styles.startMetaIcon}>📝</Text>
                  <Text style={styles.startMetaText}>{challenge.questions.length} Questions</Text>
                </View>
                <View style={styles.startMetaItem}>
                  <Text style={styles.startMetaIcon}>⏱️</Text>
                  <Text style={styles.startMetaText}>{challenge.timeLimit}s per question</Text>
                </View>
                <View style={styles.startMetaItem}>
                  <Text style={styles.startMetaIcon}>🏆</Text>
                  <Text style={styles.startMetaText}>+{challenge.xpReward} XP</Text>
                </View>
              </View>
              
              <Pressable onPress={handleStart} style={({ pressed }) => [styles.startButtonWrap, pressed && { transform: [{ scale: 0.95 }] }]}>
                <View style={styles.startButton}>
                  <Text style={styles.startButtonText}>ACCEPT DECREE</Text>
                </View>
              </Pressable>
              
              <Pressable onPress={() => router.back()} style={styles.cancelLink}>
                <Text style={styles.cancelText}>Return to Archives</Text>
              </Pressable>
            </Animated.View>
          </View>
        </View>
      </ImageBackground>
    )
  }

  if (isComplete) {
    const finalScore = scoreRef.current
    const percent = Math.round((finalScore / challenge.questions.length) * 100)
    const passed = percent >= 70

    return (
      <ImageBackground source={require('@/assets/images/main_menu_bg.png')} style={{ flex: 1, paddingTop: insets.top }} blurRadius={10}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.overlay}>
          <View style={styles.completeContainer}>
            <Animated.View entering={FadeIn.duration(600)} style={styles.completeCard}>
              <Text style={styles.completeIcon}>{passed ? '🏆' : '📜'}</Text>
              <Text style={styles.completeTitle}>{passed ? 'ROYAL DECREE FULFILLED' : 'FURTHER STUDY REQUIRED'}</Text>
              
              <View style={styles.scoreCircle}>
                <Text style={styles.scorePercent}>{percent}%</Text>
              </View>
              <Text style={styles.scoreDetail}>{finalScore} of {challenge.questions.length} verified correct</Text>
              
              {passed && (
                <View style={styles.bonusBadge}>
                  <Text style={styles.bonusText}>🔥 Streak Extended! +{challenge.xpReward} XP</Text>
                </View>
              )}
              
              <Pressable onPress={() => router.replace('/(tabs)/daily')} style={({ pressed }) => [styles.doneBtnWrap, pressed && { transform: [{ scale: 0.95 }] }]}>
                <View style={styles.doneButton}>
                  <Text style={styles.doneButtonText}>RETURN TO MENU</Text>
                </View>
              </Pressable>
            </Animated.View>
          </View>
        </View>
      </ImageBackground>
    )
  }

  const timerPercent = (timeLeft / challenge.timeLimit) * 100
  const isDanger = timeLeft <= 5

  return (
    <ImageBackground source={require('@/assets/images/main_menu_bg.png')} style={{ flex: 1, paddingTop: insets.top }} blurRadius={10}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.overlay}>
        
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn} accessibilityLabel="Go back">
            <Text style={{ color: P.ink, fontSize: 24, fontWeight: '900' }}>←</Text>
          </Pressable>
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>ROYAL EXAM</Text>
            <Text style={styles.headerSub}>Decree {currentIndex + 1} of {challenge.questions.length}</Text>
          </View>
          <View style={[styles.timerBadge, isDanger && { borderColor: P.crimson, backgroundColor: 'rgba(169,59,59,0.1)' }]}>
            <Text style={[styles.timerText, isDanger && { color: P.crimson }]}>{timeLeft}s</Text>
          </View>
        </View>
        
        <View style={styles.timerBarWrap}>
          <View style={styles.timerBarBg}>
            <View style={[styles.timerBarFill, { width: `${timerPercent}%` }, isDanger && { backgroundColor: P.crimson }]} />
          </View>
        </View>
        
        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Animated.View key={currentIndex} entering={FadeIn.duration(400)}>
            
            <View style={styles.characterContainer}>
              <Animated.View style={[styles.characterPlaceholder, characterAnimatedStyle]}>
                <Text style={{ fontSize: 60 }}>👑</Text>
              </Animated.View>
            </View>

            <View style={styles.questionWrap}>
              <Text style={styles.questionText}>{question.question}</Text>
            </View>

            <View style={styles.optionsWrap}>
              {question.options.map((option, index) => {
                const isSelected = selectedAnswer === index
                const isCorrectOption = index === question.correctIndex
                
                let optionStyle: any[] = [styles.optionButton]
                let textStyle: any[] = [styles.optionText]
                let indexStyle: any[] = [styles.optionIndex]
                
                if (showExplanation) {
                  if (isCorrectOption) {
                    optionStyle = [styles.optionButton, styles.optionCorrect]
                    textStyle = [styles.optionText, { color: P.bg }]
                    indexStyle = [styles.optionIndex, { backgroundColor: P.bg }]
                  } else if (isSelected && !isCorrectOption) {
                    optionStyle = [styles.optionButton, styles.optionIncorrect]
                    textStyle = [styles.optionText, { color: P.bg }]
                    indexStyle = [styles.optionIndex, { backgroundColor: P.bg }]
                  }
                } else if (isSelected) {
                  optionStyle = [styles.optionButton, { backgroundColor: 'rgba(42,35,29,0.1)' }]
                }

                return (
                  <Animated.View key={index} entering={FadeInDown.delay(index * 60).duration(250)}>
                    <Pressable
                      onPress={() => handleAnswer(index)}
                      disabled={showExplanation}
                      style={({ pressed }) => [optionStyle, pressed && !showExplanation && { backgroundColor: 'rgba(42,35,29,0.05)' }]}
                      accessibilityLabel={`Option ${String.fromCharCode(65 + index)}: ${option}`}
                    >
                      <View style={indexStyle}>
                        <Text style={[styles.optionIndexText, (showExplanation && (isCorrectOption || isSelected)) && { color: isCorrectOption ? P.forest : P.crimson }]}>
                          {String.fromCharCode(65 + index)}
                        </Text>
                      </View>
                      <Text style={textStyle}>{option}</Text>
                    </Pressable>
                  </Animated.View>
                )
              })}
            </View>
            
            {showExplanation && (
              <Animated.View entering={FadeIn.duration(400)} style={styles.explanationWrap}>
                <View style={[styles.explanationCard, { borderTopColor: selectedAnswer === question.correctIndex ? P.forest : P.crimson }]}>
                  <Text style={[styles.explanationTitle, { color: selectedAnswer === question.correctIndex ? P.forest : P.crimson }]}>
                    {selectedAnswer === question.correctIndex ? '✓ CORRECT' : selectedAnswer === -1 ? '⏱ TIME EXPIRED' : '✗ INCORRECT'}
                  </Text>
                  <Text style={styles.explanationText}>{question.explanation}</Text>
                </View>
                
                <Pressable onPress={handleNext} style={({ pressed }) => [styles.nextBtnWrap, pressed && { transform: [{ scale: 0.95 }] }]}>
                  <View style={styles.nextGrad}>
                    <Text style={styles.nextText}>{currentIndex < challenge.questions.length - 1 ? 'PROCEED TO NEXT DECREE' : 'COMPLETE EVALUATION'}</Text>
                  </View>
                </Pressable>
              </Animated.View>
            )}
          </Animated.View>
        </ScrollView>
      </View>
    </ImageBackground>
  )
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  
  startContainer: { flex: 1, justifyContent: 'center', paddingHorizontal: 20 },
  startCard: { 
    backgroundColor: P.bg2, borderRadius: 24, padding: 32, alignItems: 'center', gap: 12,
    borderWidth: 2, borderColor: P.crimson,
    shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.4, shadowRadius: 10
  },
  startIcon: { fontSize: 64, marginBottom: 8 },
  startTitle: { fontSize: 28, fontWeight: '800', color: P.ink, textAlign: 'center' },
  startDesc: { fontSize: 16, fontWeight: '600', color: P.ink, textAlign: 'center', lineHeight: 22 },
  startMeta: { gap: 12, marginTop: 16, width: '100%', borderTopWidth: 1, borderTopColor: 'rgba(42,35,29,0.2)', paddingTop: 16 },
  startMetaItem: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  startMetaIcon: { fontSize: 20 },
  startMetaText: { fontSize: 16, fontWeight: '700', color: P.ink },
  startButtonWrap: { width: '100%', marginTop: 24 },
  startButton: { paddingVertical: 18, borderRadius: 12, borderWidth: 2, borderColor: P.ink, backgroundColor: P.crimson, alignItems: 'center' },
  startButtonText: { fontSize: 16, fontWeight: '800', color: P.bg, letterSpacing: 2 },
  cancelLink: { paddingVertical: 12, marginTop: 8 },
  cancelText: { fontSize: 14, fontFamily: 'Cinzel_700Bold', color: P.ink, letterSpacing: 1 },
  
  completeContainer: { flex: 1, justifyContent: 'center', paddingHorizontal: 20 },
  completeCard: { 
    backgroundColor: P.bg2, borderRadius: 24, padding: 32, alignItems: 'center', gap: 12,
    borderWidth: 2, borderColor: P.crimson,
    shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.4, shadowRadius: 10
  },
  completeIcon: { fontSize: 64, marginBottom: 8 },
  completeTitle: { fontSize: 24, fontWeight: '800', color: P.ink, textAlign: 'center', letterSpacing: 1 },
  scoreCircle: { width: 100, height: 100, borderRadius: 50, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: P.crimson, marginVertical: 16 },
  scorePercent: { fontSize: 32, fontWeight: '800', color: P.crimson },
  scoreDetail: { fontSize: 18, fontWeight: '700', color: P.ink },
  bonusBadge: { backgroundColor: P.forest, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, marginTop: 12, borderWidth: 1, borderColor: P.ink },
  bonusText: { fontSize: 14, fontFamily: 'Cinzel_700Bold', color: P.bg },
  doneBtnWrap: { width: '100%', marginTop: 24 },
  doneButton: { paddingVertical: 18, borderRadius: 12, borderWidth: 2, borderColor: P.ink, backgroundColor: P.crimson, alignItems: 'center' },
  doneButtonText: { fontSize: 16, fontWeight: '800', color: P.bg, letterSpacing: 2 },

  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingVertical: 12, marginTop: 10 },
  backBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: P.ink, backgroundColor: P.bg },
  headerInfo: { flex: 1, gap: 2 },
  headerTitle: { fontSize: 16, fontWeight: '800', color: P.bg, letterSpacing: 2 },
  headerSub: { fontSize: 14, fontWeight: '600', color: P.bg2, letterSpacing: 1 },
  timerBadge: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, borderWidth: 2, borderColor: P.ink, backgroundColor: P.bg },
  timerText: { fontSize: 16, fontWeight: '800', color: P.ink },
  
  timerBarWrap: { paddingHorizontal: 20, marginBottom: 16 },
  timerBarBg: { height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.3)' },
  timerBarFill: { height: '100%', borderRadius: 3, backgroundColor: P.bg },
  
  content: { paddingHorizontal: 20, paddingBottom: 40, gap: 16 },
  
  characterContainer: { alignItems: 'center', justifyContent: 'center', marginBottom: 16, height: 100 },
  characterPlaceholder: { width: 100, height: 100, borderRadius: 50, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: P.ink, backgroundColor: P.bg, zIndex: 2 },

  questionWrap: { backgroundColor: P.bg, borderRadius: 16, padding: 20, borderWidth: 2, borderColor: P.ink, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 4 },
  questionText: { fontSize: 22, lineHeight: 30, fontWeight: '700', color: P.ink },
  
  optionsWrap: { gap: 12 },
  optionButton: { flexDirection: 'row', alignItems: 'center', gap: 16, borderRadius: 12, padding: 16, borderWidth: 2, borderColor: P.ink, backgroundColor: P.bg, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 2 },
  optionCorrect: { backgroundColor: P.forest },
  optionIncorrect: { backgroundColor: P.crimson },
  optionIndex: { width: 32, height: 32, borderRadius: 8, backgroundColor: 'rgba(42,35,29,0.1)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: P.ink },
  optionIndexText: { fontSize: 14, fontWeight: '800', color: P.ink },
  optionText: { flex: 1, fontSize: 18, fontWeight: '600', color: P.ink },
  
  explanationWrap: { gap: 16, marginTop: 10 },
  explanationCard: { backgroundColor: P.bg, padding: 24, borderRadius: 16, borderWidth: 2, borderColor: P.ink, borderTopWidth: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 4 },
  explanationTitle: { fontSize: 16, fontWeight: '800', letterSpacing: 2, marginBottom: 12 },
  explanationText: { fontSize: 18, lineHeight: 26, fontWeight: '600', fontStyle: 'italic', color: P.ink },
  
  nextBtnWrap: { width: '100%' },
  nextGrad: { backgroundColor: P.crimson, paddingVertical: 18, alignItems: 'center', borderRadius: 12, borderWidth: 2, borderColor: P.ink },
  nextText: { fontSize: 16, fontWeight: '800', color: P.bg, letterSpacing: 2 },
})
