import React, { useState } from "react";
import { UilSearch, UilLocationPoint } from "@iconscout/react-unicons";
import { toast } from "react-toastify";

function Inputs({ setQuery, units, setUnits }) {
  const [city, setCity] = useState("");

  const handleUnitsChange = (e) => {
    const selectedUnit = e.currentTarget.name;
    if (units !== selectedUnit) setUnits(selectedUnit);
  };

  const handleSearchClick = () => {
    if (city !== "") setQuery({ q: city });
  };

  const handleLocationClick = () => {
    if (navigator.geolocation) {
      toast.info("Fetching users location.");
      navigator.geolocation.getCurrentPosition((position) => {
        toast.success("Location fetched!");
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        setQuery({
          lat,
          lon,
        });
      });
    }
  };

  return (
    <div className="weather-search-strip flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <div className="flex flex-1 min-w-0 items-center gap-2 sm:gap-3">
        <input
          value={city}
          onChange={(e) => setCity(e.currentTarget.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearchClick()}
          type="text"
          placeholder="Search city (e.g. Meerut,IN or Bareilly)..."
          className="weather-search-input flex-1 min-w-0 capitalize placeholder:lowercase"
        />
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            className="weather-icon-btn"
            onClick={handleSearchClick}
            aria-label="Search city"
          >
            <UilSearch size={26} />
          </button>
          <button
            type="button"
            className="weather-icon-btn"
            onClick={handleLocationClick}
            aria-label="Use my location"
          >
            <UilLocationPoint size={26} />
          </button>
        </div>
      </div>
      <div className="weather-unit-toggle flex items-center justify-center gap-1 sm:gap-2 border-t border-white/15 pt-3 sm:pt-0 sm:border-t-0 sm:border-l sm:border-white/20 sm:pl-5 shrink-0">
        <button
          type="button"
          name="metric"
          className={`weather-unit-btn ${units === "metric" ? "is-active" : ""}`}
          onClick={handleUnitsChange}
        >
          °C
        </button>
        <span className="text-white/50 text-lg leading-none">|</span>
        <button
          type="button"
          name="imperial"
          className={`weather-unit-btn ${units === "imperial" ? "is-active" : ""}`}
          onClick={handleUnitsChange}
        >
          °F
        </button>
      </div>
    </div>
  );
}

export default Inputs;
