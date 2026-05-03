import React from "react";
import { Link } from "react-router-dom";
import {
  BsArrowRight,
  BsCalendarWeek,
  BsCloudRain,
  BsDroplet,
  BsGeoAlt,
  BsGlobe2,
  BsMoisture,
  BsSun,
  BsThermometerHalf,
  BsWater,
} from "react-icons/bs";
import "./IndraPage.css";

const CROP_WATER_STAGES = [
  {
    stage: "Germination & early growth",
    focus: "Light, frequent moisture; avoid waterlogging.",
  },
  {
    stage: "Vegetative / canopy",
    focus: "Match ET with soil depth; watch leaf roll and wilting.",
  },
  {
    stage: "Flowering & grain / pod fill",
    focus: "Critical window — deficit irrigation hits yield most here.",
  },
  {
    stage: "Ripening / maturity",
    focus: "Reduce irrigation where crop benefits from drier finish.",
  },
];

export default function IndraPage() {
  return (
    <div className="indra-shell">
      <div className="indra-page">
        <header className="indra-hero">
          <div className="indra-hero-bg" aria-hidden />
          <div className="indra-hero-inner">
            <div className="indra-hero-badge">
              <BsMoisture aria-hidden />
              Water intelligence
            </div>
            <h1 className="indra-hero-title">
              <span className="indra-hero-title-mark">INDRA</span>
            </h1>
            <p className="indra-lead">
              Irrigation planning, rainfall context, and crop-stage water priorities — so you can time
              water, protect yield, and prepare for dry or hot spells (demo hub; connect sensors or APIs
              when ready).
            </p>
            <div className="indra-hero-chips">
              <span className="indra-chip">
                <BsSun aria-hidden /> Weather-linked timing
              </span>
              <span className="indra-chip">
                <BsCalendarWeek aria-hidden /> Growth-stage aware
              </span>
              <span className="indra-chip">
                <BsDroplet aria-hidden /> Conservation tips
              </span>
            </div>
          </div>
        </header>

        <nav className="indra-quick-links" aria-label="Related GrowFarm tools">
          <Link className="indra-quick-link" to="/Weatherdetails">
            <BsCloudRain aria-hidden />
            Weather details
            <BsArrowRight className="indra-quick-link-arrow" aria-hidden />
          </Link>
          <Link className="indra-quick-link" to="/more/bhoomi">
            <BsGlobe2 aria-hidden />
            BHOOMI — land &amp; satellite
            <BsArrowRight className="indra-quick-link-arrow" aria-hidden />
          </Link>
        </nav>

        <div className="indra-grid">
          <section className="indra-card">
            <h2>
              <BsDroplet aria-hidden /> Water &amp; irrigation
            </h2>
            <ul>
              <li>Track canal and well supply windows against crop growth stages.</li>
              <li>Compare rainfall with irrigation need for the season.</li>
              <li>Plan deficit irrigation where water is limited.</li>
            </ul>
          </section>

          <section className="indra-card">
            <h2>
              <BsSun aria-hidden /> Weather &amp; forecasts
            </h2>
            <ul>
              <li>
                Use{" "}
                <Link className="indra-inline-link" to="/Weatherdetails">
                  Weather details
                </Link>{" "}
                in GrowFarm for short-range rain, temperature, and stress context.
              </li>
              <li>Align irrigation skips with forecast wet spells; top up before long dry windows.</li>
              <li>Watch heat stress alongside moisture — both drive crop water demand.</li>
            </ul>
          </section>

          <section className="indra-card">
            <h2>
              <BsThermometerHalf aria-hidden /> Risk watch (demo)
            </h2>
            <ul>
              <li>
                <strong>Dry spell:</strong> flag when rain &lt; crop need for several days; prioritise
                critical stages (flowering, grain fill).
              </li>
              <li>
                <strong>Heat wave:</strong> raise irrigation frequency slightly, prefer early morning or
                evening to cut evaporation losses.
              </li>
              <li>
                <strong>Waterlogging:</strong> after heavy rain, delay irrigation until field capacity
                recovers.
              </li>
            </ul>
          </section>

          <section className="indra-card indra-card--table">
            <h2>
              <BsCalendarWeek aria-hidden /> Crop stage &amp; water focus
            </h2>
            <p className="indra-card-dek">
              Illustrative guide — tune to your crop, soil, and local advisory.
            </p>
            <div className="indra-stage-table" role="table" aria-label="Crop stages and water focus">
              <div className="indra-stage-row indra-stage-row--head" role="row">
                <span role="columnheader">Stage</span>
                <span role="columnheader">Water focus</span>
              </div>
              {CROP_WATER_STAGES.map(({ stage, focus }) => (
                <div key={stage} className="indra-stage-row" role="row">
                  <span role="cell">{stage}</span>
                  <span role="cell">{focus}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="indra-card">
            <h2>
              <BsWater aria-hidden /> Efficiency &amp; conservation
            </h2>
            <ul>
              <li>Drip or sprinkler where feasible — less loss than unlined flood on light soils.</li>
              <li>Mulch and residue cover to cut evaporation from the soil surface.</li>
              <li>Level fields and maintain bunds to hold water evenly across the plot.</li>
              <li>Match depth of irrigation to rooting depth; shallow roots need lighter, more frequent water.</li>
            </ul>
          </section>

          <section className="indra-card">
            <h2>
              <BsGeoAlt aria-hidden /> Maps &amp; context
            </h2>
            <p>
              Pair rainfall and irrigation plans with field boundaries and terrain from{" "}
              <Link className="indra-inline-link" to="/more/bhoomi">
                BHOOMI
              </Link>{" "}
              — satellite and street layers help line up roads, bunds, and channels with what you see on
              the ground.
            </p>
          </section>

          <section className="indra-card indra-card--wide">
            <h2>Connect your data</h2>
            <p>
              Wire this hub to live flow meters, soil moisture probes, tank levels, or government canal
              schedules from your backend to show farm-specific charts, alerts, and irrigation
              suggestions.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
