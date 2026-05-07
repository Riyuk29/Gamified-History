import React, { useState } from 'react'
import { View, StyleSheet, ScrollView, Pressable, ImageBackground, Modal } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import Animated, { FadeIn, FadeInDown, useSharedValue, useAnimatedStyle, withSpring, withRepeat, withTiming } from 'react-native-reanimated'
import { Text } from '@/components/ui/Text'
import { useGame } from '@/contexts/GameContext'
import { useTheme } from '@/contexts/ThemeContext'
import { getLessonsByEra, ERAS, type EraId } from '@/lib/historyData'
import { parchment as P } from '@/lib/theme'

const AnimatedPressable = Animated.createAnimatedComponent(Pressable)

export default function LearnScreen() {
  const insets = useSafeAreaInsets()
  const { state, isLessonUnlocked } = useGame()
  const { palette, accent } = useTheme()
  const [showChapters, setShowChapters] = useState(false)
  const [selectedEra, setSelectedEra] = useState<EraId>('ancient')

  // Bouncing animation for the decorative elements
  const bounceY = useSharedValue(0)
  React.useEffect(() => {
    bounceY.value = withRepeat(
      withTiming(-5, { duration: 1500 }),
      -1,
      true
    )
  }, [])

  const bounceStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bounceY.value }]
  }))

  const selectedLessons = getLessonsByEra(selectedEra)

  return (
    <View style={styles.screen}>
      <ImageBackground 
        source={require('@/assets/images/main_menu_bg.png')} 
        style={styles.bgImage}
        resizeMode="cover"
      >
        <View style={[styles.overlay, { paddingTop: insets.top + 40 }]}>
          
          <Animated.View entering={FadeInDown.duration(1000)} style={styles.titleContainer}>
            <Text style={styles.mainTitle}>AETERNA</Text>
            <View style={styles.titleBanner}>
              <Text style={styles.titleSubtitle}>❧ ECHOES OF HISTORY ☙</Text>
            </View>
          </Animated.View>

          <View style={styles.menuContainer}>
            <AnimatedPressable 
              entering={FadeInDown.delay(500).duration(800)}
              onPress={() => setShowChapters(true)}
              style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPressed]}
            >
              <Animated.Text style={[styles.menuFlourish, bounceStyle]}>❧</Animated.Text>
              <Text style={styles.menuText}>START ADVENTURE</Text>
              <Animated.Text style={[styles.menuFlourish, bounceStyle]}>☙</Animated.Text>
            </AnimatedPressable>

            <AnimatedPressable 
              entering={FadeInDown.delay(700).duration(800)}
              onPress={() => router.push('/(tabs)/skill-tree')}
              style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPressed]}
            >
              <Animated.Text style={[styles.menuFlourish, bounceStyle]}>❧</Animated.Text>
              <Text style={styles.menuText}>ARCHIVES</Text>
              <Animated.Text style={[styles.menuFlourish, bounceStyle]}>☙</Animated.Text>
            </AnimatedPressable>

            <AnimatedPressable 
              entering={FadeInDown.delay(900).duration(800)}
              onPress={() => router.push('/settings')}
              style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPressed]}
            >
              <Animated.Text style={[styles.menuFlourish, bounceStyle]}>❧</Animated.Text>
              <Text style={styles.menuText}>SETTINGS</Text>
              <Animated.Text style={[styles.menuFlourish, bounceStyle]}>☙</Animated.Text>
            </AnimatedPressable>
          </View>

        </View>
      </ImageBackground>

      {/* Chapter Selection Modal */}
      <Modal visible={showChapters} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <Animated.View entering={FadeInDown.duration(400).springify()} style={styles.chapterBox}>
            <View style={styles.chapterHeader}>
              <Text style={styles.chapterTitle}>Select Chapter</Text>
              <Pressable onPress={() => setShowChapters(false)} style={styles.closeBtn}>
                <Text style={styles.closeBtnText}>X</Text>
              </Pressable>
            </View>

            {/* Era tabs */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.eraTabs} style={styles.eraTabsContainer}>
              {Object.entries(ERAS).map(([eraId, era]) => {
                const isSelected = selectedEra === eraId
                const isUnlocked = state.unlockedEras.includes(eraId as EraId)
                return (
                  <Pressable
                    key={eraId}
                    onPress={() => {
                      if (isUnlocked) setSelectedEra(eraId as EraId)
                    }}
                    style={[styles.eraTab, isSelected && styles.eraTabSelected, !isUnlocked && styles.eraTabLocked]}
                  >
                    <Text style={styles.eraTabIcon}>{era.icon}</Text>
                    <Text style={[styles.eraTabText, isSelected && styles.eraTabTextSelected, !isUnlocked && styles.eraTabTextLocked]}>
                      {era.name}
                    </Text>
                    {!isUnlocked && <Text style={styles.eraTabLock}>🔒</Text>}
                  </Pressable>
                )
              })}
            </ScrollView>
            
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.chapterList}>
              {selectedLessons.length === 0 ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyIcon}>📜</Text>
                  <Text style={styles.emptyText}>No lessons available in this era yet.</Text>
                </View>
              ) : selectedLessons.map((lesson) => {
                const unlocked = isLessonUnlocked(lesson)
                const completed = state.completedLessons.includes(lesson.id)

                return (
                  <Pressable 
                    key={lesson.id}
                    disabled={!unlocked}
                    onPress={() => {
                      setShowChapters(false)
                      router.push(`/lesson/${lesson.id}`)
                    }}
                    style={({ pressed }) => [
                      styles.chapterItem,
                      !unlocked && styles.chapterLocked,
                      pressed && { opacity: 0.7 }
                    ]}
                  >
                    <Text style={[styles.chapterItemText, !unlocked && { color: palette.textSecondary }]}>
                      {lesson.title}
                    </Text>
                    {completed && <Text style={styles.completedMark}>✓</Text>}
                    {!unlocked && <Text style={styles.lockedMark}>🔒</Text>}
                  </Pressable>
                )
              })}
            </ScrollView>
          </Animated.View>
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#000' },
  bgImage: { flex: 1, width: '100%', height: '100%' },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.2)' },
  
  titleContainer: { alignItems: 'center', marginBottom: 80 },
  mainTitle: { 
    fontSize: 56, 
    fontWeight: '800', 
    color: P.bg, 
    textShadowColor: 'rgba(0,0,0,0.8)', 
    textShadowOffset: { width: 0, height: 4 }, 
    textShadowRadius: 10,
    letterSpacing: 4
  },
  titleBanner: {
    backgroundColor: 'rgba(244,236,216,0.9)',
    paddingHorizontal: 24, paddingVertical: 8,
    borderWidth: 2, borderColor: P.ink,
    transform: [{ rotate: '-2deg' }],
    marginTop: -10,
  },
  titleSubtitle: {
    fontSize: 14, fontFamily: 'Cinzel_700Bold', color: P.ink, letterSpacing: 2
  },

  menuContainer: { paddingLeft: 40, gap: 24, justifyContent: 'center', flex: 1, paddingBottom: 100 },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  menuItemPressed: { opacity: 0.7, transform: [{ scale: 0.98 }] },
  menuFlourish: { fontSize: 24, color: P.bg, fontWeight: '700' },
  menuText: { 
    fontSize: 24, fontFamily: 'Cinzel_700Bold', color: P.bg, 
    letterSpacing: 2,
    textShadowColor: 'rgba(0,0,0,0.8)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 4
  },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 24 },
  chapterBox: {
    backgroundColor: P.bg,
    borderRadius: 16,
    borderWidth: 4, borderColor: P.ink,
    maxHeight: '80%',
    shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.5, shadowRadius: 20,
  },
  chapterHeader: { 
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', 
    padding: 20, borderBottomWidth: 2, borderBottomColor: P.ink 
  },
  chapterTitle: { fontSize: 24, fontWeight: '800', color: P.ink },
  closeBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  closeBtnText: { fontSize: 24, fontWeight: '800', color: P.crimson },

  eraTabsContainer: { maxHeight: 60, borderBottomWidth: 1, borderBottomColor: 'rgba(42,35,29,0.2)' },
  eraTabs: { paddingHorizontal: 12, gap: 8, alignItems: 'center' },
  eraTab: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10,
    backgroundColor: 'rgba(42,35,29,0.06)', borderWidth: 1, borderColor: 'rgba(42,35,29,0.15)',
  },
  eraTabSelected: { backgroundColor: P.crimson, borderColor: P.ink },
  eraTabLocked: { opacity: 0.5 },
  eraTabIcon: { fontSize: 16 },
  eraTabText: { fontSize: 12, fontWeight: '700', color: P.ink },
  eraTabTextSelected: { color: P.bg },
  eraTabTextLocked: { color: 'rgba(42,35,29,0.4)' },
  eraTabLock: { fontSize: 12 },
  
  chapterList: { padding: 16, gap: 12 },
  emptyState: { alignItems: 'center', paddingVertical: 40, gap: 12 },
  emptyIcon: { fontSize: 48 },
  emptyText: { fontSize: 16, fontWeight: '600', color: 'rgba(42,35,29,0.5)', textAlign: 'center' },
  chapterItem: { 
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 16, borderWidth: 2, borderColor: P.ink, borderRadius: 12,
    backgroundColor: P.bg2
  },
  chapterLocked: { backgroundColor: 'rgba(235,216,189,0.5)', borderColor: 'rgba(42,35,29,0.5)' },
  chapterItemText: { fontSize: 18, fontWeight: '700', color: P.ink },
  completedMark: { fontSize: 18, color: P.forest, fontWeight: 'bold' },
  lockedMark: { fontSize: 16 },
})
