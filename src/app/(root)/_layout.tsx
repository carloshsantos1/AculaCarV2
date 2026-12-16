import { Stack } from "expo-router";

const Layout = () => {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="criar-carona" />
      <Stack.Screen name="minhas-reservas" />
      <Stack.Screen name="conversa" />
      <Stack.Screen name="nova-conversa" />
    </Stack>
  );
};

export default Layout;
