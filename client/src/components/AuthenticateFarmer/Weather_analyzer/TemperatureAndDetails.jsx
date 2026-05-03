import React, { useMemo } from "react";
import {
  UilTemperature,
  UilTear,
  UilWind,
  UilSun,
  UilSunset,
  UilEye,
  UilClouds,
  UilChart,
  UilWaterGlass,
  UilLocationArrow,
  UilBolt,
  UilFlower,
} from "@iconscout/react-unicons";
import {
  formatToLocalTime,
  iconUrlFromCode,
  windDegToCompass,
  uviLabel,
} from "./services/weatherService";

const glass =
  "rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md shadow-lg";

function StatCard({ icon: Icon, label, value, sub }) {
  return (
    <div
      className={`${glass} weather-stat-card flex flex-col justify-between p-3 min-h-[88px] text-white`}
    >
      <div className="flex items-center gap-1.5 text-cyan-100/90 text-xs font-medium uppercase tracking-wide">
        {Icon && <Icon size={16} className="opacity-90" />}
        <span>{label}</span>
      </div>
      <p className="text-lg font-semibold mt-1">{value}</p>
      {sub ? (
        <p className="text-[11px] text-white/70 mt-0.5 leading-snug">{sub}</p>
      ) : null}
    </div>
  );
}

function buildUpAdvisory({
  humidity,
  temp,
  speed,
  uvi,
  details,
  hourly,
  clouds,
  units,
}) {
  const tips = [];
  const isImperial = units === "imperial";
  const tempC = isImperial ? ((temp - 32) * 5) / 9 : temp;
  const nextRainPop = hourly?.length
    ? Math.max(...hourly.map((h) => h.pop ?? 0))
    : 0;

  if (humidity >= 78 && tempC >= 22) {
    tips.push(
      "High humidity with warm air raises fungal risk for wheat, potato, and tomato in the Gangetic belt—scout fields and improve drainage where water stands."
    );
  }
  if (nextRainPop >= 55) {
    tips.push(
      "Rain is likely soon—avoid urea top-dressing and foliar sprays until a clear window; protect stored grain and covered nurseries."
    );
  }
  const windForAdvisory = isImperial ? speed : speed * 3.6;
  const strongWind = isImperial ? 18 : 29;
  if (windForAdvisory >= strongWind) {
    tips.push(
      "Strong wind can drift sprays across bunds—spray early morning or use drift-reducing nozzles; secure poly tunnels and shade nets."
    );
  }
  if (uvi != null && uvi >= 6) {
    tips.push(
      "Strong sunshine—schedule irrigation or transplanting for early morning or evening; mulching helps sugarcane and vegetable beds retain moisture."
    );
  }
  if (clouds != null && clouds >= 85 && tempC < 18) {
    tips.push(
      "Heavy cloud cover with cool air can slow drying—delay fungicide if leaves stay wet; ventilate polyhouses if you grow high-value vegetables."
    );
  }
  if (
    /rain|drizzle|thunderstorm/i.test(details || "") &&
    tips.length < 3
  ) {
    tips.push(
      "Active monsoon-type conditions in UP—watch for waterlogging in rice paddies and divert runoff from vegetable rows on light soils."
    );
  }
  if (tips.length === 0) {
    tips.push(
      "Conditions look moderate for most rabi and kharif work in Uttar Pradesh—continue regular scouting, balanced NPK, and timely irrigation."
    );
  }
  return tips.slice(0, 3);
}

