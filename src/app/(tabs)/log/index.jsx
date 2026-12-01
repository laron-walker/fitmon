import { logProgress, useTodayKey } from "@/utils/dbutil";
import { Stack } from "expo-router";
import { useHeaderHeight } from "expo-router/build/react-navigation";
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useLlama } from "../../llama";

//UI Functions

//Text fields for measurements, items
const TextField = ({ recipe, onRecipe }) => {
  return (
    <View style={styles.textField}>
      <TextInput style={styles.textBox}
        placeholder="Natural Language(A pinch of salt)"
        placeholderTextColor={"gray"}
        value={recipe}
        onChangeText={onRecipe}
      />

    </View>
  );
};

let nextId = 0;
const k = process.env.EXPO_PUBLIC_FDC_KEY;

const Index = () => {
  const hheight = useHeaderHeight();
  const [data, setData] = useState([]);
  const { context, loading, error } = useLlama(null);
  const db = useSQLiteContext();
  const today = useTodayKey();


  const updateRow = (id, value) => {
    setData(prev =>
      prev.map(row => (row.id === id ? { ...row, recipe: value } : row))
    );
  };


  //WORK MORE ON CONVERSION
  const calculate = async () => {
    let tracking = '';
    for (let i = 0; i < data.length; i++) {
      tracking += `${data[i].recipe}\n`;
    }

    console.log(tracking);

    const stopWords = ['</s>', '<|end|>', '<|eot_id|>', '<|end_of_text|>', '<|im_end|>', '<|EOT|>', '<|END_OF_TURN_TOKEN|>', '<|end_of_turn|>', '<|endoftext|>'];

    const grammar = String.raw`
      root ::= "[" ws item ("," ws item)* ws "]"

      item ::= "{" ws "\"name\"" ws ":" ws string ws "," ws "\"quantity\"" ws ":" ws number ws "," ws "\"unit\"" ws ":" ws (unit | "null") ws "}"

      string ::= "\"" ([^"\\\n] | "\\" ["\\/bfnrt])* "\""

      number ::= "-"? [0-9]+ ("." [0-9]+)?

      unit ::= "\"" unitname "\""
      unitname ::= "teaspoon" | "tsp" | "tablespoon" | "tbsp" | "tb" | "fluid ounce" | "fl oz" | "cup" | "c" | "pint" | "pt" | "quart" | "qt" | "gallon" | "gal" | "milliliter" | "ml" | "liter" | "l" | "ounce" | "oz" | "pound" | "lb" | "gram" | "g" | "kilogram" | "kg"

      ws ::= [ \t\n]*
      `;

    const recipeResult = await context.completion(
      {
        messages: [
          {
            role: 'system',
            content: 'Extract every ingredient from the recipe as a JSON array. Each item has: "name" (the ingredient name as a string), "quantity" (a number), and "units" (a unit string, or default to null for items that dont have any units).',
          },
          {
            role: 'user',
            content: tracking,
          }
        ],
        grammar,
        n_predict: 1536,
        stop: stopWords,
        temperature: 0.1,
      },
    );

    console.log(recipeResult.text);
    const recipeJSON = JSON.parse(recipeResult.text);
    for (let i = 0; i < recipeJSON.length; i++) {
      const query = recipeJSON[i].name;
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
        logProgress(db,j+1,macros[j],today);
      }
    }
  };


  return (
    //place for components to be viewed in a scrollable view.
    <View style={styles.container}>

      <ScrollView style={styles.scrollView} contentContainerStyle={{ paddingTop: hheight }}>
        {data.map(row => (
          <TextField key={row.id}
            recipe={row.recipe}
            onRecipe={text => updateRow(row.id, text)}
          />
        ))}
      </ScrollView>

      <Stack.Screen options={{
        headerLeft: () => (
          //Adds components to the screen
          <TouchableOpacity onPress={() => {
            setData([...data, { id: nextId++, recipe: '' }])
          }}>
            <Text>Add</Text>
          </TouchableOpacity>
        ),
        headerRight: () => (
          <TouchableOpacity onPress={calculate}>
            <Text>Calculate</Text>
          </TouchableOpacity>
        ),
      }}
      />
    </View>
  );
};

export default Index;


//Styling
const styles = StyleSheet.create({
  container: {
    backgroundColor: 'midnightblue',
    height: '100%'
  },
  textField: {
    flexWrap: "wrap",
    flexDirection: 'row'
  },
  textBox: {
    fontSize: 10,
    color: 'white',
    flex: 1,
    marginEnd: .25,
    height: 50,
    borderColor: '#a4133c',
    borderWidth: 1,
    padding: 10,
  },
  scrollView: {
    height: 90,
    backgroundColor: '#1a1a1a'
  },
});

//Functions