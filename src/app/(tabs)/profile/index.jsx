import { getTodayProgress, useTodayKey } from '@/utils/dbutil';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useHeaderHeight } from "expo-router/build/react-navigation";
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";


const Profile = () => {

    const hheight = useHeaderHeight();
    const local = useLocalSearchParams();
    const db = useSQLiteContext();
    const today = useTodayKey();
    const [goals, setGoals] = useState([]);

    const load = useCallback(async () => {
        setGoals(await getTodayProgress(db, today));
    }, [db, today]);

    useFocusEffect(
        useCallback(() => {
        load();
        }, [load])
    );
    
    const testMetrics = [
        { Metric: "Age", value: 23 },
        { Metric: "Gender", value: "Male" },
        { Metric: "Weight(lbs)", value: 180 },
        { Metric: "Height(in)", value: 76 },
    ]

    return (
        <View style={[styles.container, { paddingTop: hheight }]}>
            <View style={styles.profileContainer}>
                <Image source={{ uri: local.selectedValue }} style={styles.profile} />
                <TouchableOpacity onPress={() => router.push("/(tabs)/profile/modal")} style={styles.link}><Text style={{ fontSize: 16 }}>Edit profile</Text></TouchableOpacity>
            </View>
            <View style={styles.labelContainer}>
                <View style={styles.metrics}>
                    <Text>{testMetrics[0].Metric} : {testMetrics[0].value}</Text>
                    <Text>{testMetrics[1].Metric} : {testMetrics[1].value}</Text>
                    <Text>{testMetrics[2].Metric} : {testMetrics[2].value}</Text>
                    <Text>{testMetrics[3].Metric} : {testMetrics[3].value}</Text>
                </View>
                <View style={styles.label}>
                    <Text>Protein:</Text>
                    <Text>{goals[0]?.progress.toFixed(1)} / {goals[0]?.target}{goals[0]?.unit}</Text>
                </View>
                <View style={styles.label}>
                    <Text>Fats:</Text>
                    <Text>{goals[1]?.progress.toFixed(1)} / {goals[1]?.target}{goals[1]?.unit}</Text>
                </View>
                <View style={styles.label}>
                    <Text>Carbs:</Text>
                    <Text>{goals[2]?.progress.toFixed(1)} / {goals[2]?.target}{goals[2]?.unit}</Text>
                </View>
                <View style={[styles.label, { width: '100%', justifyContent: 'center', alignItems: 'center' }]}>
                    <Text>Calories:</Text>
                    <Text>{goals[3]?.progress} / {goals[3]?.target}{goals[3]?.unit}</Text>
                </View>
                <View style={[styles.label, { width: '100%', justifyContent: 'center', alignItems: 'center' }]}>
                    <Text>Steps:</Text>
                    <Text>{goals[4]?.progress} / {goals[4]?.target}</Text>
                </View>
            </View>
        </View>
    );
};

export default Profile;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#1a1a1a",
    },

    labelContainer: {
        marginTop: 20,
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: 20,
    },

    label: {
        backgroundColor: "#a4133c",

        padding: 10,
        width: 100,
        height: 50,

        borderRadius: 10,
        overflow: "hidden",

        textAlignVertical: "center",
        textAlign: "center",

        boxShadow: [{
            color: "black",
            spreadDistance: 0,
            blurRadius: 6,
            offsetX: 6,
            offsetY: 10,

        }],
    },

    metrics: {
        backgroundColor: "white",

        padding: 10,
        width: "90%",
        height: 100,

        borderRadius: 10,
        overflow: "hidden",

        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",

        boxShadow: [{
            color: "black",
            spreadDistance: 0,
            blurRadius: 6,
            offsetX: 6,
            offsetY: 10,

        }],
    },

    graphs: {
        backgroundColor: "white",

        width: "90%",
        height: 250,

        borderRadius: 10,
        overflow: "hidden",

        boxShadow: [{
            color: "black",
            spreadDistance: 0,
            blurRadius: 6,
            offsetX: 6,
            offsetY: 10,

        }],
    },

    profile: {
        backgroundColor: "white",

        width: 100,
        height: 100,
        borderRadius: 50,
        overflow: "hidden",

        boxShadow: [{
            color: "black",
            spreadDistance: 0,
            blurRadius: 6,
            offsetX: 6,
            offsetY: 10,

        }],
    },

    link: {
        backgroundColor: "#a4133c",
        width: 100,
        height: 50,
        color: "black",
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 15,

        boxShadow: [{
            color: "black",
            spreadDistance: 0,
            blurRadius: 6,
            offsetX: 6,
            offsetY: 10,

        }],
    },

    profileContainer: {
        marginTop: 20,
        flexDirection: "column",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: 20,
        marginStart: "39%"
    },

});