function TemperatureAndDetails({ weather, units = "metric" }) {
  const {
    details,
    description,
    icon,
    temp,
    temp_min,
    temp_max,
    sunrise,
    sunset,
    speed,
    humidity,
    feels_like,
    timezone,
    pressure,
    visibility,
    clouds,
    uvi,
    dew_point,
    wind_deg,
    wind_gust,
    hourly,
  } = weather;

  const uv = uviLabel(uvi);
  const compass = windDegToCompass(wind_deg);
  const windDisplay = units === "metric" ? speed * 3.6 : speed;
  const gustDisplay =
    wind_gust != null
      ? units === "metric"
        ? wind_gust * 3.6
        : wind_gust
      : null;
  const visText =
    visibility == null
      ? "—"
      : visibility >= 1000
        ? `${(visibility / 1000).toFixed(1)} km`
        : `${visibility} m`;

  const dewUnit = units === "metric" ? "°C" : "°F";
  const windUnit = units === "metric" ? "km/h" : "mph";
  const gustText =
    wind_gust != null ? `${wind_gust.toFixed(1)} ${windUnit}` : "—";

  const advisory = useMemo(
    () =>
      buildUpAdvisory({
        humidity,
        temp,
        speed,
        uvi,
        details,
        hourly,
        clouds,
        units,
      }),
    [humidity, temp, speed, uvi, details, hourly, clouds, units]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-1">
        <p className="text-center sm:text-left text-lg sm:text-xl font-medium text-cyan-100 capitalize tracking-wide">
          {description || details}
        </p>
        <span className="hidden sm:inline-block text-xs font-semibold uppercase tracking-widest text-white/50 border border-white/20 rounded-full px-3 py-1">
          Uttar Pradesh focus
        </span>
      </div>

      <div
        className={`weather-hero-temp ${glass} p-4 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 md:gap-10`}
      >
        <img
          src={iconUrlFromCode(icon)}
          alt=""
          className="weather-main-icon w-24 h-24 sm:w-32 sm:h-32 drop-shadow-2xl"
        />
        <p className="text-6xl sm:text-7xl font-light text-white tracking-tight">
          {`${temp.toFixed()}°`}
        </p>
        <div className="grid grid-cols-1 gap-3 w-full sm:w-auto sm:min-w-[200px]">
          <div className="flex items-center justify-center sm:justify-start text-white/95 text-sm gap-2">
            <UilTemperature size={20} className="text-cyan-200 shrink-0" />
            <span className="font-light">Feels like</span>
            <span className="font-semibold">{`${feels_like.toFixed()}°`}</span>
          </div>
          <div className="flex items-center justify-center sm:justify-start text-white/95 text-sm gap-2">
            <UilTear size={20} className="text-cyan-200 shrink-0" />
            <span className="font-light">Humidity</span>
            <span className="font-semibold">{`${humidity.toFixed()}%`}</span>
          </div>
          <div className="flex items-center justify-center sm:justify-start text-white/95 text-sm gap-2">
            <UilWind size={20} className="text-cyan-200 shrink-0" />
            <span className="font-light">Wind</span>
            <span className="font-semibold">{`${windDisplay.toFixed(1)} ${windUnit}${compass !== "—" ? ` · ${compass}` : ""}`}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-white/95 text-sm py-1">
        <div className="flex items-center gap-1.5">
          <UilSun size={18} className="text-amber-200" />
          <span className="font-light">Sunrise</span>
          <span className="font-medium">
            {formatToLocalTime(sunrise, timezone, "hh:mm a")}
          </span>
        </div>
        <span className="text-white/40">|</span>
        <div className="flex items-center gap-1.5">
          <UilSunset size={18} className="text-orange-200" />
          <span className="font-light">Sunset</span>
          <span className="font-medium">
            {formatToLocalTime(sunset, timezone, "hh:mm a")}
          </span>
        </div>
        <span className="text-white/40">|</span>
        <span className="font-light">
          High <span className="font-medium">{`${temp_max.toFixed()}°`}</span>
        </span>
        <span className="text-white/40">|</span>
        <span className="font-light">
          Low <span className="font-medium">{`${temp_min.toFixed()}°`}</span>
        </span>
      </div>

      <div>
        <h3 className="text-white/90 text-sm font-semibold uppercase tracking-wider mb-3 flex items-center gap-2">
          <UilChart size={18} />
          Detailed conditions
        </h3>
        <div className="weather-stat-grid grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          <StatCard
            icon={UilBolt}
            label="Pressure"
            value={pressure != null ? `${pressure} hPa` : "—"}
            sub="Sea-level systems; low pressure often means rain in the plains."
          />
          <StatCard
            icon={UilEye}
            label="Visibility"
            value={visText}
            sub="Fog in winter and dust pre-monsoon can cut visibility on UP roads."
          />
          <StatCard
            icon={UilClouds}
            label="Cloud cover"
            value={clouds != null ? `${clouds}%` : "—"}
            sub="Heavy cover slows leaf drying after sprays."
          />
          <StatCard
            icon={UilSun}
            label="UV index"
            value={uvi != null ? `${uvi.toFixed(1)} · ${uv.text}` : "—"}
            sub="Protect workers and tender transplants at peak hours."
          />
          <StatCard
            icon={UilWaterGlass}
            label="Dew point"
            value={
              dew_point != null ? `${dew_point.toFixed(1)}${dewUnit}` : "—"
            }
            sub="Close to air temperature means heavy dew and slower drying."
          />
          <StatCard
            icon={UilLocationArrow}
            label="Wind direction"
            value={compass}
            sub={
              wind_deg != null
                ? `${wind_deg.toFixed(0)}° from north`
                : "Compass bearing"
            }
          />
          <StatCard
            icon={UilWind}
            label="Wind gust"
            value={gustText}
            sub="Gusts matter for orchard fruit drop and spray drift."
          />
          <StatCard
            icon={UilTear}
            label="Moisture stress"
            value={
              humidity >= 65
                ? "Elevated"
                : humidity >= 40
                  ? "Moderate"
                  : "Dry air"
            }
            sub="Pair with field moisture checks for irrigation timing."
          />
        </div>
      </div>

      <div
        className={`weather-advisory-block ${glass} p-4 sm:p-6 md:p-7 border-emerald-400/35`}
      >
        <h3 className="text-emerald-100 font-bold text-sm uppercase tracking-wider mb-4 flex items-center gap-2">
          <UilFlower size={20} />
          Advisory for Uttar Pradesh farmers
        </h3>
        <ul className="space-y-3 text-white/92 text-sm md:text-[0.95rem] leading-relaxed">
          {advisory.map((line, i) => (
            <li key={i} className="flex gap-2">
              <span className="text-emerald-300 font-bold shrink-0">{i + 1}.</span>
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default TemperatureAndDetails;
