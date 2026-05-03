import React from "react";
import { formatToLocalTime } from "./services/weatherService";

function TimeAndLocation({ weather: { dt, timezone, name, country } }) {
  return (
    <div className="weather-time-block mb-2 md:mb-4">
      <div className="flex items-center justify-center my-2 md:my-3">
        <p className="text-white/90 text-base sm:text-lg font-light text-center px-2">
          {formatToLocalTime(dt, timezone)}
        </p>
      </div>

      <div className="flex flex-col items-center justify-center gap-1 my-1">
        <p className="text-white text-2xl sm:text-4xl font-bold text-center px-2 tracking-tight">
          {`${name}, ${country}`}
        </p>
        {country === "IN" && (
          <p className="text-cyan-100/90 text-xs sm:text-sm font-semibold uppercase tracking-[0.2em]">
            Uttar Pradesh and northern India context
          </p>
        )}
      </div>
    </div>
  );
}

export default TimeAndLocation;
