import { Stack } from "expo-router";
import { SQLiteProvider } from 'expo-sqlite';
import AsyncStorage from 'expo-sqlite/kv-store';
import { Suspense } from "react";
import { ActivityIndicator } from "react-native";
import { LlamaProvider } from "./llama";

async function migrateDb(db) {
  await db.execAsync(
    `
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS goals (
      id INTEGER PRIMARY KEY NOT NULL,
      name TEXT NOT NULL UNIQUE,
      target REAL NOT NULL,
      unit TEXT
    );
    INSERT OR IGNORE INTO goals (name, target, unit) VALUES 
    ('protein', 0, 'g'),
    ('fats', 0, 'g'),
    ('carbs', 0, 'g'),
    ('calories', 0, 'kcal'),
    ('steps', 0, 'steps');
    CREATE TABLE IF NOT EXISTS entries(
      id INTEGER PRIMARY KEY NOT NULL,
      goal_id INTEGER NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
      date TEXT NOT NULL,
      amount REAL NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS storage(
    id INTEGER PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    uri TEXT NOT NULL,
    date TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_entries_date_goal ON entries(date, goal_id);
    `
  );

  const keys = await AsyncStorage.getAllKeys();
  if (keys.length === 0) {

    AsyncStorage.setItemSync("protein", "false");
    AsyncStorage.setItemSync("fat", "false");
    AsyncStorage.setItemSync("carbs", "false");
    AsyncStorage.setItemSync("calories", "false");
    AsyncStorage.setItemSync("steps", "false");
    
  }
}

export default function RootLayout() {
  return (
    <Suspense fallback={<ActivityIndicator />}>
      <SQLiteProvider databaseName="fitness.db" onInit={migrateDb} useSuspense>
        <LlamaProvider>
          <Stack>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          </Stack>
        </LlamaProvider>
      </SQLiteProvider>
    </Suspense>


  );
}