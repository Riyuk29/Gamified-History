import { View, ScrollView, StyleSheet, Pressable, Alert } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { router, Stack } from 'expo-router'
import Animated, { FadeInDown } from 'react-native-reanimated'
import { Text } from '@/components/ui/Text'
import { Card } from '@/components/ui/Card'
import { useTheme } from '@/contexts/ThemeContext'
import { withAlpha } from '@/lib/theme'
import { useGame } from '@/contexts/GameContext'

export default function SettingsScreen() {
  const insets = useSafeAreaInsets()
  const { state, resetProgress } = useGame()
  const { palette, accent, isDark, toggleTheme, error } = useTheme()

  const handleReset = () => {
    Alert.alert(
      'Reset Progress',
      'Are you sure you want to permanently reset all your XP, lessons, streaks, and achievements? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: resetProgress },
      ]
    )
  }

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg, paddingTop: insets.top }}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={[styles.backBtn, { backgroundColor: palette.surface2 }]}>
          <Text style={{ color: accent, fontSize: 18, fontWeight: '700' }}>←</Text>
        </Pressable>
        <Text style={[styles.headerTitle, { color: palette.textPrimary }]}>System Settings</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.container, { paddingBottom: 40 }]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.delay(100).duration(400)}>
          <Text style={[styles.sectionTitle, { color: palette.textTertiary }]}>SCHOLAR IDENTITY</Text>
          <Card style={styles.card}>
            <View style={styles.row}>
              <Text style={[styles.rowLabel, { color: palette.textPrimary }]}>Total Power</Text>
              <Text style={[styles.rowValue, { color: palette.textTertiary }]}>{state.xp} XP</Text>
            </View>
            <View style={[styles.divider, { backgroundColor: palette.border }]} />
            <View style={styles.row}>
              <Text style={[styles.rowLabel, { color: palette.textPrimary }]}>Active Streak</Text>
              <Text style={[styles.rowValue, { color: palette.textTertiary }]}>{state.streak} days</Text>
            </View>
            <View style={[styles.divider, { backgroundColor: palette.border }]} />
            <View style={styles.row}>
              <Text style={[styles.rowLabel, { color: palette.textPrimary }]}>Gems</Text>
              <Text style={[styles.rowValue, { color: palette.textTertiary }]}>{state.gems}</Text>
            </View>
          </Card>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(150).duration(400)}>
          <Text style={[styles.sectionTitle, { color: palette.textTertiary }]}>ENGINE CONFIG</Text>
          <Card style={styles.card}>
            <View style={styles.row}>
              <Text style={[styles.rowLabel, { color: palette.textPrimary }]}>Theme</Text>
              <Pressable
                onPress={toggleTheme}
                style={[styles.themeToggle, { backgroundColor: palette.surface2, borderColor: palette.border }]}
              >
                <View style={[styles.themeOption, !isDark && { backgroundColor: accent }]}>
                  <Text style={[styles.themeOptionText, { color: !isDark ? '#000' : palette.textTertiary }]}>Light</Text>
                </View>
                <View style={[styles.themeOption, isDark && { backgroundColor: accent }]}>
                  <Text style={[styles.themeOptionText, { color: isDark ? '#000' : palette.textTertiary }]}>Dark</Text>
                </View>
              </Pressable>
            </View>
          </Card>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).duration(400)}>
          <Text style={[styles.sectionTitle, { color: palette.textTertiary }]}>SYSTEM METADATA</Text>
          <Card style={styles.card}>
            <View style={styles.row}>
              <Text style={[styles.rowLabel, { color: palette.textPrimary }]}>Engine Version</Text>
              <Text style={[styles.rowValue, { color: palette.textTertiary }]}>Aeterna 2.0.0</Text>
            </View>
            <View style={[styles.divider, { backgroundColor: palette.border }]} />
            <View style={styles.row}>
              <Text style={[styles.rowLabel, { color: palette.textPrimary }]}>Cloud Sync</Text>
              <Text style={[styles.rowValue, { color: '#a08860' }]}>Offline</Text>
            </View>
          </Card>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(300).duration(400)}>
          <Text style={[styles.sectionTitle, { color: palette.textTertiary }]}>ARCHIVE MANAGEMENT</Text>
          <View style={{ gap: 12 }}>
            <Pressable onPress={handleReset} style={({ pressed }) => [pressed && { opacity: 0.8 }]}>
              <Card style={[styles.dangerCard, { borderColor: withAlpha(error, 0.3), backgroundColor: withAlpha(error, 0.05) }]}>
                <Text style={[styles.dangerText, { color: error }]}>Reset Progress</Text>
                <Text style={[styles.dangerSub, { color: palette.textTertiary }]}>Permanently wipe all progress and stats</Text>
              </Card>
            </Pressable>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 12,
  },
  backBtn: {
    width: 44, height: 44, borderRadius: 22,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(201,150,42,0.3)',
  },
  headerTitle: { fontSize: 16, fontWeight: '800', letterSpacing: 2, textTransform: 'uppercase' },
  container: { paddingHorizontal: 20, gap: 20 },
  sectionTitle: {
    fontSize: 10, fontWeight: '800',
    letterSpacing: 3, textTransform: 'uppercase', marginTop: 8, marginBottom: 4,
  },
  card: { paddingVertical: 4, paddingHorizontal: 0, borderWidth: 1, borderColor: 'rgba(201,150,42,0.15)' },
  row: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 16,
  },
  rowLabel: { fontSize: 15, fontWeight: '600' },
  rowValue: { fontSize: 14, fontWeight: '500' },
  divider: { height: StyleSheet.hairlineWidth, marginHorizontal: 16 },
  themeToggle: {
    flexDirection: 'row', borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, padding: 3,
  },
  themeOption: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8,
  },
  themeOptionText: { fontSize: 12, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' },
  dangerCard: {
    paddingVertical: 16, paddingHorizontal: 16, borderWidth: 1,
  },
  dangerText: { fontSize: 15, fontWeight: '700' },
  dangerSub: { fontSize: 13, marginTop: 4 },
})