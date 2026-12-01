import { Image } from "expo-image";
import { Link } from "expo-router";
import { useHeaderHeight } from "expo-router/build/react-navigation";
import { StyleSheet, Text, View } from "react-native";


const Chat = () => {
        const hheight = useHeaderHeight();
    return (
        <View style={[styles.container, {paddingTop: hheight}]}>
            <Link href='/(tabs)/chat/modal'>
                <View style={styles.link}>
                    <Image source={require('../../../../assets/images/PowerButton.svg')} style={{ width: 100, height: 100,}} />
                    <Text style={{fontSize: 24, color: "#a4133c"}}>Enter Chat</Text>
                </View>
            </Link>
        </View>
    );
}

export default Chat;

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#1a1a1a',
        height: '100%',
        flexDirection: 'row',
        flexDirection: 'wrap',
        alignItems: "center",
        justifyContent: "center"
    },

    link: {
        
        width: 200,
        height: 200,
        borderRadius: 100,
        alignItems: "center",
        justifyContent: "center"
    }
});