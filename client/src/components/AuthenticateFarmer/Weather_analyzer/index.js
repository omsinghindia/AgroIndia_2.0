import TopButtons from "./TopButtons";
import Inputs from "./Inputs";
import TimeAndLocation from "./TimeAndLocation";
import TemperatureAndDetails from "./TemperatureAndDetails";
import Forecast from "./Forecast";
import getFormattedWeatherData from "./services/weatherService";
import { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./weather-analyzer.css";

function backgroundForWeather(weather, units) {
  if (!weather) return "from-slate-800 via-cyan-900 to-blue-950";
  const id = weather.weatherId ?? 800;
  const threshold = units === "metric" ? 20 : 60;
  const warm = weather.temp > threshold;

  if (id >= 200 && id < 300) {
    return "from-indigo-950 via-violet-900 to-slate-900";
  }
  if (id >= 300 && id < 600) {
    return "from-slate-800 via-blue-900 to-cyan-950";
  }
  if (id >= 600 && id < 700) {
    return "from-slate-700 via-slate-600 to-zinc-800";
  }
  if (id === 800) {
    return warm
      ? "from-amber-800 via-orange-900 to-rose-950"
      : "from-cyan-800 via-teal-900 to-blue-950";
  }
  if (id > 800) {
    return warm
      ? "from-slate-700 via-amber-900/80 to-orange-950"
      : "from-slate-800 via-cyan-900 to-slate-900";
  }
  return "from-cyan-800 via-blue-900 to-indigo-950";
}

function WeatherAnalyzer() {
  const [query, setQuery] = useState({ q: "Lucknow,IN" });
  const [units, setUnits] = useState("metric");
  const [weather, setWeather] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const fetchWeather = async () => {
      const message = query.q ? query.q : "current location.";
      toast.info("Fetching weather for " + message);

      try {
        const data = await getFormattedWeatherData({ ...query, units });
        if (cancelled) return;
        toast.success(
          `Successfully fetched weather for ${data.name}, ${data.country}.`
        );
        setWeather(data);
      } catch (err) {
        if (cancelled) return;
        toast.error(err?.message || "Could not load weather. Try another city.");
        setWeather(null);
      }
    };

    fetchWeather();
    return () => {
      cancelled = true;
    };
  }, [query, units]);

  const bg = backgroundForWeather(weather, units);

  return (
    <div
      className={`weather-page relative w-full min-h-[calc(100vh-56px)] mt-14 overflow-hidden bg-gradient-to-br ${bg}`}
    >
      <div className="weather-page__blobs" aria-hidden>
        <span className="weather-page__blob weather-page__blob--1" />
        <span className="weather-page__blob weather-page__blob--2" />
        <span className="weather-page__blob weather-page__blob--3" />
      </div>
      <div className="weather-page__shine" aria-hidden />

      <header className="weather-page__hero text-center px-4 pt-8 pb-4 md:pt-12 md:pb-6">
        <h2 className="weather-page__title">Weather details</h2>
        <p className="weather-page__lead">
          Live conditions and farm-oriented guidance for Uttar Pradesh and nearby
          districts
        </p>
      </header>

      <div className="weather-page__container max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pb-16 md:pb-20">
        <TopButtons setQuery={setQuery} />
        <Inputs setQuery={setQuery} units={units} setUnits={setUnits} />

        {weather && (
          <div className="weather-page__data space-y-6 md:space-y-8">
            <TimeAndLocation weather={weather} />
            <TemperatureAndDetails weather={weather} units={units} />

            <Forecast title="Hourly outlook" items={weather.hourly} />
            <Forecast title="Daily outlook" items={weather.daily} />
          </div>
        )}
      </div>

      <ToastContainer autoClose={5000} theme="colored" newestOnTop={true} />
    </div>
  );
}

export default WeatherAnalyzer;
