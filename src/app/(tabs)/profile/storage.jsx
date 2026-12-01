import { getMonsters } from '@/utils/dbutil';
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useEffect, useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { FlatList, GestureHandlerRootView } from "react-native-gesture-handler";

const Storage = () => {
    const [data, setData] = useState([]);
    const db = useSQLiteContext();
    const [values, setValues] = useState([null, null, null, 'none']);

    const load = useCallback(async () => {
        setData(await getMonsters(db));
    }, [db]);

    useEffect(() => {
        load();
    }, [load]);

    const renderItem = ({ item, index }) => {
        return (
            <TouchableOpacity style={styles.renderContainer} onPress={() => {setValues([item.uri, item.name, item.date, "content"]);}}>
                <Image source={item.uri} style={{ height: 50, width: 50 }} />
                <Text style={{ color: 'white' }}>{item.name}</Text>
                <Text style={{ color: '#a4133c' }}>{item.date}</Text>
            </TouchableOpacity>
        );
    }
    return (
        <GestureHandlerRootView style={styles.container}>
            <FlatList style={{ width: "100%", height: '100%' }}
                data={data}
                renderItem={renderItem}
                numColumns={3}
            />
            <View style={[styles.overlay, {display: `${values[3]}`}]}>
                <TouchableOpacity style={{marginLeft: '88%',marginTop: '-48%', backgroundColor:'#a4133c', width: 25, height: 25, display:'flex', justifyContent:'center', alignItems:'center'}} onPress={() => {setValues([null, null, null, 'none'])}}>
                    <Text>X</Text>
                </TouchableOpacity>
                <View style={[styles.renderContainer]}>
                    <Image source={values[0]}/>
                    <Text>{values[1]}</Text>
                    <Text>{values[2]}</Text>
                </View>
            </View>
        </GestureHandlerRootView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#1a1a1a",
        justifyContent: 'center',
        alignItems: 'center',
    },
    renderContainer: {
        width: "33%",
        height: 100,
        borderStyle: "solid",
        borderWidth: 2,
        borderColor: 'white',
        justifyContent: 'center',
        alignItems: 'center',
    },
    overlay: {
        position: 'absolute',
        height: 250,
        width: 250,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: "white"
    }
})

export default Storage;