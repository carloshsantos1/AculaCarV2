import { Stack } from "expo-router";

export default function Layout() {
  return (
    <Stack>
      <Stack.Screen name="welcome" options={{ headerShown: false }} />
      <Stack.Screen name="cadastrar" options={{ headerShown: false }} />
      <Stack.Screen name="logar" options={{ headerShown: false }} />
    </Stack>
  );
}
