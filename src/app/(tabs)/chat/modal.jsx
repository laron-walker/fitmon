import { Image } from "expo-image";
import { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { FlatList, GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardStickyView } from "react-native-keyboard-controller";
import { useLlama } from "../../llama";

const ChatFooter = ({ onPress, setInput }) => {

    return (
        <KeyboardStickyView>
            <View style={styles.input}>
                <TextInput style={styles.inputField} placeholder="Type your message here..." placeholderTextColor={"gray"} onChangeText={setInput}>

                </TextInput>
                <TouchableOpacity style={styles.button} onPress={onPress}>
                    <Image source={require("../../../../assets/images/Send.png")} style={{ width: 50, height: 50, alignSelf: "center" }} />
                </TouchableOpacity>
            </View>
        </KeyboardStickyView>
    );
}

const Modal = () => {
    const { context, loading, error } = useLlama(null);
    const [input, setInput] = useState(null);
    const [data, setData] = useState([]);

    //handles all chat messages
    const handleMessages = async () => {


        setData([{ role: 'user', content: input }, ...data]);
        setInput('');

        const stopWords = ['</s>', '<|end|>', '<|eot_id|>', '<|end_of_text|>', '<|im_end|>', '<|EOT|>', '<|END_OF_TURN_TOKEN|>', '<|end_of_turn|>', '<|endoftext|>'];

        const result = await context.completion(
            {
                messages: [
                    {
                        role: 'system',
                        content: 'This is a conversation between user and fitness coach, be helpful, but concise in your explanations with no markdown language or emojis.',
                    },
                    {
                        role: 'user',
                        content: input,
                    }
                ],
                n_predict: 1024,
                stop: stopWords,
            },
            (partial) => {
                const { token } = partial
            },
        )

        setData(prev => [{ role: 'assistant', content: result.text }, ...prev])

        console.log("Timings: ", result.timings);

        const url = new URL('https://oss.exercisedb.dev/api/v1/exercises');
        url.search = new URLSearchParams({
            bodyParts: 'upper arms',
            limit: 5
        })

        console.log(url.toString());

        const res = await fetch(url);
        if (!res.ok) throw new Error(`FDC error ${res.status}`);
        const dat = await res.json();
        console.log(dat.data[0])
    };

    //FlatList renderItem 
    const renderItem = ({ item, index }) => {

        return (
            <View style={[styles.chatBubble, item.role === 'user' ? styles.user : styles.assistant]}>
                <Text style={item.role === 'user' ? { color: "white" } : { color: "black" }}>{item.role === 'user' ? 'You' : 'Fitmon'}:</Text>

                <Text style={item.role === 'user' ? { color: "white" } : { color: "black" }}>{item.content}</Text>
            </View>
        );
    }

    return (
        <GestureHandlerRootView style={styles.container}>
            <FlatList style={styles.chat}
                inverted
                data={data}
                renderItem={renderItem}
            //keyExtractor={item => item.role}
            />
            <ChatFooter onPress={handleMessages} setInput={setInput} />
        </GestureHandlerRootView>
    );
}

export default Modal;


const styles = StyleSheet.create({
    container: {
        backgroundColor: "#1a1a1a",
        height: "100%",
        alignItems: "center",
        justifyContent: "center"
    },
    input: {
        backgroundColor: "#a4133c",
        width: "95%",
        height: 90,
        flexDirection: "row",
        flexWrap: "wrap",
        marginBottom: 10,
        borderRadius: 50,
        alignItems: "center",
    },
    chat: {
        backgroundColor: "#1a1a1a",
        width: "100%",
        marginBottom: 10,
    },
    inputField: {
        height: "100%",
        width: "85%",
        borderRadius: 50

    },
    button: {
        height: "100%",
        width: "15%",
        alignItems: "center",
        justifyContent: "center"
    },
    chatBubble: {
        marginBottom: 10,
        alignItems: "flex-start",
        padding: 10,
        borderRadius: 20,
    },
    user: {
        alignItems: "flex-end",
        backgroundColor: "#a4133c"
    },
    assistant: {
        alignItems: "flex-start",
        backgroundColor: "white"
    },
});