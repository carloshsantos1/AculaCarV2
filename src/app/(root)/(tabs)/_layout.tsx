import { Tabs } from "expo-router/js-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import TabIcon from "@/components/TabIcon";
import { icons } from "../../../../constants";

const tabs = [
  { name: "home", title: "Início", icon: icons.home },
  { name: "caronas", title: "Caronas", icon: icons.list },
  { name: "chat", title: "Chat", icon: icons.chat },
  { name: "profile", title: "Perfil", icon: icons.profile },
] as const;

export default function Layout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          height: 72,
          marginHorizontal: 20,
          marginBottom: Math.max(insets.bottom, 16),
          // o item da aba já tem 5px de padding, por isso o topo é menor
          paddingTop: 7,
          paddingBottom: 17,
          paddingHorizontal: 8,
          borderRadius: 36,
          borderTopWidth: 0,
          backgroundColor: "#333333",
        },
        tabBarItemStyle: { height: 48, padding: 0 },
        tabBarIconStyle: { width: 48, height: 48 },
      }}
    >
      {tabs.map(({ name, title, icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ focused }) => <TabIcon source={icon} focused={focused} />,
          }}
        />
      ))}
    </Tabs>
  );
}
