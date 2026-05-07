import { useMemo } from 'react'
import { View, ScrollView, StyleSheet, Pressable, Alert, ImageBackground } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import Animated, { FadeInDown } from 'react-native-reanimated'
import * as Haptics from 'expo-haptics'
import { Settings } from 'lucide-react-native'
import { Text } from '@/components/ui/Text'
import { TAB_BAR_CLEARANCE } from '@/components/TabBar'
import { useGame } from '@/contexts/GameContext'
import { useToast } from '@/contexts/ToastContext'
import { getRank, LESSONS } from '@/lib/historyData'
import { parchment as P } from '@/lib/theme'

export default function ProfileScreen() {
  const insets = useSafeAreaInsets()
  const { state, getLevel, resetProgress, claimAchievementReward } = useGame()
  const { showToast } = useToast()

  const level = getLevel()
  const rank = getRank(state.xp)

  const totalQuestions = LESSONS.reduce((sum, l) => sum + l.quiz.length, 0)
  const questionsAnswered = state.completedQuizzes.reduce((sum, id) => {
    const lesson = LESSONS.find((l) => l.id === id)
    return sum + (lesson?.quiz.length || 0)
  }, 0)

  const stats = [
    { label: 'Total XP', value: state.xp.toLocaleString(), icon: '⚡' },
    { label: 'Level', value: level.level.toString(), icon: '🎯' },
    { label: 'Streak', value: `${state.streak} days`, icon: '🔥' },
    { label: 'Gems', value: state.gems.toString(), icon: '💎' },
    { label: 'Lessons Done', value: state.completedLessons.length.toString(), icon: '📚' },
    { label: 'Perfect Quizzes', value: state.perfectQuizzes.length.toString(), icon: '⭐' },
    { label: 'Questions', value: `${questionsAnswered}/${totalQuestions}`, icon: '❓' },
    { label: 'Daily Challenges', value: state.dailyChallengeCompleted.length.toString(), icon: '🏆' },
  ]

  const achievements = [
    { id: 'first_steps', title: 'First Steps', desc: 'Complete your first lesson', done: state.completedLessons.length >= 1, icon: '👣' },
    { id: 'scholar', title: 'Scholar', desc: 'Complete 5 lessons', done: state.completedLessons.length >= 5, icon: '📖' },
    { id: 'perfect_score', title: 'Perfect Score', desc: 'Get 100% on a quiz', done: state.perfectQuizzes.length >= 1, icon: '💯' },
    { id: 'streak_master', title: 'Streak Master', desc: 'Maintain a 7-day streak', done: state.streak >= 7, icon: '🔥' },
    { id: 'history_buff', title: 'History Buff', desc: 'Complete 10 lessons', done: state.completedLessons.length >= 10, icon: '🎓' },
    { id: 'gem_collector', title: 'Gem Collector', desc: 'Earn 200 gems', done: state.gems >= 200, icon: '💎' },
    { id: 'daily_warrior', title: 'Daily Warrior', desc: 'Complete 3 daily challenges', done: state.dailyChallengeCompleted.length >= 3, icon: '⚔️' },
    { id: 'xp_hunter', title: 'XP Hunter', desc: 'Earn 1000 XP', done: state.xp >= 1000, icon: '⚡' },
  ]

  const handleReset = () => {
    Alert.alert(
      'Reset Progress',
      'Are you sure? This will reset all your XP, lessons, and achievements.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: resetProgress },
      ]
    )
  }

  return (
    <ImageBackground source={require('@/assets/images/main_menu_bg.png')} style={styles.screen} blurRadius={10}>
      <View style={styles.overlay}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[styles.container, { paddingTop: insets.top + 16, paddingBottom: TAB_BAR_CLEARANCE + 16 }]}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View entering={FadeInDown.delay(100).duration(400)}>
            <View style={styles.profileCard}>
              <Pressable
                onPress={() => router.push('/settings')}
                style={styles.settingsBtn}
                hitSlop={8}
              >
                <Settings size={20} color="P.ink" />
              </Pressable>
              
              <View style={styles.avatarWrap}>
                <View style={styles.avatarCircle}>
                  <Text style={{ fontSize: 40 }}>🧭</Text>
                </View>
              </View>
              
              <Text style={styles.profileName}>History Scholar</Text>
              <Text style={styles.profileRank}>{rank.name}</Text>
              
              <View style={styles.levelRow}>
                <View style={styles.levelBadge}>
                  <Text style={styles.levelText}>Lv. {level.level}</Text>
                </View>
                <View style={styles.xpInfo}>
                  <View style={styles.progressBarBg}>
                    <View style={[styles.progressBarFill, { width: `${Math.min((level.currentXp / level.xpToNext) * 100, 100)}%` }]} />
                  </View>
                  <Text style={styles.xpLabel}>{level.currentXp} / {level.xpToNext} XP</Text>
                </View>
              </View>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(200).duration(400)}>
            <Text style={styles.sectionTitle}>SCHOLAR'S LOG</Text>
            <View style={styles.statsGrid}>
              {stats.map((stat) => (
                <View key={stat.label} style={styles.statCard}>
                  <Text style={styles.statIcon}>{stat.icon}</Text>
                  <Text style={styles.statValue}>{stat.value}</Text>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                </View>
              ))}
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(300).duration(400)}>
            <Text style={[styles.sectionTitle, { marginTop: 24 }]}>ROYAL DECORATIONS</Text>
            {achievements.map((ach, index) => (
              <Animated.View key={ach.title} entering={FadeInDown.delay(400 + index * 60).duration(300)}>
                <View style={[styles.achCard, !ach.done && styles.achCardLocked]}>
                  <View style={styles.achRow}>
                    <View style={[styles.achIconWrap, !ach.done && { opacity: 0.3 }]}>
                      <Text style={{ fontSize: 24 }}>{ach.icon}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.achTitle, !ach.done && styles.achTitleLocked]}>{ach.title}</Text>
                      <Text style={styles.achDesc}>{ach.desc}</Text>
                    </View>
                    {ach.done && !state.rewardedAchievements.includes(ach.id) && (
                      <Pressable
                        onPress={() => {
                          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
                          claimAchievementReward(ach.id)
                          showToast('+25 gems claimed!', 'success')
                        }}
                        style={({ pressed }) => [styles.claimBtn, pressed && { opacity: 0.7 }]}
                      >
                        <Text style={styles.claimBtnText}>Claim +25 💎</Text>
                      </Pressable>
                    )}
                    {ach.done && state.rewardedAchievements.includes(ach.id) && (
                      <View style={styles.achBadge}>
                        <Text style={styles.achBadgeText}>✓</Text>
                      </View>
                    )}
                  </View>
                </View>
              </Animated.View>
            ))}
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(500).duration(400)}>
            <Pressable onPress={handleReset} style={({ pressed }) => [pressed && { opacity: 0.7 }]}>
              <View style={styles.resetCard}>
                <Text style={styles.resetText}>Erase Archives (Reset Progress)</Text>
              </View>
            </Pressable>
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
  
  profileCard: {
    backgroundColor: P.bg2, borderRadius: 20, padding: 24, alignItems: 'center', gap: 8,
    borderWidth: 2, borderColor: P.crimson,
    shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 8
  },
  settingsBtn: {
    position: 'absolute', top: 16, right: 16,
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(42,35,29,0.1)', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: P.ink
  },
  avatarWrap: { marginBottom: 8 },
  avatarCircle: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: P.bg,
    alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: P.ink
  },
  profileName: { fontSize: 24, fontWeight: '800', color: P.ink },
  profileRank: { fontSize: 16, fontWeight: '700', color: P.crimson },
  
  levelRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 12, width: '100%', paddingHorizontal: 8 },
  levelBadge: { backgroundColor: P.crimson, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, borderWidth: 2, borderColor: P.ink },
  levelText: { fontSize: 16, fontWeight: '800', color: P.bg },
  xpInfo: { flex: 1, gap: 6 },
  progressBarBg: { height: 10, borderRadius: 5, backgroundColor: 'rgba(42,35,29,0.1)', borderWidth: 1, borderColor: P.ink, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: P.forest },
  xpLabel: { fontSize: 14, fontFamily: 'Cinzel_700Bold', color: P.ink },
  
  sectionTitle: {
    fontSize: 16, fontWeight: '800', color: P.bg,
    letterSpacing: 2, textTransform: 'uppercase', marginTop: 16, marginBottom: 8,
    textAlign: 'center', textShadowColor: '#000', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 4
  },
  
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: '4%', justifyContent: 'space-between' },
  statCard: {
    width: '48%', backgroundColor: P.bg, padding: 16, marginBottom: 12, borderRadius: 12, borderWidth: 2, borderColor: P.ink,
    alignItems: 'center', gap: 6,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 2
  },
  statIcon: { fontSize: 24 },
  statValue: { fontSize: 22, fontWeight: '800', color: P.crimson },
  statLabel: { fontSize: 14, fontWeight: '700', color: P.ink },
  
  achCard: { 
    backgroundColor: P.bg, padding: 16, marginBottom: 12, borderRadius: 12, borderWidth: 2, borderColor: P.ink,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 2
  },
  achCardLocked: { backgroundColor: 'rgba(235,216,189,0.8)', borderColor: 'rgba(42,35,29,0.4)' },
  achRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  achIconWrap: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(42,35,29,0.05)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: P.ink },
  achTitle: { fontSize: 16, fontWeight: '800', color: P.ink },
  achTitleLocked: { color: 'rgba(42,35,29,0.5)' },
  achDesc: { fontSize: 14, fontWeight: '600', color: P.ink, marginTop: 4 },
  
  claimBtn: { backgroundColor: P.gold, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: P.ink },
  claimBtnText: { fontSize: 12, fontWeight: '800', color: P.ink },
  
  achBadge: { width: 32, height: 32, borderRadius: 16, backgroundColor: P.forest, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: P.ink },
  achBadgeText: { fontSize: 16, fontWeight: '800', color: P.bg },
  
  resetCard: { backgroundColor: P.crimson, paddingVertical: 16, borderRadius: 12, borderWidth: 2, borderColor: P.ink, alignItems: 'center', marginTop: 16 },
  resetText: { fontSize: 16, fontWeight: '800', color: P.bg, letterSpacing: 1 },
})
