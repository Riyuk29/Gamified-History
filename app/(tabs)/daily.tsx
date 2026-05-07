import { useMemo } from 'react'
import { View, ScrollView, StyleSheet, Pressable, ImageBackground } from 'react-native'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated'
import { Text } from '@/components/ui/Text'
import { TAB_BAR_CLEARANCE } from '@/components/TabBar'
import { useGame } from '@/contexts/GameContext'
import { DAILY_CHALLENGES } from '@/lib/historyData'
import { parchment as P } from '@/lib/theme'

export default function DailyScreen() {
  const insets = useSafeAreaInsets()
  const { state, getDailyChallengeStatus } = useGame()

  const today = new Date().toLocaleDateString('en-CA')
  const todaysChallenge = DAILY_CHALLENGES.find((c) => c.date === today) || DAILY_CHALLENGES[0]

  const completedCount = state.dailyChallengeCompleted.length

  const todayDate = new Date()
  const dayOfWeek = todayDate.getDay()
  const orderedDays = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
  const todayIndex = dayOfWeek === 0 ? 6 : dayOfWeek - 1
  const streakCount = Math.min(state.streak, 7)
  const isActive = (i: number) => {
    if (streakCount === 0) return false
    const diff = todayIndex - i
    return diff >= 0 && diff < streakCount
  }

  return (
    <ImageBackground source={require('@/assets/images/main_menu_bg.png')} style={styles.screen} blurRadius={10}>
      <View style={styles.overlay}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[styles.container, { paddingTop: insets.top + 16, paddingBottom: TAB_BAR_CLEARANCE + 16 }]}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.headerBlock}>
            <Text style={styles.title}>❧ DAILY DECREES ☙</Text>
            <Text style={styles.subtitle}>Test your knowledge every day</Text>
          </Animated.View>

          {todaysChallenge && (
            <Animated.View entering={FadeInDown.delay(200).duration(400)}>
              <Pressable
                onPress={() => {
                  if (!getDailyChallengeStatus(todaysChallenge.id)) {
                    router.push(`/daily-challenge/${todaysChallenge.id}`)
                  }
                }}
                style={({ pressed }) => [pressed && { opacity: 0.9 }]}
              >
                <View style={styles.todayCard}>
                  <View style={styles.todayTop}>
                    <View style={styles.liveBadge}>
                      <View style={styles.liveDot} />
                      <Text style={styles.liveText}>TODAY</Text>
                    </View>
                    <Text style={styles.todayXp}>+{todaysChallenge.xpReward} XP</Text>
                  </View>
                  
                  <View style={styles.bossRow}>
                    <View style={styles.bossIconWrap}>
                      <Text style={{ fontSize: 32 }}>👑</Text>
                    </View>
                    <View style={styles.bossCopy}>
                      <Text style={styles.bossLabel}>ROYAL CHALLENGE</Text>
                      <Text style={styles.todayTitle}>{todaysChallenge.title}</Text>
                      <Text style={styles.todayDesc}>{todaysChallenge.description}</Text>
                    </View>
                  </View>
                  
                  <View style={styles.todayMeta}>
                    <View style={styles.metaItem}>
                      <Text style={styles.metaIcon}>📝</Text>
                      <Text style={styles.metaText}>{todaysChallenge.questions.length} questions</Text>
                    </View>
                    <View style={styles.metaItem}>
                      <Text style={styles.metaIcon}>⏱️</Text>
                      <Text style={styles.metaText}>{todaysChallenge.timeLimit}s per question</Text>
                    </View>
                  </View>
                  
                  {getDailyChallengeStatus(todaysChallenge.id) ? (
                    <View style={styles.completedToday}>
                      <Text style={styles.completedTodayText}>✅ Decree Fulfilled</Text>
                    </View>
                  ) : (
                    <View style={styles.startButton}>
                      <Text style={styles.startButtonText}>Accept Challenge</Text>
                    </View>
                  )}
                </View>
              </Pressable>
            </Animated.View>
          )}

          <Animated.View entering={FadeInDown.delay(300).duration(400)}>
            <View style={styles.streakCard}>
              <View style={styles.streakRow}>
                <View style={styles.streakIconWrap}>
                  <Text style={{ fontSize: 32 }}>🔥</Text>
                </View>
                <View>
                  <Text style={styles.streakNum}>{state.streak}</Text>
                  <Text style={styles.streakLabel}>Day Streak</Text>
                </View>
              </View>
              <View style={styles.streakDays}>
                {orderedDays.map((day, i) => {
                  const active = isActive(i)
                  return (
                    <View key={i} style={[styles.streakDay, active && styles.streakDayActive]}>
                      <Text style={[styles.streakDayText, active && styles.streakDayTextActive]}>{day}</Text>
                    </View>
                  )
                })}
              </View>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(400).duration(400)}>
            <Text style={styles.sectionTitle}>PAST DECREES</Text>
            {DAILY_CHALLENGES.map((challenge, index) => {
              const completed = getDailyChallengeStatus(challenge.id)
              return (
                <Animated.View key={challenge.id} entering={FadeInRight.delay(500 + index * 80).duration(300)}>
                  <Pressable
                    onPress={() => {
                      if (!completed) router.push(`/daily-challenge/${challenge.id}`)
                    }}
                    style={({ pressed }) => [pressed && { opacity: 0.8 }]}
                  >
                    <View style={[styles.pastCard, completed && styles.pastCardCompleted]}>
                      <View style={styles.pastTop}>
                        <View style={styles.pastInfo}>
                          <Text style={styles.pastTitle}>{challenge.title}</Text>
                          <Text style={styles.pastDesc}>{challenge.description}</Text>
                        </View>
                        <View style={styles.pastStatus}>
                          {completed ? (
                            <View style={styles.doneBadge}>
                              <Text style={styles.doneText}>✓ Done</Text>
                            </View>
                          ) : (
                            <View style={styles.availableBadge}>
                              <Text style={styles.availableText}>Available</Text>
                            </View>
                          )}
                        </View>
                      </View>
                      <View style={styles.pastMeta}>
                        <Text style={styles.pastMetaText}>{challenge.questions.length} questions</Text>
                        <Text style={styles.pastMetaText}>+{challenge.xpReward} XP</Text>
                        <Text style={styles.pastMetaText}>{challenge.timeLimit}s timer</Text>
                      </View>
                    </View>
                  </Pressable>
                </Animated.View>
              )
            })}
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(600).duration(400)}>
            <View style={styles.statsCard}>
              <Text style={styles.statsTitle}>Challenge Stats</Text>
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statNum}>{completedCount}</Text>
                  <Text style={styles.statLabel}>Completed</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statNum}>{state.streak}</Text>
                  <Text style={styles.statLabel}>Streak</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statNum}>{completedCount * 100}</Text>
                  <Text style={styles.statLabel}>XP Earned</Text>
                </View>
              </View>
            </View>
          </Animated.View>
        </ScrollView>
      </View>
    </ImageBackground>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  container: { paddingHorizontal: 20, gap: 14 },
  
  headerBlock: { alignItems: 'center', marginBottom: 16 },
  title: { fontSize: 32, fontWeight: '800', color: P.bg, letterSpacing: 2, textShadowColor: '#000', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 4 },
  subtitle: { fontSize: 16, fontWeight: '600', fontStyle: 'italic', color: P.bg2, marginTop: 4 },
  
  sectionTitle: {
    fontSize: 16, fontWeight: '800', color: P.bg,
    letterSpacing: 2, textTransform: 'uppercase', marginTop: 24, marginBottom: 8,
    textAlign: 'center',
    textShadowColor: '#000', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 4
  },

  todayCard: {
    backgroundColor: P.bg2, padding: 20, borderRadius: 16,
    borderWidth: 2, borderColor: P.crimson,
    shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 8
  },
  todayTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  liveBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(169,59,59,0.1)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12,
    borderWidth: 1, borderColor: P.crimson
  },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: P.crimson },
  liveText: { fontSize: 12, fontWeight: '800', color: P.crimson, letterSpacing: 1 },
  todayXp: { fontSize: 16, fontWeight: '800', color: P.crimson },
  
  bossRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  bossIconWrap: { width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(42,35,29,0.05)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: P.ink },
  bossCopy: { flex: 1 },
  bossLabel: { fontSize: 12, fontWeight: '800', color: P.forest, letterSpacing: 1 },
  todayTitle: { fontSize: 22, fontWeight: '800', color: P.ink },
  todayDesc: { fontSize: 16, fontWeight: '600', color: P.ink, lineHeight: 22 },
  
  todayMeta: { flexDirection: 'row', gap: 16, marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: 'rgba(42,35,29,0.2)' },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaIcon: { fontSize: 16 },
  metaText: { fontSize: 14, fontWeight: '700', color: P.ink },
  
  completedToday: { marginTop: 16, backgroundColor: P.forest, paddingVertical: 12, borderRadius: 12, alignItems: 'center', borderWidth: 2, borderColor: P.ink },
  completedTodayText: { fontSize: 16, fontWeight: '800', color: P.bg },
  startButton: { marginTop: 16, backgroundColor: P.crimson, paddingVertical: 12, borderRadius: 12, alignItems: 'center', borderWidth: 2, borderColor: P.ink },
  startButtonText: { fontSize: 16, fontWeight: '800', color: P.bg, letterSpacing: 1 },
  
  streakCard: { 
    backgroundColor: P.bg, padding: 20, borderRadius: 16, borderWidth: 2, borderColor: P.ink,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 4
  },
  streakRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 16 },
  streakIconWrap: { width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(169,59,59,0.1)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: P.crimson },
  streakNum: { fontSize: 32, fontWeight: '800', color: P.crimson },
  streakLabel: { fontSize: 14, fontWeight: '700', color: P.ink },
  streakDays: { flexDirection: 'row', gap: 8 },
  streakDay: { flex: 1, height: 40, borderRadius: 8, backgroundColor: 'rgba(42,35,29,0.1)', alignItems: 'center', justifyContent: 'center' },
  streakDayActive: { backgroundColor: P.crimson },
  streakDayText: { fontSize: 14, fontFamily: 'Cinzel_700Bold', color: P.ink },
  streakDayTextActive: { color: P.bg },
  
  pastCard: { 
    backgroundColor: P.bg, padding: 16, marginBottom: 12, borderRadius: 12, borderWidth: 2, borderColor: P.ink,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 4
  },
  pastCardCompleted: { backgroundColor: 'rgba(244,236,216,0.6)' },
  pastTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  pastInfo: { flex: 1, gap: 4 },
  pastTitle: { fontSize: 18, fontWeight: '800', color: P.ink },
  pastDesc: { fontSize: 14, fontWeight: '600', color: P.ink },
  pastStatus: { marginLeft: 12 },
  doneBadge: { backgroundColor: P.forest, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: P.ink },
  doneText: { fontSize: 12, fontFamily: 'Cinzel_700Bold', color: P.bg },
  availableBadge: { backgroundColor: P.crimson, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: P.ink },
  availableText: { fontSize: 12, fontFamily: 'Cinzel_700Bold', color: P.bg },
  pastMeta: { flexDirection: 'row', gap: 16, marginTop: 12 },
  pastMetaText: { fontSize: 14, fontWeight: '700', color: P.ink },
  
  statsCard: { 
    backgroundColor: P.bg2, padding: 20, marginTop: 12, borderRadius: 16, borderWidth: 2, borderColor: P.ink,
    alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 4
  },
  statsTitle: { fontSize: 20, fontWeight: '800', color: P.ink, marginBottom: 16 },
  statsRow: { flexDirection: 'row', gap: 16, width: '100%', justifyContent: 'space-around' },
  statItem: { alignItems: 'center', gap: 4 },
  statNum: { fontSize: 28, fontWeight: '800', color: P.crimson },
  statLabel: { fontSize: 14, fontWeight: '700', color: P.ink },
})
