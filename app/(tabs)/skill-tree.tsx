import { useMemo } from 'react'
import { View, ScrollView, StyleSheet, Pressable, ImageBackground } from 'react-native'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Animated, { FadeInDown } from 'react-native-reanimated'
import * as Haptics from 'expo-haptics'
import { Text } from '@/components/ui/Text'
import { useTheme } from '@/contexts/ThemeContext'
import { TAB_BAR_CLEARANCE } from '@/components/TabBar'
import { useGame } from '@/contexts/GameContext'
import { useToast } from '@/contexts/ToastContext'
import { LESSONS, ERAS, REGIONS, type EraId, type RegionId } from '@/lib/historyData'
import { parchment as P } from '@/lib/theme'

export default function SkillTreeScreen() {
  const insets = useSafeAreaInsets()
  const { state, unlockEra, unlockRegion, addGems } = useGame()
  const { palette } = useTheme()
  const { showToast } = useToast()

  const eraProgress = useMemo(() => {
    return Object.entries(ERAS).map(([eraId, era]) => {
      const lessons = LESSONS.filter((l) => l.era === eraId)
      const completed = lessons.filter((l) => state.completedLessons.includes(l.id)).length
      return { eraId: eraId as EraId, ...era, total: lessons.length, completed, isUnlocked: state.unlockedEras.includes(eraId as EraId) }
    })
  }, [state.completedLessons, state.unlockedEras])

  const regionProgress = useMemo(() => {
    return Object.entries(REGIONS).map(([regionId, region]) => {
      const lessons = LESSONS.filter((l) => l.region === regionId)
      const completed = lessons.filter((l) => state.completedLessons.includes(l.id)).length
      return { regionId: regionId as RegionId, ...region, total: lessons.length, completed, isUnlocked: state.unlockedRegions.includes(regionId as RegionId) }
    })
  }, [state.completedLessons, state.unlockedRegions])

  const handleUnlockEra = (eraId: EraId) => {
    if (state.gems >= 100) {
      addGems(-100)
      unlockEra(eraId)
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      showToast('New era unlocked!', 'success')
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
      showToast('Not enough gems!', 'error')
    }
  }

  const handleUnlockRegion = (regionId: RegionId) => {
    if (state.gems >= 50) {
      addGems(-50)
      unlockRegion(regionId)
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      showToast('New region unlocked!', 'success')
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
      showToast('Not enough gems!', 'error')
    }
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
            <Text style={styles.title}>❧ ARCHIVES ☙</Text>
            <Text style={styles.subtitle}>Unlock eras and regions to rewrite history</Text>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(200).duration(400)}>
            <Text style={styles.sectionTitle}>HISTORICAL ERAS</Text>
            <View style={styles.treeContainer}>
              {eraProgress.map((era, index) => (
                <View key={era.eraId} style={styles.treeNodeWrap}>
                  {index > 0 && <View style={styles.treeLine} />}
                  <Pressable
                    onPress={() => {
                      if (!era.isUnlocked) {
                        handleUnlockEra(era.eraId)
                      }
                    }}
                    style={({ pressed }) => [pressed && { opacity: 0.8 }, { width: '100%' }]}
                  >
                    <View style={[styles.eraCard, !era.isUnlocked && styles.eraCardLocked]}>
                      <View style={styles.eraTop}>
                        <View style={styles.eraIconWrap}>
                          <Text style={{ fontSize: 28 }}>{era.icon}</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.eraName}>{era.name}</Text>
                          <Text style={styles.eraPeriod}>{era.description}</Text>
                        </View>
                        <View style={styles.eraStatus}>
                          {era.isUnlocked ? (
                            <View style={styles.unlockedBadge}>
                              <Text style={styles.unlockedText}>Open</Text>
                            </View>
                          ) : (
                            <View style={styles.costBadge}>
                              <Text style={styles.costText}>💎 100</Text>
                            </View>
                          )}
                        </View>
                      </View>
                      <View style={styles.progressBarWrap}>
                        <View style={styles.progressBarBg}>
                          <View style={[styles.progressBarFill, {
                            width: era.total > 0 ? `${(era.completed / era.total) * 100}%` : '0%',
                            backgroundColor: era.color,
                          }]} />
                        </View>
                        <Text style={styles.progressText}>{era.completed}/{era.total}</Text>
                      </View>
                    </View>
                  </Pressable>
                </View>
              ))}
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(400).duration(400)}>
            <Text style={[styles.sectionTitle, { marginTop: 32 }]}>WORLD REGIONS</Text>
            <View style={styles.regionGrid}>
              {regionProgress.map((region) => (
                <Pressable
                  key={region.regionId}
                  onPress={() => {
                    if (!region.isUnlocked) {
                      handleUnlockRegion(region.regionId)
                    }
                  }}
                  style={({ pressed }) => [pressed && { opacity: 0.8 }, { width: '48%' }]}
                >
                  <View style={[styles.regionCard, !region.isUnlocked && styles.eraCardLocked]}>
                    <Text style={styles.regionIcon}>{region.icon}</Text>
                    <Text style={styles.regionName}>{region.name}</Text>
                    <Text style={styles.regionProgress}>{region.completed}/{region.total} lessons</Text>
                    {!region.isUnlocked && (
                      <View style={[styles.costBadge, { marginTop: 8 }]}>
                        <Text style={styles.costText}>💎 50</Text>
                      </View>
                    )}
                    {region.isUnlocked && region.completed === region.total && region.total > 0 && (
                      <View style={styles.masteredBadge}>
                        <Text style={styles.masteredText}>Mastered</Text>
                      </View>
                    )}
                  </View>
                </Pressable>
              ))}
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(500).duration(400)}>
            <View style={styles.statsCard}>
              <Text style={styles.statsTitle}>Archive Progress</Text>
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statNum}>{state.unlockedEras.length}</Text>
                  <Text style={styles.statLabel}>Eras Unlocked</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statNum}>{state.unlockedRegions.length}</Text>
                  <Text style={styles.statLabel}>Regions Open</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statNum}>{state.completedLessons.length}</Text>
                  <Text style={styles.statLabel}>Lessons Done</Text>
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
    letterSpacing: 2, textTransform: 'uppercase', marginTop: 16, marginBottom: 8,
    textAlign: 'center',
    textShadowColor: '#000', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 4
  },
  
  treeContainer: { gap: 0, alignItems: 'center' },
  treeNodeWrap: { alignItems: 'center', width: '100%' },
  treeLine: { width: 4, height: 16, backgroundColor: P.bg, marginVertical: 4 },
  
  eraCard: { 
    width: '100%', padding: 16, 
    backgroundColor: P.bg, borderWidth: 2, borderColor: P.ink, borderRadius: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 4
  },
  eraCardLocked: { backgroundColor: 'rgba(235,216,189,0.8)', borderColor: 'rgba(42,35,29,0.5)' },
  eraTop: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  eraIconWrap: { width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(42,35,29,0.05)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: P.ink },
  eraName: { fontSize: 20, fontWeight: '800', color: P.ink },
  eraPeriod: { fontSize: 14, fontWeight: '700', color: P.crimson },
  eraStatus: { marginLeft: 'auto' },
  
  unlockedBadge: { backgroundColor: P.forest, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: P.ink },
  unlockedText: { fontSize: 12, fontFamily: 'Cinzel_700Bold', color: P.bg },
  costBadge: { backgroundColor: P.crimson, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: P.ink },
  costText: { fontSize: 12, fontFamily: 'Cinzel_700Bold', color: P.bg },
  
  progressBarWrap: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16 },
  progressBarBg: { flex: 1, height: 8, borderRadius: 4, backgroundColor: 'rgba(42,35,29,0.1)' },
  progressBarFill: { height: '100%', borderRadius: 4 },
  progressText: { fontSize: 14, fontFamily: 'Cinzel_700Bold', color: P.ink },
  
  regionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: '4%', justifyContent: 'space-between' },
  regionCard: { 
    padding: 16, minHeight: 140, marginBottom: 16,
    backgroundColor: P.bg, borderWidth: 2, borderColor: P.ink, borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 4
  },
  regionIcon: { fontSize: 32, marginBottom: 8 },
  regionName: { fontSize: 18, fontWeight: '800', color: P.ink, textAlign: 'center' },
  regionProgress: { fontSize: 14, fontWeight: '700', color: P.crimson, marginTop: 4 },
  
  masteredBadge: { marginTop: 8, backgroundColor: P.gold, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: P.ink },
  masteredText: { fontSize: 10, fontWeight: '800', color: P.ink },
  
  statsCard: { 
    padding: 20, marginTop: 24,
    backgroundColor: P.bg2, borderWidth: 2, borderColor: P.ink, borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 4
  },
  statsTitle: { fontSize: 20, fontWeight: '800', color: P.ink, marginBottom: 16 },
  statsRow: { flexDirection: 'row', gap: 16, width: '100%', justifyContent: 'space-around' },
  statItem: { alignItems: 'center', gap: 4 },
  statNum: { fontSize: 28, fontWeight: '800', color: P.crimson },
  statLabel: { fontSize: 14, fontWeight: '700', color: P.ink },
})
