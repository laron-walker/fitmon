import AsyncStorage from 'expo-sqlite/kv-store';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

function getDateKey(d = new Date()) {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

export function getTodayProgress(db, dateKey) {
    return db.getAllAsync(
        `SELECT g.id, g.name, g.name, g.target, g.unit,
            COALESCE(SUM(e.amount), 0 ) AS progress
        FROM goals g
        LEFT JOIN entries e ON e.goal_id = g.id AND e.date = ?
        GROUP BY g.id
        `, dateKey
    );
}

export async function updateGoals(db, protein, fats, carbs, cal, steps) {
    await db.withTransactionAsync(async () => {
        await db.runAsync('UPDATE goals SET target = ? WHERE name = ?', protein, 'protein');
        await db.runAsync('UPDATE goals SET target = ? WHERE name = ?', fats, 'fats');
        await db.runAsync('UPDATE goals SET target = ? WHERE name = ?', carbs, 'carbs');
        await db.runAsync('UPDATE goals SET target = ? WHERE name = ?', cal, 'calories');
        await db.runAsync('UPDATE goals SET target = ? WHERE name = ?', steps, 'steps');
    });
}

export function logProgress(db, goalId, amount, dateKey) {
    return db.runAsync(
        'INSERT INTO entries (goal_id, date,amount,created_at) VALUES (?,?,?,?)',
        goalId, dateKey, amount, Date.now()
    )
}

export function useTodayKey() {
    const [today, setToday] = useState(getDateKey());

    useEffect(() => {
        const update = () => setToday(getDateKey());

        const sub = AppState.addEventListener('change', (state) => {
            if (state === 'active') update();
        });

        const now = new Date();
        const nextMidnight = new Date(now.getFullYear, now.getMonth(), now.getDate() + 1);
        const timer = setTimeout(update, nextMidnight - now + 1000);

        return () => {
            sub.remove();
            clearTimeout(timer);
        };
    }, [today]
    );
    return today;
}

export async function initializeProgress(db, dateKey) {
    const goals = await getTodayProgress(db, dateKey);
    if (goals[0]?.progress >= goals[0]?.target && await AsyncStorage.getItem('protein') === 'false') {
        await AsyncStorage.setItem('protein', 'true');
    }
    if (goals[1]?.progress >= goals[1]?.target && await AsyncStorage.getItem('fat') === 'false') {
        await AsyncStorage.setItem('fat', 'true');
    }
    if (goals[2]?.progress >= goals[2]?.target && await AsyncStorage.getItem('carbs') === 'false') {
        await AsyncStorage.setItem('carbs', 'true');
    }
    if (goals[3]?.progress >= goals[3]?.target && await AsyncStorage.getItem('calories') === 'false') {
        await AsyncStorage.setItem('calories', 'true');
    }
    if (goals[4]?.progress >= goals[4]?.target && await AsyncStorage.getItem('steps') === 'false') {
        await AsyncStorage.setItem('steps', 'true');
    };
}

export async function goalNumber(db, dateKey) {
    const goals = await getTodayProgress(db, dateKey);
    return goals.length;
}

export function store(db, name, uri, dateKey){
    return db.runAsync('INSERT INTO storage (name,uri,date) VALUES (?,?,?)',name, uri, dateKey);
}
export  async function getMonsters(db){
   return (await db.getAllAsync('SELECT * FROM storage;'));
}

