import { DateTime, FixedOffsetZone } from "luxon";

const API_KEY = "1fa9ff4126d95b8db54f3897a208e91c";
const BASE_URL = "https://api.openweathermap.org/data/2.5";

const getWeatherData = (infoType, searchParams) => {
  const url = new URL(BASE_URL + "/" + infoType);
  url.search = new URLSearchParams({ ...searchParams, appid: API_KEY });

  return fetch(url).then((res) => res.json());
};

const formatCurrentWeather = (data) => {
  if (data.cod && String(data.cod) !== "200") {
    throw new Error(data.message || "Weather data unavailable");
  }

  const {
    coord: { lat, lon },
    main: {
      temp,
      feels_like,
      temp_min,
      temp_max,
      humidity,
      pressure,
      sea_level,
      grnd_level,
    },
    name,
    dt,
    sys: { country, sunrise, sunset },
    weather,
    wind,
    visibility,
    clouds,
    timezone: tzOffsetSeconds,
  } = data;

  const w0 = weather?.[0];
  if (!w0) {
    throw new Error("Incomplete weather response");
  }
  const details = w0.main;
  const icon = w0.icon;
  const description = w0.description;
  const weatherId = w0.id;

  const speed = wind?.speed ?? 0;
  const wind_deg = wind?.deg ?? null;
  const wind_gust = wind?.gust ?? null;

  return {
    lat,
    lon,
    temp,
    feels_like,
    temp_min,
    temp_max,
    humidity,
    pressure: pressure ?? null,
    sea_level: sea_level ?? null,
    grnd_level: grnd_level ?? null,
    name,
    dt,
    country,
    sunrise,
    sunset,
    details,
    description,
    weatherId,
    icon,
    speed,
    wind_deg,
    wind_gust,
    visibility: visibility ?? null,
    clouds: clouds?.all ?? null,
    tzOffsetSeconds: tzOffsetSeconds ?? null,
  };
};

const formatForecastWeather = (data) => {
  if (!data.timezone || !data.daily || !data.hourly) {
    return null;
  }

  let { timezone, daily, hourly, current } = data;

  const dailyItems = daily.slice(1, 7).map((d) => ({
    title: formatToLocalTime(d.dt, timezone, "ccc"),
    temp: d.temp.day,
    icon: d.weather[0].icon,
    pop: d.pop != null ? Math.round(d.pop * 100) : null,
    summary: d.weather[0].description,
  }));

  const hourlyItems = hourly.slice(1, 9).map((d) => ({
    title: formatToLocalTime(d.dt, timezone, "hh:mm a"),
    temp: d.temp,
    icon: d.weather[0].icon,
    pop: d.pop != null ? Math.round(d.pop * 100) : null,
  }));

  const fromCurrent = current
    ? {
        uvi: current.uvi ?? null,
        dew_point: current.dew_point ?? null,
        visibility_m: current.visibility ?? null,
        pressure_oc: current.pressure ?? null,
        wind_deg_oc: current.wind_deg ?? null,
        wind_gust_oc: current.wind_gust ?? null,
      }
    : {};

  return {
    timezone,
    daily: dailyItems,
    hourly: hourlyItems,
    ...fromCurrent,
  };
};

const getFormattedWeatherData = async (searchParams) => {
  const raw = await getWeatherData("weather", searchParams);
  const formattedCurrentWeather = formatCurrentWeather(raw);

  const { lat, lon } = formattedCurrentWeather;

  const onecallRaw = await getWeatherData("onecall", {
    lat,
    lon,
    exclude: "minutely,alerts",
    units: searchParams.units,
  });

  const formattedForecast = formatForecastWeather(onecallRaw);

  const tz =
    formattedForecast?.timezone ??
    (formattedCurrentWeather.tzOffsetSeconds != null
      ? formattedCurrentWeather.tzOffsetSeconds
      : "Asia/Kolkata");

  const merged = {
    ...formattedCurrentWeather,
    ...(formattedForecast || {
      daily: [],
      hourly: [],
      uvi: null,
      dew_point: null,
    }),
    timezone: tz,
  };

  if (merged.pressure == null && merged.pressure_oc != null) {
    merged.pressure = merged.pressure_oc;
  }
  if (merged.wind_deg == null && merged.wind_deg_oc != null) {
    merged.wind_deg = merged.wind_deg_oc;
  }
  if (merged.wind_gust == null && merged.wind_gust_oc != null) {
    merged.wind_gust = merged.wind_gust_oc;
  }
  if (merged.visibility == null && merged.visibility_m != null) {
    merged.visibility = merged.visibility_m;
  }

  return merged;
};

const formatToLocalTime = (
  secs,
  zone,
  format = "cccc, dd LLL yyyy' | Local time: 'hh:mm a"
) => {
  if (zone == null) {
    return DateTime.fromSeconds(secs).toUTC().toFormat(format);
  }
  if (typeof zone === "number") {
    const z = FixedOffsetZone.instance(Math.round(zone / 60));
    return DateTime.fromSeconds(secs, { zone: z }).toFormat(format);
  }
  return DateTime.fromSeconds(secs, { zone }).toFormat(format);
};

export const windDegToCompass = (deg) => {
  if (deg == null || Number.isNaN(deg)) return "—";
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(deg / 45) % 8];
};

export const uviLabel = (uvi) => {
  if (uvi == null || Number.isNaN(uvi)) return { text: "—", tone: "muted" };
  if (uvi < 3) return { text: "Low", tone: "low" };
  if (uvi < 6) return { text: "Moderate", tone: "mod" };
  if (uvi < 8) return { text: "High", tone: "high" };
  if (uvi < 11) return { text: "Very high", tone: "vhigh" };
  return { text: "Extreme", tone: "extreme" };
};

const iconUrlFromCode = (code) =>
  `http://openweathermap.org/img/wn/${code}@2x.png`;

export default getFormattedWeatherData;

export { formatToLocalTime, iconUrlFromCode };
