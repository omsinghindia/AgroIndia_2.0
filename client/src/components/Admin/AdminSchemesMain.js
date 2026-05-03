import React from "react";
import Tab from "react-bootstrap/Tab";
import Tabs from "react-bootstrap/Tabs";
import "./schemes.css";
import "./AdminSchemesWorkspace.css";
import AddSchemes from "./AddSchemes";
import AdminAppliedSchemes from "./AdminAppliedSchemes";
import AdminExpiredSchemes from "./AdminExpiredSchemes";
import AdmindeletedSchemes from "./AdmindeletedSchemes";
import AdminSchemes from "./AdminSchemes";

function AdminSchemesMain() {
  return (
    <div className="Main_admin_Schemes admin-schemes-workspace">
      <div className="Mainin_admin_Schemes">
        <div className="test">
          <Tabs
            defaultActiveKey="profile"
            id="admin-schemes-main-tabs"
            className="mb-3 asw-main-tabs"
            unmountOnExit
          >
            <Tab eventKey="profile" title="Active Schemes" className="asw-tab-pane">
              <section className="asw-panel" aria-label="Active schemes">
                <AdminSchemes />
              </section>
            </Tab>
            <Tab eventKey="home" title="Pending Applications" className="asw-tab-pane">
              <section className="asw-panel" aria-label="Pending applications">
                <div className="asw-panel-head">
                  <div>
                    <h2>Pending applications</h2>
                    <p>Review farmer applications, approve or reject, and notify beneficiaries.</p>
                  </div>
                </div>
                <AdminAppliedSchemes />
              </section>
            </Tab>
            <Tab eventKey="info" title="Add New Scheme" className="asw-tab-pane">
              <section className="asw-panel" aria-label="Add scheme">
                <div className="asw-panel-head">
                  <div>
                    <h2>Add new scheme</h2>
                    <p>Create a scheme, set eligibility, and publish dates. Farmers matching category and type can apply.</p>
                  </div>
                </div>
                <AddSchemes />
              </section>
            </Tab>
            <Tab eventKey="expired" title="Expired Schemes" className="asw-tab-pane">
              <section className="asw-panel" aria-label="Expired schemes">
                <div className="asw-panel-head">
                  <div>
                    <h2>Expired schemes</h2>
                    <p>Schemes past their end date — reference and export only.</p>
                  </div>
                </div>
                <AdminExpiredSchemes />
              </section>
            </Tab>
            <Tab eventKey="deleted" title="Deleted Schemes" className="asw-tab-pane">
              <section className="asw-panel" aria-label="Deleted schemes">
                <div className="asw-panel-head">
                  <div>
                    <h2>Deleted schemes</h2>
                    <p>Soft-deleted schemes retained for audit.</p>
                  </div>
                </div>
                <AdmindeletedSchemes />
              </section>
            </Tab>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

export default AdminSchemesMain;
