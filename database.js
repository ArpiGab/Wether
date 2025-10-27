import sqlite3 from "sqlite3";
import { open } from "sqlite";

export const initDB = async () => {
  const db = await open({
    filename: "./weather.db",
    driver: sqlite3.Database,
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS cities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL
    );
  `);

  const rowCount = await db.get("SELECT COUNT(*) as count FROM cities");
  if (rowCount.count === 0) {
    const defaultCities = ["Yerevan", "London", "Paris", "New York", "Tokyo", "Dubai"];
    const insertStmt = await db.prepare("INSERT INTO cities (name) VALUES (?)");
    for (const city of defaultCities) {
      await insertStmt.run(city);
    }
    await insertStmt.finalize();
    console.log("✅ Default cities inserted into database");
  }

  return db;
};
