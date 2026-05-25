import { useEffect, useState } from "react";
import "./App.css";

import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Filler,
  Tooltip,
  Legend,
} from "chart.js";

import { Line } from "react-chartjs-2";

ChartJS.register(
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Filler,
  Tooltip,
  Legend,
);

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [hourly, setHourly] = useState([]);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);

  const apiKey = "b83490c5958a770b49294190a83b0446";

  /* INITIAL LOAD */

  useEffect(() => {
    getLocationWeather();
  }, []);

  /* VIDEO BACKGROUND */

  const getVideo = () => {
    if (!weather) return "/videos/clear.mp4";

    const condition = weather.weather[0].main.toLowerCase();

    if (condition.includes("thunder")) {
      return "/videos/thunder.mp4";
    }

    if (condition.includes("rain") || condition.includes("drizzle")) {
      return "/videos/rain.mp4";
    }

    if (condition.includes("cloud")) {
      return "/videos/clouds.mp4";
    }

    if (condition.includes("snow")) {
      return "/videos/snow.mp4";
    }

    return "/videos/clear.mp4";
  };

  /* LOCATION WEATHER */

  const getLocationWeather = () => {
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude, longitude } = pos.coords;

      fetchWeatherByCoords(latitude, longitude);
    });
  };

  /* FETCH WEATHER BY COORDS */

  const fetchWeatherByCoords = async (lat, lon) => {
    try {
      setLoading(true);

      /* CURRENT WEATHER */

      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`,
      );

      const data = await res.json();

      if (data.cod !== 200) {
        alert("Unable to fetch weather");
        return;
      }

      setWeather(data);

      /* FORECAST */

      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`,
      );

      const forecastData = await forecastRes.json();

      setForecast(
        forecastData.list
          .filter((i) => i.dt_txt.includes("12:00:00"))
          .slice(0, 5),
      );

      setHourly(forecastData.list.slice(0, 8));
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  /* SEARCH WEATHER */

  const getWeather = async (selectedCity = city) => {
    if (!selectedCity) return;

    try {
      setLoading(true);

      /* CURRENT WEATHER */

      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${selectedCity}&appid=${apiKey}&units=metric`,
      );

      const data = await res.json();

      if (data.cod !== 200) {
        alert("City not found");
        return;
      }

      setWeather(data);

      /* FORECAST */

      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${selectedCity}&appid=${apiKey}&units=metric`,
      );

      const forecastData = await forecastRes.json();

      setForecast(
        forecastData.list
          .filter((i) => i.dt_txt.includes("12:00:00"))
          .slice(0, 5),
      );

      setHourly(forecastData.list.slice(0, 8));

      setSuggestions([]);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  /* CITY SUGGESTIONS */

  const fetchSuggestions = async (value) => {
    if (value.length < 2) {
      setSuggestions([]);
      return;
    }

    try {
      const res = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${value}&limit=5&appid=${apiKey}`,
      );

      const data = await res.json();

      setSuggestions(data);
    } catch (err) {
      console.log(err);
    }
  };

  /* CHART */

  const chartData = {
    labels: hourly.map((i) =>
      new Date(i.dt_txt).toLocaleTimeString([], {
        hour: "2-digit",
      }),
    ),

    datasets: [
      {
        label: "Temperature",
        data: hourly.map((i) => i.main.temp),
        borderColor: "#ffffff",
        backgroundColor: "rgba(255,255,255,0.12)",
        fill: true,
        tension: 0.4,
      },
    ],
  };

  return (
    <div className="app">
      {/* VIDEO BACKGROUND */}

      <video
        key={getVideo()}
        autoPlay
        muted
        loop
        playsInline
        className="bg-video"
      >
        <source src={getVideo()} type="video/mp4" />
      </video>

      {/* OVERLAY */}

      <div className="overlay"></div>

      {/* MAIN DASHBOARD */}

      <div className="dashboard">
        {/* TOP BAR */}

        <div className="top-bar">
          <h1>WeatherSphere</h1>

          <div className="search">
            <div className="search-wrapper">
              <input
                type="text"
                placeholder="Search city..."
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);

                  fetchSuggestions(e.target.value);
                }}
                onKeyDown={(e) => e.key === "Enter" && getWeather()}
              />

              {/* SUGGESTIONS */}

              {suggestions.length > 0 && (
                <div className="suggestions">
                  {suggestions.map((item, i) => (
                    <div
                      key={i}
                      className="suggestion-item"
                      onClick={() => {
                        setCity(item.name);

                        getWeather(item.name);

                        setSuggestions([]);
                      }}
                    >
                      {item.name}, {item.state ? item.state + ", " : ""}
                      {item.country}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* SEARCH BUTTON */}

            <button onClick={getWeather}>Search</button>

            {/* LOCATION BUTTON */}

            <button onClick={getLocationWeather}>My Location</button>
          </div>
        </div>

        {/* LOADING */}

        {loading && <p className="loading">Loading...</p>}

        {/* WEATHER DATA */}

        {weather && (
          <div className="content-grid">
            {/* LEFT SECTION */}

            <div className="left">
              {/* HERO */}

              <div className="hero-card glass">
                <div>
                  <p className="condition">{weather.weather[0].description}</p>

                  <h2 className="temp">{Math.round(weather.main.temp)}°</h2>

                  <p className="city-name">{weather.name}</p>
                </div>

                <img
                  src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@4x.png`}
                  alt=""
                />
              </div>

              {/* HOURLY */}

              <div className="glass section">
                <h3>Hourly Forecast</h3>

                <div className="hourly">
                  {hourly.map((item, i) => (
                    <div className="hour-card" key={i}>
                      <p>
                        {new Date(item.dt_txt).toLocaleTimeString([], {
                          hour: "2-digit",
                        })}
                      </p>

                      <img
                        src={`https://openweathermap.org/img/wn/${item.weather[0].icon}.png`}
                        alt=""
                      />

                      <h4>{Math.round(item.main.temp)}°</h4>
                    </div>
                  ))}
                </div>
              </div>

              {/* CHART */}

              <div className="glass section">
                <h3>Temperature Trend</h3>

                <div className="chart-box">
                  <Line data={chartData} />
                </div>
              </div>
            </div>

            {/* RIGHT SECTION */}

            <div className="right">
              {/* WEEKLY FORECAST */}

              <div className="glass section">
                <h3>Weekly Forecast</h3>

                {forecast.map((day, i) => (
                  <div className="forecast-row" key={i}>
                    <p>
                      {new Date(day.dt_txt).toLocaleDateString("en-US", {
                        weekday: "short",
                      })}
                    </p>

                    <img
                      src={`https://openweathermap.org/img/wn/${day.weather[0].icon}.png`}
                      alt=""
                    />

                    <h4>{Math.round(day.main.temp)}°</h4>
                  </div>
                ))}
              </div>

              {/* STATS */}

              <div className="stats-grid">
                <div className="glass stat">
                  <p>Humidity</p>

                  <h2>{weather.main.humidity}%</h2>
                </div>

                <div className="glass stat">
                  <p>Wind</p>

                  <h2>{weather.wind.speed} km/h</h2>
                </div>

                <div className="glass stat">
                  <p>Feels Like</p>

                  <h2>{Math.round(weather.main.feels_like)}°</h2>
                </div>

                <div className="glass stat">
                  <p>Pressure</p>

                  <h2>{weather.main.pressure}</h2>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
