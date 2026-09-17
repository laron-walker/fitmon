import { Stack } from "expo-router";
import { Button } from "expo-router/build/react-navigation";
import { useState } from "react";
import { ScrollView, StyleSheet, TextInput, View } from "react-native";

//UI Functions

//Text fields for measurements, item, and macros
const TextField = () => {
  return (
    <View style={styles.textField}>
      <TextInput style={styles.textBox} placeholder="Measurement(1/4 cup)" placeholderTextColor={"gray"} >

      </TextInput>
      <TextInput style={styles.textBox} placeholder="Ingredient" placeholderTextColor={"gray"}>

      </TextInput>
      <TextInput style={styles.textBox} placeholder="Macro 1" placeholderTextColor={"gray"}>

      </TextInput>
    </View>);
}

let nextId = 0;

const Index = () => {
  const [tests, setTests] = useState([]);
  return (
    //place for components to be viewed in a scrollable view.
    <View style={styles.container}>
      
      <ScrollView style={styles.scrollView}>
        {tests.map(test => (
          <TextField key={test.id} />
        ))}
      </ScrollView>
      
      <Stack.Screen options={{
        headerLeft: () => (
          //Adds components to the screen
          <Button onPress={() => {
            setTests([...tests, { id: nextId++ }])
          }}>Wowzers</Button>
        ),
      }}
      />
    </View>
  );
}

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
    borderColor: 'white',
    borderWidth: 1,
    padding: 10,
  },
  scrollView: {
    height: 90,
    backgroundColor: 'midnightblue'
  },
});

//Functions