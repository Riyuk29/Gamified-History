import { Tabs } from 'expo-router'
import { View } from 'react-native'
import { BookOpen, Map, Zap, Trophy, User } from 'lucide-react-native'
import TabBar, { TAB_BAR_HEIGHT } from '@/components/TabBar'
import { useTheme } from '@/contexts/ThemeContext'

export default function TabsLayout() {
  const { palette } = useTheme()

  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: palette.bg },
        tabBarStyle: { height: TAB_BAR_HEIGHT },
      }}
    >
      <Tabs.Screen
        name="learn"
        options={{
          tabBarLabel: 'Learn',
          tabBarIcon: ({ color, size }) => (
            <BookOpen size={size} color={color} strokeWidth={1.6} />
          ),
        }}
      />
      <Tabs.Screen
        name="skill-tree"
        options={{
          tabBarLabel: 'Skill Tree',
          tabBarIcon: ({ color, size }) => (
            <Map size={size} color={color} strokeWidth={1.6} />
          ),
        }}
      />
      <Tabs.Screen
        name="daily"
        options={{
          tabBarLabel: 'Daily',
          tabBarIcon: ({ color, size }) => (
            <View style={{ position: 'relative' }}>
              <Zap size={size} color={color} strokeWidth={1.6} fill={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="leaderboard"
        options={{
          tabBarLabel: 'Ranks',
          tabBarIcon: ({ color, size }) => (
            <Trophy size={size} color={color} strokeWidth={1.6} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <User size={size} color={color} strokeWidth={1.6} />
          ),
        }}
      />
    </Tabs>
  )
}
