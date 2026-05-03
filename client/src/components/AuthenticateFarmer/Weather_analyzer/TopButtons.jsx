import React from "react";

const upCities = [
  { id: 1, title: "Lucknow,IN", label: "Lucknow" },
  { id: 2, title: "Kanpur,IN", label: "Kanpur" },
  { id: 3, title: "Varanasi,IN", label: "Varanasi" },
  { id: 4, title: "Prayagraj,IN", label: "Prayagraj" },
  { id: 5, title: "Agra,IN", label: "Agra" },
  { id: 6, title: "Gorakhpur,IN", label: "Gorakhpur" },
];

function TopButtons({ setQuery }) {
  return (
    <div className="weather-city-pills px-1">
      {upCities.map((city) => (
        <button
          key={city.id}
          type="button"
          className="weather-city-pill text-white text-sm sm:text-base font-semibold px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 backdrop-blur-sm"
          onClick={() => setQuery({ q: city.title })}
        >
          {city.label}
        </button>
      ))}
    </div>
  );
}

export default TopButtons;
