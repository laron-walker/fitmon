import { Stack, router } from "expo-router";
import { Text, TouchableOpacity } from "react-native";

export default function ProfileLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{
        headerShown: true,
        headerTitle: "Profile",
        headerBlurEffect: "regular",
        headerTransparent: true,
        headerShadowVisible: false,
        headerLeft: () => (
          <TouchableOpacity onPress={() => { router.push("/(tabs)/profile/modalTwo") }}><Text>Game</Text></TouchableOpacity>
        )
      }} />
      <Stack.Screen
        name="modal"
        options={{
          presentation: "formSheet",
          sheetAllowedDetents: 'fitToContents',
          headerShown: false
        }}
      />
      <Stack.Screen
        name="modalTwo"
        options={{
          headerTitle: 'Game',
          headerBlurEffect: "regular",
          headerTransparent: true,
          headerShadowVisible: false,
        }}
      />
      <Stack.Screen
        name="storage"
        options={{
          presentation: 'modal',
          headerShown: true,
          headerTitle: "Storage",
          headerStyle: {
            backgroundColor: "#a4133c"
          },
          headerShadowVisible: false,
        }}
      />
    </Stack>
  );
}