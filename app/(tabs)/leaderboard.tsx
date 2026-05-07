import { useMemo } from 'react'
import { View, ScrollView, StyleSheet, ImageBackground } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated'
import { Text } from '@/components/ui/Text'
import { TAB_BAR_CLEARANCE } from '@/components/TabBar'
import { useGame } from '@/contexts/GameContext'
import { LEADERBOARD, getRank } from '@/lib/historyData'
import { parchment as P } from '@/lib/theme'

export default function LeaderboardScreen() {
  const insets = useSafeAreaInsets()
  const { state } = useGame()

  const topThree = LEADERBOARD.slice(0, 3)
  const rest = LEADERBOARD.slice(3)
  const userRank = getRank(state.xp)

  const userEntry = {
    rank: LEADERBOARD.findIndex((e) => e.xp <= state.xp) + 1 || LEADERBOARD.length + 1,
    name: 'You',
    xp: state.xp,
    avatar: '⭐',
    isCurrentUser: true,
  }

  const allEntries = [...LEADERBOARD]
  const userIndex = allEntries.findIndex((e) => state.xp >= e.xp)
  if (userIndex >= 0) {
    allEntries.splice(userIndex, 0, userEntry)
  } else {
    allEntries.push(userEntry)
  }
  const rankedEntries = allEntries.map((e, i) => ({ ...e, rank: i + 1 })).slice(0, 15)

  const medalColors = [P.bg, '#d3c9b8', '#a89474'] // Swapped from gold/silver/bronze to cream tones with ink borders

  return (
    <ImageBackground source={require('@/assets/images/main_menu_bg.png')} style={styles.screen} blurRadius={10}>
      <View style={styles.overlay}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[styles.container, { paddingTop: insets.top + 16, paddingBottom: TAB_BAR_CLEARANCE + 16 }]}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.headerBlock}>
            <Text style={styles.title}>❧ THE SCROLL OF HONOR ☙</Text>
            <Text style={styles.subtitle}>See how you rank among scholars</Text>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(200).duration(400)}>
            <View style={styles.podium}>
              <View style={styles.podiumItem}>
                <View style={styles.podiumAvatarWrap}>
                  <Text style={{ fontSize: 32 }}>{topThree[1]?.avatar ?? '📜'}</Text>
                </View>
                <View style={[styles.podiumRank, { backgroundColor: medalColors[1] }]}>
                  <Text style={styles.podiumRankText}>2</Text>
                </View>
                <Text style={styles.podiumName} numberOfLines={1}>{topThree[1]?.name}</Text>
                <Text style={styles.podiumXp}>{topThree[1]?.xp.toLocaleString()} XP</Text>
              </View>
              
              <View style={[styles.podiumItem, styles.podiumFirst]}>
                <View style={[styles.podiumAvatarWrap, styles.podiumAvatarFirstWrap]}>
                  <Text style={{ fontSize: 40 }}>{topThree[0]?.avatar ?? '👑'}</Text>
                </View>
                <View style={[styles.podiumRank, { backgroundColor: medalColors[0] }]}>
                  <Text style={styles.podiumRankText}>1</Text>
                </View>
                <Text style={styles.podiumName} numberOfLines={1}>{topThree[0]?.name}</Text>
                <Text style={[styles.podiumXp, { color: P.crimson }]}>{topThree[0]?.xp.toLocaleString()} XP</Text>
              </View>
              
              <View style={styles.podiumItem}>
                <View style={styles.podiumAvatarWrap}>
                  <Text style={{ fontSize: 32 }}>{topThree[2]?.avatar ?? '🏛️'}</Text>
                </View>
                <View style={[styles.podiumRank, { backgroundColor: medalColors[2] }]}>
                  <Text style={styles.podiumRankText}>3</Text>
                </View>
                <Text style={styles.podiumName} numberOfLines={1}>{topThree[2]?.name}</Text>
                <Text style={styles.podiumXp}>{topThree[2]?.xp.toLocaleString()} XP</Text>
              </View>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(300).duration(400)}>
            <Text style={styles.sectionTitle}>RANKINGS</Text>
            {rankedEntries.map((entry, index) => (
              <Animated.View key={`${entry.name}-${index}`} entering={FadeInRight.delay(400 + index * 60).duration(250)}>
                <View style={[styles.rankCard, entry.isCurrentUser && styles.rankCardUser]}>
                  <View style={styles.rankRow}>
                    <Text style={[styles.rankNum, entry.isCurrentUser && { color: P.crimson }]}>
                      {entry.rank}
                    </Text>
                    <View style={styles.rankAvatar}>
                      <Text style={{ fontSize: 20 }}>{entry.avatar}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.rankName, entry.isCurrentUser && { color: P.crimson }]}>
                        {entry.name}{entry.isCurrentUser ? ' (You)' : ''}
                      </Text>
                      <Text style={styles.rankXpText}>{entry.xp.toLocaleString()} XP</Text>
                    </View>
                    {entry.rank <= 3 && (
                      <Text style={{ fontSize: 16 }}>
                        {entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : '🥉'}
                      </Text>
                    )}
                  </View>
                </View>
              </Animated.View>
            ))}
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(600).duration(400)}>
            <View style={styles.yourRankCard}>
              <View style={styles.yourRankRow}>
                <View>
                  <Text style={styles.yourRankLabel}>Your Rank</Text>
                  <Text style={styles.yourRankTitle}>{userRank.name}</Text>
                </View>
                <View style={styles.yourRankBadge}>
                  <Text style={styles.yourRankNum}>#{userEntry.rank > 10 ? '10+' : userEntry.rank}</Text>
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
  title: { fontSize: 32, fontWeight: '800', color: P.bg, letterSpacing: 2, textShadowColor: '#000', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 4, textAlign: 'center' },
  subtitle: { fontSize: 16, fontWeight: '600', fontStyle: 'italic', color: P.bg2, marginTop: 4 },
  
  podium: {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: 12,
    marginTop: 32, marginBottom: 16, paddingBottom: 16,
    borderBottomWidth: 2, borderBottomColor: 'rgba(244,236,216,0.5)'
  },
  podiumItem: { alignItems: 'center', width: '30%' },
  podiumFirst: { marginBottom: 20 },
  podiumAvatarWrap: { 
    width: 60, height: 60, borderRadius: 30, backgroundColor: P.bg, 
    alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: P.ink,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 4
  },
  podiumAvatarFirstWrap: { width: 80, height: 80, borderRadius: 40, backgroundColor: P.bg2, borderWidth: 3 },
  podiumRank: {
    width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
    marginTop: -12, borderWidth: 2, borderColor: P.ink
  },
  podiumRankText: { fontSize: 12, fontWeight: '800', color: P.ink },
  podiumName: { fontSize: 16, fontWeight: '800', color: P.bg, marginTop: 8 },
  podiumXp: { fontSize: 14, fontWeight: '700', color: P.bg2 },
  
  sectionTitle: {
    fontSize: 16, fontWeight: '800', color: P.bg,
    letterSpacing: 2, textTransform: 'uppercase', marginTop: 16, marginBottom: 8,
    textAlign: 'center', textShadowColor: '#000', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 4
  },
  
  rankCard: { 
    padding: 16, marginBottom: 12,
    backgroundColor: P.bg, borderWidth: 2, borderColor: P.ink, borderRadius: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 2
  },
  rankCardUser: { backgroundColor: P.bg2, borderColor: P.crimson, borderWidth: 3 },
  rankRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  rankNum: { fontSize: 20, fontWeight: '800', color: P.ink, width: 32, textAlign: 'center' },
  rankAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(42,35,29,0.1)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: P.ink },
  rankName: { fontSize: 18, fontWeight: '800', color: P.ink },
  rankXpText: { fontSize: 14, fontWeight: '700', color: P.crimson },
  
  yourRankCard: {
    padding: 20, marginTop: 16,
    backgroundColor: P.bg2, borderWidth: 3, borderColor: P.crimson, borderRadius: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 6
  },
  yourRankRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  yourRankLabel: { fontSize: 14, fontWeight: '700', color: P.ink, marginBottom: 4 },
  yourRankTitle: { fontSize: 24, fontWeight: '800', color: P.crimson },
  yourRankBadge: { backgroundColor: P.crimson, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, borderWidth: 2, borderColor: P.ink },
  yourRankNum: { fontSize: 20, fontWeight: '800', color: P.bg },
})
