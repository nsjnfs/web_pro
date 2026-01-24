import { useState } from "react";
import "./App.css"; 

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [tomorrow, setTomorrow] = useState(null);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);
  const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;

  const fetchWeather = async () => {
    if (!city) return;
    try {
      setError("");
      const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&lang=ja&appid=${API_KEY}`);
      if (!res.ok) {
        throw new Error("都市が見つかりません");
      }
      const data = await res.json();
      setWeather(data);
      setHistory((prev) => {
        const filtered = prev.filter((c) => c !== data.name);
        return [data.name, ...filtered].slice(0, 5);
      });
      fetchTomorrow();
    } catch (err) {
      setWeather(null);
      setError(err.message);
    }
  };

  const fetchTomorrow = async () => {
    try {
      const res = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&lang=ja&appid=${API_KEY}`);
      if (!res.ok) {
        throw new Error("予報が取得できません");
      }
      const data = await res.json();
      const tomorrowDate = new Date();
      tomorrowDate.setDate(tomorrowDate.getDate() + 1);
      const targetDate = tomorrowDate.toISOString().split("T")[0];
      const target = data.list.find((item) => item.dt_txt.startsWith(targetDate) && item.dt_txt.includes("12:00:00"));
      setTomorrow(target || null);
    } catch (err) {
    setTomorrow(null);
  }
};

  return (
    <div style={{ padding: "20px" }}>
      <h1>天気情報表示サイト</h1>
      <input
        type="text"
        placeholder="都市名を入力（例：Tokyo）"
        value={city}
        onChange={(e) => setCity(e.target.value)}
      />
      <button onClick={fetchWeather} style={{ marginLeft: "8px" }}>検索</button>

      {history.length > 0 && (
        <div style={{ marginTop: "10px" }}>
          <h3>検索履歴</h3>
          <ul>{history.map((item, index) => (
            <li
              key={index}
              style={{ cursor: "pointer", color: "blue" }}
              onClick={() => setCity(item)}
              >
              {item}
            </li>
          ))}
          </ul>
        </div>
      )}

      {error && <p style={{ color: "red" }}>{error}</p>}
      {weather && (
        <>
        <h2 className="location">{weather.name}</h2>
        <div className="cards-container">
          <div className="weather-card">
            <h3>現在の天気</h3>
            <p>{weather.weather[0].description}</p>
            <p>気温：{weather.main.temp} ℃</p>
            <p>湿度：{weather.main.humidity} %</p>
            <p>風速：{weather.wind.speed} m/s</p>
            <img src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}/>
          </div>
          
          {tomorrow && (
            <div className="weather-card">
              <h3>明日の12時の予報</h3>
              <p>{tomorrow.weather[0].description}</p>
              <p>気温：{tomorrow.main.temp} ℃</p>
              <p>湿度：{tomorrow.main.humidity} %</p>
              <p>風速：{tomorrow.wind.speed} m/s</p>
              <img src={`https://openweathermap.org/img/wn/${tomorrow.weather[0].icon}@2x.png`}/>
            </div>
          )}
        </div>
        </>
      )}
    </div>
  );
}

export default App;