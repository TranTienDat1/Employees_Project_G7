import DataTable from "../components/DataTable";
import { LineChart, PieChart } from "../components/Charts";
import { payrollByDepartment, payrollTrend, toChartRows } from "../utils/dashboardMetrics";
import { formatCurrency, monthLabel } from "../utils/payrollSelectors";
import "./page-common.css";

function SalaryPage({
  employees,
  salaries,
  selectedMonth,
  salaryForm,
  setSalaryForm,
  editingSalaryId,
  setEditingSalaryId,
  onSalarySubmit,
  onSalaryDelete,
  onAutoGeneratePayroll,
  canManage,
  departments,
}) {
  const enrichedEmployees = employees.map((emp) => ({
    ...emp,
    id: emp.EmployeeID,
  }));

  const months = Array.from(
    new Set([...salaries.map((s) => s.SalaryMonth), selectedMonth]),
  ).sort();

  const payrollByMonth = salaries
    .filter((item) => item.SalaryMonth === selectedMonth)
    .map((item) => {
      const emp = employees.find((e) => e.EmployeeID === item.EmployeeID);
      return {
        ...item,
        FullName: emp?.FullName ?? "N/A",
      };
    });

  const summary = payrollByMonth.reduce(
    (acc, item) => ({
      count: acc.count + 1,
      totalBase: acc.totalBase + Number(item.BaseSalary || 0),
      totalBonus: acc.totalBonus + Number(item.Bonus || 0),
      totalDeductions: acc.totalDeductions + Number(item.Deductions || 0),
      totalNet: acc.totalNet + Number(item.NetSalary || 0),
    }),
    { count: 0, totalBase: 0, totalBonus: 0, totalDeductions: 0, totalNet: 0 },
  );

  const columns = [
    { key: "SalaryID", label: "ID" },
    { key: "FullName", label: "Employee" },
    {
      key: "BaseSalary",
      label: "Base Salary",
      render: (row) => formatCurrency(row.BaseSalary),
    },
    {
      key: "Bonus",
      label: "Bonus",
      render: (row) => formatCurrency(row.Bonus),
    },
    {
      key: "Deductions",
      label: "Deductions",
      render: (row) => formatCurrency(row.Deductions),
    },
    {
      key: "NetSalary",
      label: "Net Salary",
      render: (row) => formatCurrency(row.NetSalary),
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="action-cell">
          <div className="action-buttons">
            <button
              type="button"
              onClick={() => {
                setEditingSalaryId(row.SalaryID);
                setSalaryForm({
                  EmployeeID: row.EmployeeID,
                  SalaryMonth: row.SalaryMonth,
                  BaseSalary: row.BaseSalary,
                  Bonus: row.Bonus,
                  Deductions: row.Deductions,
                });
              }}
              disabled={!canManage}
              className="btn-edit"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => onSalaryDelete(row.SalaryID)}
              disabled={!canManage}
              className="btn-delete"
            >
              Delete
            </button>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="generic-page">
      <div className="page-header">
        <h1>Salary Management</h1>
        <p style={{ margin: "0.5rem 0 0", color: "#7c6547" }}>
          Month: {monthLabel(selectedMonth)}
        </p>
      </div>

      <div className="page-content">
        <div className="form-section">
          <h2 className="form-title">
            {editingSalaryId ? "Update Salary" : "Add Salary Record"}
          </h2>
          <form className="form-grid" onSubmit={onSalarySubmit}>
            <select
              value={salaryForm.EmployeeID}
              onChange={(event) =>
                setSalaryForm((prev) => ({
                  ...prev,
                  EmployeeID: Number(event.target.value),
                }))
              }
              disabled={!canManage}
            >
              {enrichedEmployees.map((item) => (
                <option key={item.EmployeeID} value={item.EmployeeID}>
                  {item.FullName}
                </option>
              ))}
            </select>
            <select
              value={salaryForm.SalaryMonth}
              onChange={(event) =>
                setSalaryForm((prev) => ({
                  ...prev,
                  SalaryMonth: event.target.value,
                }))
              }
              disabled={!canManage}
            >
              {months.map((month) => (
                <option key={month} value={month}>
                  {monthLabel(month)}
                </option>
              ))}
            </select>
            <input
              type="number"
              placeholder="Base salary"
              value={salaryForm.BaseSalary}
              onChange={(event) =>
                setSalaryForm((prev) => ({
                  ...prev,
                  BaseSalary: event.target.value,
                }))
              }
              disabled={!canManage}
            />
            <input
              type="number"
              placeholder="Bonus"
              value={salaryForm.Bonus}
              onChange={(event) =>
                setSalaryForm((prev) => ({
                  ...prev,
                  Bonus: event.target.value,
                }))
              }
              disabled={!canManage}
            />
            <input
              type="number"
              placeholder="Deductions"
              value={salaryForm.Deductions}
              onChange={(event) =>
                setSalaryForm((prev) => ({
                  ...prev,
                  Deductions: event.target.value,
                }))
              }
              disabled={!canManage}
            />
            <button type="submit" className="btn-submit" disabled={!canManage}>
              {editingSalaryId ? "Update" : "Add"}
            </button>
          </form>
        </div>

        <div
          style={{ padding: "1rem", background: "#fff", borderRadius: "8px" }}
        >
          <button
            type="button"
            onClick={onAutoGeneratePayroll}
            disabled={!canManage}
            className="btn-submit"
            style={{ width: "100%" }}
          >
            🤖 Auto-generate monthly payroll
          </button>
        </div>

        <div className="summary-grid">
          <div className="summary-card">
            <span>Payroll records</span>
            <strong>{summary.count}</strong>
          </div>
          <div className="summary-card">
            <span>Total net salary</span>
            <strong>{formatCurrency(summary.totalNet)}</strong>
          </div>
          <div className="summary-card">
            <span>Average net salary</span>
            <strong>{formatCurrency(summary.count ? summary.totalNet / summary.count : 0)}</strong>
          </div>
        </div>

        <div className="split-grid">
          <section className="table-section">
            <h2 className="form-title">Salary Trend</h2>
            <LineChart data={payrollTrend(salaries)} />
          </section>
          <section className="table-section">
            <h2 className="form-title">Payroll Distribution by Department</h2>
            <PieChart data={toChartRows(payrollByDepartment(salaries, employees, departments ?? []))} />
          </section>
        </div>

        <div className="table-section">
          <h2 className="form-title">
            Payroll for {monthLabel(selectedMonth)}
          </h2>
          <DataTable columns={columns} rows={payrollByMonth} />
        </div>
      </div>
    </div>
  );
}

export default SalaryPage;
