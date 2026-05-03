import React from "react";
import { iconUrlFromCode } from "./services/weatherService";

function Forecast({ title, items }) {
  if (!items?.length) return null;

  return (
    <div className="mt-6">
      <div className="flex items-center justify-start">
        <p className="text-white font-semibold uppercase tracking-wider text-sm">
          {title}
        </p>
      </div>
      <hr className="my-3 border-white/20" />

      <div className="overflow-x-auto pb-2 -mx-1 scroll-smooth snap-x snap-mandatory">
        <div className="weather-forecast-row flex flex-row items-stretch justify-start gap-3 sm:gap-4 min-w-min px-1">
          {items.map((item, index) => (
            <div
              key={index}
              className="weather-forecast-card flex flex-col items-center justify-center rounded-2xl border border-white/15 bg-white/10 backdrop-blur-sm px-4 py-3 min-w-[5.5rem] shrink-0 text-white snap-start"
            >
              <p className="font-medium text-xs text-cyan-100/90 text-center">
                {item.title}
              </p>
              <img
                src={iconUrlFromCode(item.icon)}
                className="w-12 h-12 my-1"
                alt=""
              />
              <p className="font-semibold text-base">{`${item.temp.toFixed()}°`}</p>
              {item.pop != null && item.pop > 0 ? (
                <p className="text-[11px] text-sky-200 mt-1">{item.pop}% rain</p>
              ) : (
                <p className="text-[11px] text-white/40 mt-1">—</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Forecast;
