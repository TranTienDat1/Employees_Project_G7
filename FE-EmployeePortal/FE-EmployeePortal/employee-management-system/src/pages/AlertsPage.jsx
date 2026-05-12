import { useMemo, useState } from "react";
import DataTable from "../components/DataTable";
import { PieChart } from "../components/Charts";
import "./page-common.css";

function AlertsPage({ alerts, employees }) {
  const [severity, setSeverity] = useState("All");
  const employeeMap = new Map(employees.map((item) => [item.EmployeeID, item]));
  const filtered = useMemo(
    () => alerts.filter((item) => (severity === "All" ? true : item.severity === severity)),
    [alerts, severity],
  );
  const severityRows = ["Info", "Warning", "Critical"].map((level) => ({
    label: level,
    value: alerts.filter((item) => item.severity === level).length,
  }));

  const columns = [
    { key: "type", label: "Type" },
    { key: "severity", label: "Severity" },
    { key: "EmployeeID", label: "Employee" },
    { key: "message", label: "Message" },
    {
      key: "detail",
      label: "Detail",
      render: (row) => (
        <button className="btn-edit" onClick={() => window.alert(employeeMap.get(row.EmployeeID)?.FullName ?? "Employee not found")}>
          View
        </button>
      ),
    },
  ];

  return (
    <div className="generic-page">
      <div className="page-header">
        <h1>Alerts</h1>
      </div>
      <div className="page-content">
        <section className="form-section">
          <div className="form-grid">
            <div>
              <label>Severity</label>
              <select value={severity} onChange={(event) => setSeverity(event.target.value)}>
                <option>All</option>
                <option>Info</option>
                <option>Warning</option>
                <option>Critical</option>
              </select>
            </div>
          </div>
        </section>
        <section className="table-section">
          <h2 className="form-title">Alerts by Severity</h2>
          <PieChart data={severityRows} />
        </section>
        <section className="table-section">
          <DataTable columns={columns} rows={filtered} />
        </section>
      </div>
    </div>
  );
}

export default AlertsPage;
