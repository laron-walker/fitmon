export const monsters = [
    {uri: require('../assets/monsters/1.png'), name: "charmander"},
    {uri: require('../assets/monsters/2.png'), name: "bulbasaur"},
    {uri: require('../assets/monsters/3.png'), name: "squirtle"},
    {uri: require('../assets/monsters/4.png'), name: "nidoranf"},
    {uri: require('../assets/monsters/5.png'), name: "nidoranm"},
    {uri: require('../assets/monsters/6.png'), name: "magikarp"},
    {uri: require('../assets/monsters/7.png'), name: "dratini"},
    {uri: require('../assets/monsters/8.png'), name: "mewtwo"},
    {uri: require('../assets/monsters/9.png'), name: "mew"},
    {uri: require('../assets/monsters/10.png'), name: "gastly"},
    {uri: require('../assets/monsters/11.png'), name: "machop"}
];

export function getRandomMonster(monsters){
    const random = Math.floor(Math.random() * monsters.length);
    return monsters[random];
}