import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Tabs } from 'expo-router';

import { colors } from '@/constants/theme';

type IconName = React.ComponentProps<typeof FontAwesome>['name'];

function icon(name: IconName) {
  function TabIcon({ color }: { color: unknown }) {
    return <FontAwesome name={name} size={22} color={color as string} />;
  }
  return TabIcon;
}

/** Bottom tabs: Home, Activities and Goal. */
export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.white,
        headerTitleStyle: { fontWeight: '700' },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        sceneStyle: { backgroundColor: colors.bg },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Home', headerShown: false, tabBarIcon: icon('home') }} />
      <Tabs.Screen name="activities" options={{ title: 'Activities', tabBarIcon: icon('list-ul') }} />
      <Tabs.Screen name="goals" options={{ title: 'Goal', headerTitle: 'Weekly Goal', tabBarIcon: icon('trophy') }} />
    </Tabs>
  );
}
