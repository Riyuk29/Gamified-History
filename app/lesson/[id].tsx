import React, { useState, useEffect } from 'react'
import { View, StyleSheet, Pressable, ImageBackground } from 'react-native'
import { router, useLocalSearchParams, Stack } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Animated, {
  FadeInDown, useSharedValue, useAnimatedStyle,
  withSequence, withTiming, withSpring, withRepeat,
} from 'react-native-reanimated'
import * as Haptics from 'expo-haptics'

import { Text } from '@/components/ui/Text'
import { useGame } from '@/contexts/GameContext'
import { getLessonById, type StoryChoice } from '@/lib/historyData'
import { getEraBackground } from '@/lib/utils'
import { parchment as P } from '@/lib/theme'

// ─── Color constants — always visible on any background ──────────────────────
const PARCHMENT  = P.bg
const PARCHMENT2 = P.bg2
const INK        = P.ink
const INK_DIM    = P.inkDim
const CRIMSON    = P.crimson
const FOREST     = P.forest

const AnimatedPressable = Animated.createAnimatedComponent(Pressable)
const AnimatedImage = Animated.Image
const AnimatedView = Animated.View


export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const insets = useSafeAreaInsets()
  const { recordStoryChoice, completeLesson, addXp } = useGame()

  const lesson = getLessonById(id || '')
  const [currentNodeIndex, setCurrentNodeIndex] = useState(0)
  const [choiceSelected, setChoiceSelected] = useState(false)
  const [isFinished, setIsFinished] = useState(false)

  const floatY = useSharedValue(0)
  const charScale = useSharedValue(1)

  useEffect(() => {
    floatY.value = withRepeat(withTiming(-8, { duration: 2200 }), -1, true)
  }, [])

  const charAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }, { scale: charScale.value }],
  }))

  if (!lesson) {
    return (
      <View style={s.errorScreen}>
        <Stack.Screen options={{ headerShown: false }} />
        <Text style={s.errorText}>Archive Corrupted</Text>
        <Pressable onPress={() => router.back()} style={s.errorBtn}>
          <Text style={s.errorBtnText}>← Return</Text>
        </Pressable>
      </View>
    )
  }

  const currentNode = lesson.storyNodes[currentNodeIndex]
  if (!currentNode) return null

  const triggerReaction = () => {
    charScale.value = withSequence(
      withTiming(1.08, { duration: 120 }),
      withSpring(1, { damping: 10, stiffness: 100 }),
    )
  }

  const handleChoice = (choice: StoryChoice | { id: string }) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    setChoiceSelected(true)
    recordStoryChoice(lesson.id, choice.id)
    triggerReaction()

    setTimeout(() => {
      if (currentNodeIndex < lesson.storyNodes.length - 1) {
        setCurrentNodeIndex(currentNodeIndex + 1)
        setChoiceSelected(false)
      } else {
        completeLesson(lesson.id)
        addXp(20)
        setIsFinished(true)
      }
    }, 600)
  }

  const bgSource    = getEraBackground(lesson.era)
  const charSource  = lesson.characterImage
  const speakerName = lesson.historicalFigure ?? lesson.title

  // ─── Chapter Complete Screen ──────────────────────────────────────────────
  if (isFinished) {
    return (
      <ImageBackground source={bgSource} style={s.screen} blurRadius={12}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={s.completeOverlay}>
          <View style={s.completeCard}>
            <AnimatedView entering={FadeInDown.duration(700).springify()}>
              <Text style={s.completeTitle}>CHAPTER COMPLETE</Text>
              <Text style={s.completeLesson}>{lesson.title}</Text>
              <View style={s.divider} />
              <Text style={s.rewardText}>+20 XP Gained</Text>

              <Pressable
                onPress={() => router.replace(`/quiz/${lesson.id}`)}
                style={({ pressed }) => [s.primaryBtn, pressed && { opacity: 0.82 }]}
              >
                <Text style={s.primaryBtnText}>COMMENCE EXAM →</Text>
              </Pressable>

              <Pressable
                onPress={() => router.replace('/(tabs)/learn')}
                style={({ pressed }) => [s.secondaryBtn, pressed && { opacity: 0.75 }]}
              >
                <Text style={s.secondaryBtnText}>RETURN TO MENU</Text>
              </Pressable>
            </AnimatedView>
          </View>
        </View>
      </ImageBackground>
    )
  }

  // ─── Story Mode Layout ────────────────────────────────────────────────────
  // Layout: full-screen bg image → character in upper half → choices + dialog anchored to bottom
  return (
    <ImageBackground source={bgSource} style={s.screen}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* ── Top nav ── */}
      <View style={[s.topNav, { marginTop: insets.top + 4 }]}>
        <Pressable onPress={() => router.back()} style={s.navBtn}>
          <Text style={s.navBtnText}>←</Text>
        </Pressable>
        <View style={s.eraBadge}>
          <Text style={s.eraBadgeText}>{lesson.icon} {lesson.title.toUpperCase()}</Text>
        </View>
        <Pressable onPress={() => router.push('/(tabs)/learn')} style={s.navBtn}>
          <Text style={s.navBtnText}>M</Text>
        </Pressable>
      </View>

      {/* ── Main Layout: Flex Container ── */}
      <View style={s.mainLayout}>
        
        {/* ── Upper Half: Character ── */}
        <View style={s.charArea} pointerEvents="none">
          {charSource ? (
            <AnimatedImage
              source={charSource}
              style={[s.charSprite, charAnimatedStyle]}
              resizeMode="contain"
            />
          ) : (
            <AnimatedView style={[s.charPlaceholder, charAnimatedStyle]}>
              <Text style={{ fontSize: 90 }}>{lesson.icon}</Text>
            </AnimatedView>
          )}
        </View>

        {/* ── Lower Half: Choices & Dialog ── */}
        <View style={[s.bottomPanel, { paddingBottom: Math.max(insets.bottom + 12, 24) }]}>
          {/* Choices */}
          <View style={s.choicesWrap}>
            {currentNode.choices?.map((choice, idx) => (
              <AnimatedView key={choice.id} entering={FadeInDown.delay(200 + idx * 90).springify()}>
                <Pressable
                  onPress={() => handleChoice(choice)}
                  disabled={choiceSelected}
                  style={({ pressed }) => [
                    s.choiceBtn,
                    pressed && s.choiceBtnPressed,
                    choiceSelected && { opacity: 0.5 },
                  ]}
                >
                  <Text style={s.choiceText}>{choice.text}</Text>
                </Pressable>
              </AnimatedView>
            ))}

            {/* No choices → Continue button */}
            {(!currentNode.choices || currentNode.choices.length === 0) && (
              <AnimatedView entering={FadeInDown.delay(200).springify()}>
                <Pressable
                  onPress={() => handleChoice({ id: 'continue' })}
                  disabled={choiceSelected}
                  style={({ pressed }) => [
                    s.choiceBtn, s.choiceContinue,
                    pressed && s.choiceBtnPressed,
                    choiceSelected && { opacity: 0.5 },
                  ]}
                >
                  <Text style={s.choiceText}>Continue the story… ›</Text>
                </Pressable>
              </AnimatedView>
            )}
          </View>

        {/* Dialog box */}
        <View style={s.dialogBox}>
          <View style={s.nameTagRow}>
            <View style={s.nameTag}>
              <Text style={s.nameTagText}>{speakerName}</Text>
            </View>
          </View>
          <Text style={s.dialogText}>{currentNode.narrative}</Text>
        </View>
      </View>
      </View>
    </ImageBackground>
  )
}


