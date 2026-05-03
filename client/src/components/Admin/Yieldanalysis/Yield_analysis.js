import { API_BASE } from "../../../config/apiBase";
import React, { useState, useEffect } from "react";
import ReactApexChart from "react-apexcharts";
import { Col, Container, Row, Table } from "react-bootstrap";
import UTTAR_PRADESH_DISTRICTS from "../../../constants/uttarPradeshDistricts";
import AdminToolPage from "../AdminToolPage";
import "./Yield_analysis.css";

/** Alias for older references — list is Uttar Pradesh only */
const GUJARAT_DISTRICTS = UTTAR_PRADESH_DISTRICTS;

function Yield_analysis() {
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

  const [Cropname, setCropname] =useState("RICE")
  const [Districtname, setDistrictname] = useState("Lucknow");
  const [Maindata, setMaindata] =useState([])
  const [highest_area, sethighest_area] =useState([])
  const [highest_prod, sethighest_prod] =useState([])
  const [highest_yield, sethighest_yield] =useState([])

  useEffect(() => {
    const Area = [];
    const Prod = [];
    const YieldArr = [];
    const Year = [];
    const emptySeries = [
      { name: "Area", data: [], type: "line" },
      { name: "Production", data: [], type: "line" },
      { name: "Yield", data: [], type: "line" },
    ];
    const getstate = async () => {
      try {
        const response = await fetch(
          `${API_BASE}/area/apy/${encodeURIComponent(Districtname)}/${encodeURIComponent(Cropname)}`,
          { method: "GET" }
        );
        const data = await response.json();
        if (data.error || !Array.isArray(data.data)) {
          setMaindata([]);
          sethighest_area([]);
          sethighest_prod([]);
          sethighest_yield([]);
          setSeries2(emptySeries);
          setObject2((prev) => ({
            ...prev,
            xaxis: { categories: [] },
          }));
          return;
        }
        sethighest_area(Array.isArray(data.highest_area) ? data.highest_area : []);
        sethighest_prod(Array.isArray(data.highest_prod) ? data.highest_prod : []);
        sethighest_yield(Array.isArray(data.highest_yield) ? data.highest_yield : []);
        setMaindata(data.data);
        data.data.forEach((newdata) => {
          Area.push(newdata.Area);
          Prod.push(newdata.Prod);
          YieldArr.push(newdata.Yield);
          Year.push(newdata.Year);
        });
        setSeries2([
          { name: "Area", data: Area, type: "line" },
          { name: "Production", data: Prod, type: "line" },
          { name: "Yield", data: YieldArr, type: "line" },
        ]);
        setObject2({
          fill: {
            colors: ["#2E93fA", "#66DA26", "#546E7A", "#E91E63", "#FF9800"],
            type: "gradient",
          },
          chart: {
            type: "bar",
            height: 430,
            width: 700,
          },
          title: {
            text: "Title",
          },
          plotOptions: {
            bar: {
              horizontal: false,
              dataLabels: {
                position: "top",
              },
            },
          },
          dataLabels: {
            enabled: false,
            offsetX: -6,
            style: {
              fontSize: "12px",
              colors: ["#fff"],
            },
          },
          stroke: {
            show: true,
            width: 2,
            colors: ["#00BFFF"],
          },
          tooltip: {
            shared: true,
            intersect: false,
          },
          xaxis: {
            categories: Year,
          },
        });
      } catch {
        setMaindata([]);
        sethighest_area([]);
        sethighest_prod([]);
        sethighest_yield([]);
        setSeries2(emptySeries);
        setObject2((prev) => ({
          ...prev,
          xaxis: { categories: [] },
        }));
      }
    };
    getstate();
  }, [Cropname, Districtname]);

//   function handlechange(e) {
   
//   }

  return (
    <AdminToolPage
      kicker="Analytics"
      title="Yield analysis"
      description="District and crop wise area, production, and yield from APY records. Pick an Uttar Pradesh district and crop to refresh tables and charts."
    >
      <div className="admin-tool-toolbar">
        <div>
          <label htmlFor="yield-district">District</label>
          <select
            id="yield-district"
            className="admin-tool-select"
            value={Districtname}
            onChange={(e) => setDistrictname(e.target.value)}
          >
            {GUJARAT_DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="yield-crop">Crop</label>
          <select
            id="yield-crop"
            className="admin-tool-select"
            value={Cropname}
            onChange={(e) => setCropname(e.target.value)}
          >
        <option value={"RICE"}>RICE</option>
        <option value={"WHEAT"}>WHEAT</option>
        <option value={"BAJRA"}>BAJRA</option>
        <option value={"MUNG"}>MUNG</option>
        <option value={"SUGARCANE"}>SUGARCANE</option>
        <option value={"POTATO"}>POTATO</option>
        <option value={"TOBACCO"}>TOBACCO</option>
        <option value={"CASTOR"}>CASTOR</option>
        <option value={"SOYABEAN"}>SOYABEAN</option>
        <option value={"COTTON"}>COTTON</option>
        <option value={"BANANA"}>BANANA</option>
          </select>
        </div>
      </div>
      <p className="admin-tool-section-title" style={{ marginTop: 0 }}>
        {Cropname} — {Districtname}
      </p>


<div className="Yeild_First_Table">
<Table striped bordered hover style={{height : "420px" , borderRadius : "0.1rem"}} >
            <thead>
              <tr>
                <th>No</th>
                <th>Crop</th>
                <th>Year</th>
                <th>District</th>
                <th>Area</th>
                <th>Production</th>
                <th>Yield</th>
              </tr>
            </thead>
            <tbody>
              {Maindata.map((Application, idx) => {
                return (
                  <>
                    <tr>
                      <td>{idx + 1}</td>
                      <td>{Application.Crop}</td>
                      <td>{Application.Year}</td>
                      <td>{Application.District}</td>
                      <td>{Application.Area}</td>
                      <td>{Application.Prod}</td>
                      <td>{Application.Yield}</td>
                    </tr>
                  </>
                );
              })}
            </tbody>
          </Table>
          </div>
          <br />

          <Container fluid>
        <Row>
          <Col xs={15} style={{ margin: "auto" }}>
            <ReactApexChart
              className="Yeild_C1"
              options={options2}
              series={series2}
              type="line"
              height={400}
              width={700}
            />
          </Col>
        </Row>
      </Container>
      <br />
      <h3 className="admin-tool-section-title">
        Year-wise district with highest area — {Cropname}
      </h3>
<Table striped bordered hover className="TableAllYield" >
            <thead>
              <tr>
                <th>No</th>
                <th>Crop</th>
                <th>Year</th>
                <th>District</th>
                <th>Area</th>
              </tr>
            </thead>
            <tbody>
              {highest_area.map((Application, idx) => {
                return (
                  <>
                    <tr>
                      <td>{idx + 1}</td>
                      <td>{Application.Crop}</td>
                      <td>{Application.Year}</td>
                      <td>{Application.District}</td>
                      <td>{Application.Area}</td>
                    </tr>
                  </>
                );
              })}
            </tbody>
          </Table>
          <br />
          <h3 className="admin-tool-section-title">
            Year-wise district with highest production — {Cropname}
          </h3>
<Table striped bordered hover className="TableAllskims">
            <thead>
              <tr>
                <th>No</th>
                <th>Crop</th>
                <th>Year</th>
                <th>District</th>
                <th>Production</th>
              </tr>
            </thead>
            <tbody>
              {highest_prod.map((Application, idx) => {
                return (
                  <>
                    <tr>
                      <td>{idx + 1}</td>
                      <td>{Application.Crop}</td>
                      <td>{Application.Year}</td>
                      <td>{Application.District}</td>
                      <td>{Application.Prod}</td>
                    </tr>
                  </>
                );
              })}
            </tbody>
          </Table>
          <br />
          <h3 className="admin-tool-section-title">
            Year-wise district with highest yield — {Cropname}
          </h3>
<Table striped bordered hover className="TableAllskims">
            <thead>
              <tr>
                <th>No</th>
                <th>Crop</th>
                <th>Year</th>
                <th>District</th>
                <th>Yield</th>
              </tr>
            </thead>
            <tbody>
              {highest_yield.map((Application, idx) => {
                return (
                  <>
                    <tr>
                      <td>{idx + 1}</td>
                      <td>{Application.Crop}</td>
                      <td>{Application.Year}</td>
                      <td>{Application.District}</td>
                      <td>{Application.Yield}</td>
                    </tr>
                  </>
                );
              })}
            </tbody>
          </Table>
    </AdminToolPage>
  );
}

export default Yield_analysis;
