import React from "react";
import "../node_modules/bootstrap/dist/css/bootstrap.min.css";
import "./App.css";
import Navbar from "./components/Navbar";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./components/Authentication/login_component";
import Adminlogin from "./components/Authentication/adminlogin";
import SignUp from "./components/Authentication/signup_component";
import Expertregistration from "./components/Authentication/Expertregistration";
import Expertlogin from "./components/Authentication/Expertlogin";
import Traderlogin from "./components/Authentication/Traderlogin";
import Forgotpin from "./components/Authentication/Forgotpin";
import Aftersignup from "./components/Authentication/aftersignup";
import Myaccount from "./components/AuthenticateFarmer/Farmer_account";
import Croprek from "./components/AuthenticateFarmer/Crop_recommendation"
import Notification from "./components/AuthenticateFarmer/Notification/Notification"
import Diseasepre from "./components/AuthenticateFarmer/Disease_detection"
import Weatherdetails from "./components/AuthenticateFarmer/Weather_analyzer"
import Schemes from "./components/AuthenticateFarmer/Farmer_schemes/schemes"
import SchemesMain from "./components/AuthenticateFarmer/Farmer_schemes/SchemesMain"
import Applied from "./components/AuthenticateFarmer/Farmer_schemes/Applied"
import Approved from "./components/AuthenticateFarmer/Farmer_schemes/Approved"
import Yieldfinder from "./components/AuthenticateFarmer/Yield_finder/yieldfinder"
import Findfarmer from "./components/Admin/findfarmer"
import AdminSchemes from "./components/Admin/AdminSchemes"
import AnalysisMap from "./components/Admin/AnalysisMap/AnalysisMap"
import Dashboard from "./components/Admin/Dashboard/Dashboard"
import AdminSchemesMain from "./components/Admin/AdminSchemesMain"
import AdminAppliedSchemes from "./components/Admin/AdminAppliedSchemes"
import AddSchemes from "./components/Admin/AddSchemes";
import { AppContext , socket } from "./components/AuthenticateFarmer/Farmer_account/appContext";
import ExpertTalk from "./components/AuthenticateFarmer/Expert_Talk/ExpertTalk";
import Farmer_homepage from "./components/AuthenticateFarmer/Farmer_Homepage/Farmer_homepage";
import Yield_analysis from "./components/Admin/Yieldanalysis/Yield_analysis";
import Irrigationanalysis from "./components/Admin/Irrigationanalysis/Irrigationanalysis";
import Soilanalysis from "./components/Admin/Soilanalysis/Soilanalysis";
import Trader_Accountpage from "./components/Authentication/Trader_Accountpage";
import Genratebill from "./components/Authentication/Genratebill";
import Apmc from "./components/Admin/APMC/Apmc";
import IshaAssistant from "./components/IshaAssistant/IshaAssistant";
import FarmerHubLayout from "./components/FarmerHub/FarmerHubLayout";
import MoreToolPage from "./components/MoreTools/MoreToolPage";
import ExpertLayout from "./components/ExpertPortal/ExpertLayout";
import ExpertDashboardHome from "./components/ExpertPortal/ExpertDashboardHome";
import ExpertInbox from "./components/ExpertPortal/ExpertInbox";


function App() {
  return (
    <AppContext.Provider value={{ socket}}>
    <Router>
      <div className="App">
        <Navbar />
        <div>
          <div>
            <Routes>
              <Route path="/" element={<Login />} />
              <Route path="/sign-in" element={<Login />} />
              <Route path="/adminlogin" element={<Adminlogin />} />
              <Route path="/sign-up" element={<SignUp />} />
              <Route path="/aftersignup" element={<Aftersignup />} />
              <Route path="/Forgotpin" element={<Forgotpin/>}/>
              <Route path="/findfarmer" element={<Findfarmer/>}/>
              <Route path="/AddSchemes" element={<AddSchemes/>}/>
              <Route path="/AdminSchemes" element={<AdminSchemes/>}/>
              <Route path="/AnalysisMap" element={<AnalysisMap/>}/>
              <Route path="/Dashboard" element={<Dashboard/>}/>
              <Route path="/AdminSchemesMain" element={<AdminSchemesMain/>}/>
              <Route path="/AdminAppliedSchemes" element={<AdminAppliedSchemes/>}/>
              <Route path="/Expertlogin" element={<Expertlogin/>}/>
              <Route path="/Expertregistration" element={<Expertregistration/>}/>
              <Route element={<ExpertLayout />}>
                <Route path="/ExpertDashboard" element={<ExpertDashboardHome />} />
                <Route path="/ExpertDashboard/messages" element={<ExpertInbox />} />
              </Route>
              <Route path="/Traderlogin" element={<Traderlogin/>}/>
              <Route path="/more/:slug" element={<MoreToolPage/>}/>
              <Route path="/Yield_analysis" element={<Yield_analysis/>}/>
              <Route path="/Irrigationanalysis" element={<Irrigationanalysis/>}/>
              <Route path="/Soilanalysis" element={<Soilanalysis/>}/>
              <Route path="/Trader_Accountpage" element={<Trader_Accountpage/>}/>
              <Route path="/Genratebill" element={<Genratebill/>}/>
              <Route path="/Apmc" element={<Apmc/>}/>

              <Route element={<FarmerHubLayout />}>
                <Route path="/Farmer_homepage" element={<Farmer_homepage/>} />
                <Route path="/Myaccount" element={<Myaccount />} />
                <Route path="/Croprek" element={<Croprek />} />
                <Route path="/Diseasepre" element={<Diseasepre />} />
                <Route path="/Weatherdetails" element={<Weatherdetails />} />
                <Route path="/schemes" element={<Schemes />} />
                <Route path="/SchemesMain" element={<SchemesMain />} />
                <Route path="/Approved" element={<Approved />} />
                <Route path="/Applied" element={<Applied />} />
                <Route path="/yieldfinder" element={<Yieldfinder />} />
                <Route path="/Notification" element={<Notification/>}/>
                <Route path="/ExpertTalk" element={<ExpertTalk/>}/>
              </Route>
            </Routes>
          </div>
        </div>
        <IshaAssistant />
      </div>
    </Router>
  </AppContext.Provider>
  );
}

export default App;
