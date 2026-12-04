import { Tabs } from 'expo-router';
import { Text } from 'react-native';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: '#E83E70',
      tabBarInactiveTintColor: '#9297A4',
      tabBarStyle: { backgroundColor: '#FFFFFF', borderTopColor: '#F1DCE5', height: 66, paddingTop: 8, paddingBottom: 8, paddingHorizontal: '18%' },
      tabBarItemStyle: { flex: 1, minWidth: 0 },
      tabBarLabelStyle: { fontSize: 10, fontWeight: '800' },
    }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 20 }}>⌂</Text> }} />
      <Tabs.Screen name="search" options={{ title: 'Search', tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 20 }}>⌕</Text> }} />
      <Tabs.Screen name="profile" options={{ title: 'Account', tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 19 }}>◎</Text> }} />
      <Tabs.Screen name="two" options={{ href: null }} />
    </Tabs>
  );
}
