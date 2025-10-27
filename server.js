import express from "express";
import axios from "axios";
import dotenv from "dotenv";
import { initDB } from "./database.js";

dotenv.config();

const app = express();
const PORT = 3000;
let db;

app.use(express.json());

const getWeatherForCity = async (cityName) => {
  const apiKey = process.env.OPENWEATHER_API_KEY;
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&units=metric&appid=${apiKey}`;
  const response = await axios.get(url);
  const data = response.data;
  return {
    city: data.name,
    temperature: data.main.temp,
  };
};

app.get("/v1/weather", async (req, res) => {
  const city = req.query.city;

  try {
    if (city) {
      const weatherData = await getWeatherForCity(city);
      return res.json(weatherData);
    }

    const cities = await db.all("SELECT name FROM cities");
    const weatherList = await Promise.all(cities.map((c) => getWeatherForCity(c.name)));

    res.json({
      count: weatherList.length,
      data: weatherList,
    });
  } catch (error) {
    console.error("Error:", error.message);
    res.status(500).json({ error: "Could not fetch weather data" });
  }
});

app.post("/v1/weather", async (req, res) => {
  const authKey = req.headers["or"];
  const SECRET_KEY = "arevot";

  if (authKey !== SECRET_KEY) {
    return res.status(403).json({ error: "Forbidden: Invalid or missing key" });
  }

  const { city } = req.body;

  if (!city) {
    return res.status(400).json({ error: "City name is required" });
  }

  try {
    await db.run("INSERT OR IGNORE INTO cities (name) VALUES (?)", [city]);
    res.json({ message: `City '${city}' added successfully` });
  } catch (error) {
    console.error("DB Error:", error.message);
    res.status(500).json({ error: "Failed to insert city" });
  }
});

const startServer = async () => {
  db = await initDB();
  app.listen(PORT, () => {
    console.log(`✅ Weather API running on http://localhost:${PORT}`);
  });
};

startServer();
