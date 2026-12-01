import { getMonsters, goalNumber, initializeProgress, store, useTodayKey } from "@/utils/dbutil";
import { router, useFocusEffect } from "expo-router";
import { useHeaderHeight } from "expo-router/build/react-navigation";
import { useSQLiteContext } from "expo-sqlite";
import AsyncStorage from 'expo-sqlite/kv-store';
import { useCallback, useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { getRandomMonster, monsters } from "../../../utils/functions";

const Game = () => {
    const hheight = useHeaderHeight();
    const db = useSQLiteContext();
    const today = useTodayKey();
    const [counter, setCounter] = useState(0);
    const [target, setTarget] = useState(null);
    const [display, setDisplay] = useState('none');
    const[source, setSource] = useState(null);
    const [revealMonster, setRevealMonster] = useState(null);



    const load = useCallback(async () => {
        let monster;
        let c = 0;
        let t;
        const data = await getMonsters(db);
        const keys = await AsyncStorage.getAllKeys();

        await initializeProgress(db, today);

        for(const key of keys){
            if(await AsyncStorage.getItem(key) === "true"){
                if(data.length === 0){
                    c++;
            } else if (data[data.length-1].date === today){
                console.log("monster found today")
                c = 0;
            } else {
                c++
            }
                console.log(c);
            }
        }
        t = await goalNumber(db,today) - 2;
        
        if(c >= t){
            c = 0;
            monster = getRandomMonster(monsters);
            console.log(monster);
            setSource(monster?.uri);
            setDisplay('content');
            await store(db,monster?.name,monster?.uri,today);

            for(const key of keys){
                let keyCounter = 0;
                if(await AsyncStorage.getItem(key) === "true"){
                    await AsyncStorage.setItem(key,'false');
                }
            }

        }

        setCounter(c);
        setTarget(t)
        setRevealMonster(monster);
    }, [db, today]);

    useFocusEffect(useCallback(() => {
        load();
    }, [load]))

    return (
        <View style={styles.container} contentContainerStyle={{ paddingTop: hheight }}>
            <View style={styles.track}>
                <View style={[styles.fill, { width: `${(counter / target) * 100}%` }]} />
                <Text style={{ color: 'white', fontSize: 16, position: 'absolute', marginLeft: '40%' }}>{counter} / {target}</Text>
            </View>
            <View style={{ marginTop: 50 }}>
                <Image source={require("../../../assets/misc/egg.png")} style={{ width: 400, height: 400 }} />
            </View>
            <View>
                <TouchableOpacity style={[styles.button, { display: 'flex', justifyContent: "center", alignItems: 'center', marginTop: 70 }]} onPress={() => { router.push("/(tabs)/profile/storage");}}>
                    <Image source={require("../../../assets/misc/storage.png")} style={{ width: 100, height: 100 }} />
                </TouchableOpacity>
            </View>

            <View style={[styles.overlay, { display: `${display}` }]}>
                <TouchableOpacity onPress={() => { setDisplay('none') }} style={{ marginLeft: "90%", marginTop: "1%", backgroundColor: 'black', display:'flex', justifyContent:'center',alignItems:'center',width:25,height:25 }}>
                    <Text style={{fontSize:24, color:"white"}}>x</Text>
                </TouchableOpacity>
                <View style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    <Text style={{fontSize: 32}}>You got:</Text>
                    <Image source={source} style={{ width: 200, height: 200 }} />
                    <Text style={{fontSize: 32}}>{revealMonster?.name}!</Text>
                </View>

            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#1a1a1a',
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    button: {
        backgroundColor: "#a4133c",
        height: 100,
        width: 200,
        display: "flex",
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 50,
    },
    overlay: {
        backgroundColor: '#a4133c',
        position: 'absolute',
        width: 300,
        height: 300,
    },
    track: {
        height: 30,
        width: '50%',
        backgroundColor: '#1a1a1a',
        borderRadius: 5,
        borderWidth: 2,
        borderColor: 'white',
        borderStyle: 'solid',
        overflow: 'hidden',
    },
    fill: {
        height: '100%',
        backgroundColor: '#a4133c',
    },
})

export default Game;