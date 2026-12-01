import { logProgress, useTodayKey } from '@/utils/dbutil';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useHeaderHeight } from "expo-router/build/react-navigation";
import { useSQLiteContext } from 'expo-sqlite';
import { useRef, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLlama } from "../../llama";

const Camera = () => {

    const hheight = useHeaderHeight();
    const k = process.env.EXPO_PUBLIC_FDC_KEY;

    const [permission, requestPermission] = useCameraPermissions();
    const [scanned, setScanned] = useState(false);
    const scanLock = useRef(false);
    const db = useSQLiteContext();
    const today = useTodayKey();
    const { context, loading, error } = useLlama(null);

    if (!permission) {
        return;
    }

    if (!permission.granted) {
        Alert.alert("Permission denied", "Camera Permissions are required.");
        requestPermission();
        return;
    }

    const handleBarCodeScanned = async ({ type, data }) => {
        if (scanLock.current) return;
        scanLock.current = true;
        setScanned(true);
        const result = await fetch(
            `https://world.openfoodfacts.org/api/v3.3/product/${data}.json?fields=nutriments`
        )
        if (!result.ok) throw new Error(`OFF error ${result.status}`);
        const dat = await result.json();
        console.log(dat.status);
        const macros = [dat.product.nutriments.proteins_serving, dat.product.nutriments.fat_serving, dat.product.nutriments.carbohydrates_serving, dat.product.nutriments["energy-kcal_serving"]];
        for (let i = 0; i < macros.length; i++) {
            logProgress(db, i + 1, macros[i], today);
        }
        console.log("Carbs: ", dat.product.nutriments.carbohydrates_serving, "\nFats: ", dat.product.nutriments.fat_serving, "\nProtein: ", dat.product.nutriments.proteins_serving);
        console.log("Calories: ", dat.product.nutriments["energy-kcal_serving"]);
        return dat.status === 1 ? dat.product : null;
    };

    const resetScan = () => {
        scanLock.current = false;
        setScanned(false);
    };

    const takePhotoAsync = async () => {
        const takePhotoPerms = await ImagePicker.requestCameraPermissionsAsync();

        if (!takePhotoPerms.granted) {
            Alert.alert("Permission denied", "Camera Permissions are required.");
            requestPermission();
            return;
        }

        let result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            quality: 0
        });

        if (!result.canceled) {

            const stopWords = ['</s>', '<|end|>', '<|eot_id|>', '<|end_of_text|>', '<|im_end|>', '<|EOT|>', '<|END_OF_TURN_TOKEN|>', '<|end_of_turn|>', '<|endoftext|>'];

            const grammar = String.raw`
                root ::= "[" ws item ("," ws item){0,14} ws "]"

                item ::= "{" ws "\"name\"" ws ":" ws string ws "," ws "\"quantity\"" ws ":" ws integer ws "}"

                string ::= "\"" ([^"\\\n] | "\\" ["\\/bfnrt])* "\""

                integer ::= "-"? ("0" | [1-9] [0-9]*)

                ws ::= [ \t\n]{0,8}
                `;

            console.log("Process Starting")

            const imageResult = await context.completion(
                {
                    messages: [
                        {
                            role: 'system',
                            content: 'You are a food analyst. Look only at the edible food and drink in the picture. For each edible item, give its name and quantity. combine identical entries and update its quantity. use strict json schema.',
                        },
                        {
                            role: 'user',
                            content: [
                                { type: 'text', text: 'what food items are in this image?' },
                                { type: 'image_url', image_url: { url: result.assets[0].uri } },
                            ],
                        },
                    ],
                    grammar,
                    temperature: 0.2,
                    stop: stopWords,
                    n_predict: 400,
                });



            console.log("Result: ", imageResult.text);
            const imageJSON = JSON.parse(imageResult.text);

            for (let i = 0; i < imageJSON.length; i++) {
                const query = imageJSON[i].name;
                const quantity = imageJSON[i].quantity;
                const url = new URL('https://api.nal.usda.gov/fdc/v1/foods/search');
                url.search = new URLSearchParams({
                    query,
                    api_key: k,
                });
                const res = await fetch(url);
                if (!res.ok) throw new Error(`FDC error ${res.status}`);
                const dat = await res.json();
                const macros = [dat.foods[0].foodNutrients[0].value, dat.foods[0].foodNutrients[1].value, dat.foods[0].foodNutrients[2].value, dat.foods[0].foodNutrients[3].value];
                for (let j = 0; j < macros.length; j++) {
                    logProgress(db, j + 1, macros[j]*quantity, today);
                }
            }
        }

    };


    return (
        <View style={[styles.container, { paddingTop: hheight }]} >
            <CameraView facing="back"
                style={styles.camera}
                onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
                barcodeScannerSettings={{
                    barcodeTypes: ['upc_a', 'upc_e', 'ean13', 'ean8'],
                }}
                onCameraReady={() => console.log('camera good')}
                onMountError={(e) => console.log(e)}
            />
            <TouchableOpacity style={styles.button} onPress={resetScan}>
                <Text>Scan Again</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={takePhotoAsync}>
                <Text>Take Picture</Text>
            </TouchableOpacity>
        </View>
    );
}

export default Camera;

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#1a1a1a',
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "center",
        height: '100%'
    },
    camera: {
        width: "100%",
        height: "85%",

        borderColor: "#a4133c",
        borderWidth: 10,
    },
    button: {
        width: "50%",
        backgroundColor: "#a4133c",
        height: 40,
        borderRadius: 25,
        justifyContent: "center",
        alignItems: "center"
    }
})