import { Stack } from "expo-router";
import { KeyboardProvider } from "react-native-keyboard-controller";

export default function ChatLayout() {
    return (
        <KeyboardProvider>
            <Stack>
                <Stack.Screen name="index" options={{
                    headerShown: true,
                    headerTitle: "Fitmon Chat",
                    headerBlurEffect: "regular",
                    headerTransparent: true,
                    headerShadowVisible: false,
                }} />
                <Stack.Screen
                    name="modal"
                    options={{
                        presentation: 'modal',
                        headerShown: true,
                        headerTitle: "Chat",
                        headerStyle: {
                            backgroundColor: "white"
                        },
                        headerShadowVisible: false,
                    }}
                />
            </Stack>
        </KeyboardProvider>
    );
}