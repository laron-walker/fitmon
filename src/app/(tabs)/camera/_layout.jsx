import { Stack } from "expo-router";

export default function CameraLayout() {
  return(
    <Stack>
      <Stack.Screen name= "index" options={{
        headerShown: true,
        headerTitle:"Camera",
        headerBlurEffect: "regular",
        headerTransparent: true,
        headerShadowVisible: false,
        }} />
    </Stack>
  );
}