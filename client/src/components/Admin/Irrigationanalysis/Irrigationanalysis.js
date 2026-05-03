import { API_BASE } from "../../../config/apiBase";
import React, { useState, useEffect } from "react";
import ReactApexChart from "react-apexcharts";
import { Col, Container, Row } from "react-bootstrap";
import Chart from "react-apexcharts";
import UTTAR_PRADESH_DISTRICTS from "../../../constants/uttarPradeshDistricts";
import AdminToolPage from "../AdminToolPage";

function Irrigationanalysis() {

    const [Districtname, setDistrictname] = useState("Lucknow");

    const [Object, setObject ] = useState({
      chart: {
        type : "pie" ,
        id: 'apexchart-example',
  }})
    const [Series , setSeries ] = useState([ 10 , 20 , 30 ])

    const [series2, setSeries2] = useState([
        {
          name: "Intake",
          data: [10, 20, 30],
        },
      ]);
      const [options2, setObject2] = useState({
        Chart: {
          id: "bar",
        },
        stroke: {
          width: [1, 1, 1],
        },
    
        markers: {
          size: 0,
        },
        xaxis: {
          categories: ["lol", "lol2"],
        },
      });
    const [series3, setSeries3] = useState([
        {
          name: "Intake",
          data: [10, 20, 30],
        },
      ]);
      const [options3, setObject3] = useState({
        Chart: {
          id: "bar",
        },
        stroke: {
          width: [1, 1, 1],
        },
    
        markers: {
          size: 0,
        },
        xaxis: {
          categories: ["lol", "lol2"],
        },
      });

    useEffect(() => {
        const geoArea = [];
        const prodNc = [];
        const otherWells = [];
        const tankArea = [];
        const yearCats = [];
        const emptyLandUse = [
          { name: "Total_Geographical_Area", data: [], type: "bar" },
          { name: "Total_Forest", data: [], type: "bar" },
          { name: "Gross_Cropped_Area", data: [], type: "bar" },
          { name: "Total_Non_Cultivated_Area", data: [], type: "bar" },
        ];
        const getstate = async () => {
          try {
            const response = await fetch(
              `${API_BASE}/area/cultivatedarea/${encodeURIComponent(Districtname)}`,
              { method: "GET" }
            );
            const data = await response.json();
            const rows = Array.isArray(data) ? data : [];
            if (!rows.length) {
              setSeries3(emptyLandUse);
              setObject3((prev) => ({ ...prev, xaxis: { categories: [] } }));
              return;
            }
            rows.forEach((newdata) => {
              geoArea.push(newdata.Total_Geographical_Area);
              otherWells.push(newdata.Total_Forest);
              tankArea.push(newdata.Gross_Cropped_Area);
              prodNc.push(newdata.Total_Non_Cultivated_Area);
              yearCats.push(newdata.Year);
            });
            setSeries3([
              { name: "Total_Geographical_Area", data: geoArea, type: "bar" },
              { name: "Total_Forest", data: otherWells, type: "bar" },
              { name: "Gross_Cropped_Area", data: tankArea, type: "bar" },
              { name: "Total_Non_Cultivated_Area", data: prodNc, type: "bar" },
            ]);
            setObject3({
              chart: { type: "bar", height: 430, width: 900 },
              title: { text: "Title" },
              plotOptions: {
                bar: { dataLabels: { position: "top" } },
              },
              dataLabels: {
                enabled: false,
                offsetX: 3,
                style: { fontSize: "12px", colors: ["#fff"] },
              },
              stroke: { show: true, width: 1, colors: ["#fff"] },
              tooltip: { shared: true },
              xaxis: { categories: yearCats },
            });
          } catch {
            setSeries3(emptyLandUse);
            setObject3((prev) => ({ ...prev, xaxis: { categories: [] } }));
          }
        };
        getstate();
      }, [Districtname]);
    useEffect(() => {
        const grossCrop = [];
        const otherSrc = [];
        const otherWells = [];
        const tank = [];
        const total = [];
        const tubewells = [];
        const yearCats = [];
        const emptyIrr = [
          { name: "Gross_Cropped_Area", data: [], type: "bar" },
          { name: "Total", data: [], type: "bar" },
          { name: "Tubewells", data: [], type: "bar" },
          { name: "Tank", data: [], type: "bar" },
          { name: "Other_Wells", data: [], type: "bar" },
          { name: "Other_Sources", data: [], type: "bar" },
        ];
        const getstate = async () => {
          try {
            const response = await fetch(
              `${API_BASE}/area/irigation/${encodeURIComponent(Districtname)}`,
              { method: "GET" }
            );
            const data = await response.json();
            const rows = Array.isArray(data) ? data : [];
            if (!rows.length) {
              setSeries2(emptyIrr);
              setObject2((prev) => ({ ...prev, xaxis: { categories: [] } }));
              return;
            }
            rows.forEach((newdata) => {
              grossCrop.push(newdata.Gross_Cropped_Area);
              otherSrc.push(newdata.Other_Sources);
              otherWells.push(newdata.Other_Wells);
              tank.push(newdata.Tank);
              total.push(newdata.Total);
              tubewells.push(newdata.Tubewells);
              yearCats.push(newdata.Year);
            });
            setSeries2([
              { name: "Gross_Cropped_Area", data: grossCrop, type: "bar" },
              { name: "Total", data: total, type: "bar" },
              { name: "Tubewells", data: tubewells, type: "bar" },
              { name: "Tank", data: tank, type: "bar" },
              { name: "Other_Wells", data: otherWells, type: "bar" },
              { name: "Other_Sources", data: otherSrc, type: "bar" },
            ]);
            setObject2({
              chart: { type: "bar", height: 430, width: 900 },
              title: { text: "Title" },
              plotOptions: {
                bar: { dataLabels: { position: "top" } },
              },
              dataLabels: {
                enabled: false,
                offsetX: 3,
                style: { fontSize: "12px", colors: ["#fff"] },
              },
              stroke: { show: true, width: 1, colors: ["#fff"] },
              tooltip: { shared: true },
              xaxis: { categories: yearCats },
            });
          } catch {
            setSeries2(emptyIrr);
            setObject2((prev) => ({ ...prev, xaxis: { categories: [] } }));
          }
        };
        getstate();
      }, [Districtname]);

      useEffect(() => {
        const TotaldatapieGraph = [];
        const Soil = [];
        const getstate = async () => {
          try {
            const response = await fetch(
              `${API_BASE}/area/district_soil/${encodeURIComponent(Districtname)}`,
              { method: "GET" }
            );
            const data = await response.json();
            if (!data || data.error || !data.Types_of_soil || !data.Types_of_soil.length) {
              setSeries([]);
              setObject({
                chart: { id: "apexchart-example" },
                labels: [],
              });
              return;
            }
            data.Types_of_soil.forEach((newdata) => {
              TotaldatapieGraph.push(newdata.Area);
              Soil.push(newdata.Soil);
            });
            setObject({
              chart: { id: "apexchart-example" },
              xaxis: { categories: [0, 20, 30, 40, 50] },
              labels: Soil,
            });
            setSeries(TotaldatapieGraph);
          } catch {
            setSeries([]);
            setObject({
              chart: { id: "apexchart-example" },
              labels: [],
            });
          }
        };
        getstate();
      }, [Districtname]);


  return (
    <AdminToolPage
      kicker="Analytics"
      title="Irrigation analysis"
      description="Cultivated area composition, irrigation sources by year, and soil-type share for the selected Uttar Pradesh district."
    >
      <div className="admin-tool-toolbar">
        <div>
          <label htmlFor="irr-district">District</label>
          <select
            id="irr-district"
            className="admin-tool-select"
            value={Districtname}
            onChange={(e) => setDistrictname(e.target.value)}
          >
            {UTTAR_PRADESH_DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="admin-tool-charts-row">
        <div className="admin-tool-chart-box">
          <h3 className="admin-tool-section-title" style={{ marginTop: 0 }}>
            Irrigation sources (year-wise)
          </h3>
          <ReactApexChart
            className="Yeild_C1"
            options={options2}
            series={series2}
            type="bar"
            height={400}
            width={700}
          />
        </div>
        <div className="admin-tool-chart-box">
          <h3 className="admin-tool-section-title" style={{ marginTop: 0 }}>
            Land use (year-wise)
          </h3>
          <ReactApexChart
            className="Yeild_C2"
            options={options3}
            series={series3}
            type="bar"
            height={400}
            width={700}
          />
        </div>
        <div className="admin-tool-chart-box">
          <h3 className="admin-tool-section-title" style={{ marginTop: 0 }}>
            Soil types (area share)
          </h3>
          <Chart options={Object} series={Series} type="pie" width={480} height={400} />
        </div>
      </div>
    </AdminToolPage>
  );
}

export default Irrigationanalysis