import { Colors } from '@/constants/colors';
import { Tabs } from 'expo-router';
import { Text } from 'react-native';

function Icon({ label, focused }: { label: string; focused: boolean }) {
  return <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>{label}</Text>;
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Colors.card,
          borderTopColor: Colors.border,
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 8,
        },
        tabBarActiveTintColor: Colors.gold,
        tabBarInactiveTintColor: Colors.textSecondary,
        tabBarLabelStyle: { fontFamily: 'IBMPlexSans_500Medium', fontSize: 10 },
      }}
    >
      <Tabs.Screen name="index"
        options={{ title: 'Dashboard', tabBarIcon: ({ focused }: { focused: boolean }) => <Icon label="⬡" focused={focused} /> }} />
      <Tabs.Screen name="offers"
        options={{ title: 'Mes offres', tabBarIcon: ({ focused }: { focused: boolean }) => <Icon label="◉" focused={focused} /> }} />
      <Tabs.Screen name="messages"
        options={{ title: 'Messages', tabBarIcon: ({ focused }: { focused: boolean }) => <Icon label="◫" focused={focused} /> }} />
      <Tabs.Screen name="wallet"
        options={{ title: 'Finances', tabBarIcon: ({ focused }: { focused: boolean }) => <Icon label="◎" focused={focused} /> }} />
      <Tabs.Screen name="profile"
        options={{ title: 'Profil', tabBarIcon: ({ focused }: { focused: boolean }) => <Icon label="◈" focused={focused} /> }} />
      {/* Hide legacy template screen */}
      <Tabs.Screen name="explore" options={{ href: null }} />
    </Tabs>
  );
}
