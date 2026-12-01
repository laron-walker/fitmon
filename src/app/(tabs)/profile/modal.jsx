import { updateGoals } from '@/utils/dbutil';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { Button } from "expo-router/build/react-navigation";
import { useSQLiteContext } from 'expo-sqlite';
import { Alert, View } from "react-native";

const Modal = () => {
    const db = useSQLiteContext();

    const pickImageAsync = async () => {

        let pickImagePerms = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if(!pickImagePerms.granted){
            Alert.alert("Permission denied", " Library Permissions are required.");
            return;
        }

        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            quality: 1,
        });

        if (!result.canceled) {
            router.dismissTo({
                pathname: "/(tabs)/profile",
                params: {selectedValue: result.assets[0].uri},
            });
        }
    }

    const takePhotoAsync = async () => {
        const takePhotoPerms = await ImagePicker.requestCameraPermissionsAsync();

        if (!takePhotoPerms.granted){
            Alert.alert("Permission denied", "Camera Permissions are required.");
            return;
        }

        let result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            quality: 1
        });

        if (!result.canceled) {
            router.dismissTo({
                pathname: "/(tabs)/profile",
                params: {selectedValue: result.assets[0].uri},
            });
        }

    }

    const changeGoals = async () =>{
        await updateGoals(db, 180, 50, 120, 3600, 5000);
    }

    return(
        <View>
            <Button onPress={takePhotoAsync}>Take Picture</Button>
            <Button onPress={pickImageAsync}>Change Profile Picture</Button>
            <Button onPress={changeGoals}>Change Metrics/Goals</Button>
        </View>
    );

}

export default Modal;