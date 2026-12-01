import { NativeTabs } from "expo-router/unstable-native-tabs";

export default function TabLayout() {
  return (
      <NativeTabs>
        <NativeTabs.Trigger name="log">
          <NativeTabs.Trigger.Label>Logging</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf="house.fill" md="home" />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="profile">
          <NativeTabs.Trigger.Label>Profile</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf="square.fill" md="settings" />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="camera">
          <NativeTabs.Trigger.Label>Camera</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf="square.fill" md="settings" />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="chat">
          <NativeTabs.Trigger.Label>Chat</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf="square.fill" md="settings" />
        </NativeTabs.Trigger>
      </NativeTabs>
  );
}