const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#141a1f' },
  mainLayout: { flex: 1, justifyContent: 'flex-end' },

  errorScreen: { flex: 1, backgroundColor: PARCHMENT, alignItems: 'center', justifyContent: 'center', gap: 16 },
  errorText: { fontSize: 22, fontWeight: '700', color: INK },
  errorBtn: { backgroundColor: CRIMSON, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12 },
  errorBtnText: { color: PARCHMENT, fontFamily: 'Cinzel_700Bold', fontSize: 16 },

  // Nav
  topNav: {
    position: 'absolute', top: 0, left: 0, right: 0,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, zIndex: 10,
  },
  navBtn: {
    width: 46, height: 46, borderRadius: 23,
    backgroundColor: PARCHMENT, borderWidth: 2, borderColor: INK,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.4, shadowRadius: 5,
  },
  navBtnText: { fontSize: 22, fontWeight: '800', color: INK },
  eraBadge: {
    backgroundColor: PARCHMENT, borderWidth: 2, borderColor: INK,
    borderRadius: 20, paddingHorizontal: 16, paddingVertical: 6,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4,
  },
  eraBadgeText: { fontSize: 11, fontFamily: 'Cinzel_700Bold', color: INK, letterSpacing: 1 },

  // Character area — flex layout ensures it pushes bottom panel down but never overlaps
  charArea: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60, // account for nav
    paddingBottom: 20,
    zIndex: 1,
  },
  charSprite: {
    width: '80%',
    height: '100%',
    maxHeight: 400,
    // @ts-ignore - Valid on React Native Web
    mixBlendMode: 'screen',
  },
  charPlaceholder: {
    width: 180, height: 180, borderRadius: 90,
    backgroundColor: 'rgba(244,236,216,0.15)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: PARCHMENT,
  },

  // Bottom panel — naturally sits at the bottom due to flex-end
  bottomPanel: {
    width: '100%',
    zIndex: 20,
  },
  choicesWrap: {
    paddingHorizontal: 20, gap: 8, marginBottom: 8,
  },
  choiceBtn: {
    backgroundColor: PARCHMENT,
    borderWidth: 2, borderColor: INK,
    borderRadius: 12, paddingVertical: 12, paddingHorizontal: 18,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 6,
  },
  choiceContinue: {
    backgroundColor: PARCHMENT2,
    borderColor: CRIMSON,
  },
  choiceBtnPressed: { transform: [{ scale: 0.97 }], opacity: 0.85 },
  choiceText: {
    fontSize: 17, fontWeight: '700',
    color: INK, textAlign: 'center', lineHeight: 22,
  },

  // Dialog box
  dialogBox: {
    backgroundColor: PARCHMENT,
    borderTopWidth: 4, borderTopColor: INK,
    paddingHorizontal: 22, paddingTop: 28, paddingBottom: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: -8 }, shadowOpacity: 0.35, shadowRadius: 12,
  },
  nameTagRow: { position: 'absolute', top: -22, left: 22 },
  nameTag: {
    backgroundColor: PARCHMENT, borderWidth: 2, borderColor: CRIMSON,
    borderRadius: 8, paddingHorizontal: 14, paddingVertical: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 3,
  },
  nameTagText: { fontSize: 15, fontWeight: '800', color: CRIMSON, letterSpacing: 1.5 },
  dialogText: {
    fontSize: 21, fontWeight: '600',
    color: INK, lineHeight: 30,
  },

  completeOverlay: {
    flex: 1, backgroundColor: 'rgba(10,6,3,0.7)',
    alignItems: 'center', justifyContent: 'center',
    padding: 24,
  },
  completeCard: {
    backgroundColor: PARCHMENT, borderWidth: 4, borderColor: INK,
    borderRadius: 20, padding: 28, width: '100%', maxWidth: 440,
    shadowColor: '#000', shadowOffset: { width: 0, height: 14 }, shadowOpacity: 0.55, shadowRadius: 20,
  },
  completeTitle: {
    fontSize: 26, fontWeight: '800', color: INK,
    letterSpacing: 2, marginBottom: 6, textAlign: 'center',
  },
  completeLesson: {
    fontSize: 18, fontWeight: '700', color: CRIMSON,
    marginBottom: 16, textAlign: 'center',
  },
  divider: { height: 2, width: '100%', backgroundColor: INK, marginBottom: 16 },
  rewardText: {
    fontSize: 20, fontFamily: 'Cinzel_700Bold', color: FOREST,
    marginBottom: 28, textAlign: 'center',
  },
  primaryBtn: {
    backgroundColor: CRIMSON, borderWidth: 2, borderColor: INK,
    borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginBottom: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.3, shadowRadius: 8,
  },
  primaryBtnText: { fontSize: 16, fontWeight: '800', color: PARCHMENT, letterSpacing: 2 },
  secondaryBtn: {
    backgroundColor: 'transparent', borderWidth: 2, borderColor: INK,
    borderRadius: 14, paddingVertical: 14, alignItems: 'center',
  },
  secondaryBtnText: { fontSize: 15, fontFamily: 'Cinzel_700Bold', color: INK, letterSpacing: 1.5 },
})