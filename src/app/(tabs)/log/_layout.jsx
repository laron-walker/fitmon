import { Stack } from "expo-router";

export default function LogLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{
        headerShown: true,
        headerTitle: "Log Macros",
        headerBlurEffect: "regular",
        headerTransparent: true,
        headerShadowVisible: false,
      }} />
    </Stack>
  );
}