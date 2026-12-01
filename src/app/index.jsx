import { useFocusEffect, useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";

const Index = () => {
    const router = useRouter();

    useFocusEffect(() => {
        router.replace('/(tabs)/profile')
    })

    return (
        <View style={styles.container}>
        </View>
    );
}

export default Index;

const styles = StyleSheet.create({
    container: {
        backgroundColor: 'midnightblue',
        height: '100%'
    },
});