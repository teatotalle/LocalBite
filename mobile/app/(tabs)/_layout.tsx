import { Tabs } from 'expo-router';
import { Text, View } from 'react-native';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: '#E83E70',
      tabBarInactiveTintColor: '#9297A4',
      tabBarStyle: { backgroundColor: '#FFFFFF', borderTopColor: '#E7EAE7', height: 68, paddingTop: 7, paddingBottom: 8, paddingHorizontal: 12, width: '100%', maxWidth: 760, alignSelf: 'center' },
      tabBarItemStyle: { flex: 1, minWidth: 0 },
      tabBarLabelStyle: { fontSize: 10, fontWeight: '800' },
    }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 20 }}>⌂</Text> }} />
      <Tabs.Screen name="search" options={{ title: 'Search', tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 20 }}>⌕</Text> }} />
      <Tabs.Screen name="wallet" options={{ title: 'Wallet', tabBarIcon: ({ color }) => <View style={{ width: 22, height: 16, borderWidth: 2, borderColor: color, borderRadius: 4, justifyContent: 'center', alignItems: 'flex-end', paddingRight: 3 }}><View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: color }} /></View> }} />
      <Tabs.Screen name="profile" options={{ title: 'Account', tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 19 }}>◎</Text> }} />
      <Tabs.Screen name="two" options={{ href: null }} />
    </Tabs>
  );
}
