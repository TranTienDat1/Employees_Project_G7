import { useMemo } from "react";
import { formatCurrency, monthLabel } from "../utils/payrollSelectors";
import "./DashboardPage.css";

function DashboardPage({
  employees,
  departments,
  salaries,
  selectedMonth,
  employeeMap,
  onExportExcel,
  onExportPdf,
}) {
  const payrollByMonth = useMemo(() => {
    return salaries
      .filter((item) => item.SalaryMonth === selectedMonth)
      .map((item) => ({
        ...item,
        FullName: employeeMap.get(item.EmployeeID)?.FullName ?? "N/A",
      }));
  }, [salaries, selectedMonth, employeeMap]);

  const summary = useMemo(() => {
    const totalSalary = payrollByMonth.reduce(
      (sum, row) => sum + row.NetSalary,
      0,
    );
    const totalBonus = payrollByMonth.reduce((sum, row) => sum + row.Bonus, 0);
    const totalDeduction = payrollByMonth.reduce(
      (sum, row) => sum + row.Deductions,
      0,
    );

    const byDepartment = employees.reduce((acc, item) => {
      const deptName =
        departments.find((d) => d.DepartmentID === item.DepartmentID)
          ?.DepartmentName || "N/A";
      acc[deptName] = (acc[deptName] ?? 0) + 1;
      return acc;
    }, {});

    return {
      employeeCount: employees.length,
      totalSalary,
      totalBonus,
      totalDeduction,
      byDepartment,
    };
  }, [employees, departments, payrollByMonth]);

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <h1>System Dashboard</h1>
        <p className="month-label">Month: {monthLabel(selectedMonth)}</p>
      </div>

      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon">👥</div>
          <div className="metric-content">
            <p className="metric-label">Total Employees</p>
            <h2 className="metric-value">{summary.employeeCount}</h2>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">💰</div>
          <div className="metric-content">
            <p className="metric-label">Total Net Payroll</p>
            <h2 className="metric-value">
              {formatCurrency(summary.totalSalary)}
            </h2>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">🎁</div>
          <div className="metric-content">
            <p className="metric-label">Total Bonus</p>
            <h2 className="metric-value">
              {formatCurrency(summary.totalBonus)}
            </h2>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">📌</div>
          <div className="metric-content">
            <p className="metric-label">Total Deductions</p>
            <h2 className="metric-value">
              {formatCurrency(summary.totalDeduction)}
            </h2>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="dashboard-section">
          <h2 className="section-title">Employees by Department</h2>
          <div className="department-list">
            {Object.entries(summary.byDepartment).map(([name, count]) => (
              <div key={name} className="department-item">
                <span className="dept-name">{name}</span>
                <span className="dept-count">{count} employees</span>
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-section">
          <h2 className="section-title">Export Reports</h2>
          <div className="export-buttons">
            <button className="export-btn excel-btn" onClick={onExportExcel}>
              <span className="btn-icon">📊</span>
              Export Excel
            </button>
            <button className="export-btn pdf-btn" onClick={onExportPdf}>
              <span className="btn-icon">📄</span>
              Export PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
