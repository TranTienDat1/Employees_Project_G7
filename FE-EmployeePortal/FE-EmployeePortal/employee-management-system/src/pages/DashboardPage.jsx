import { useMemo } from "react";
import { BarChart, LineChart, PieChart } from "../components/Charts";
import { attendanceTotals, groupCount, payrollTrend, toChartRows } from "../utils/dashboardMetrics";
import { formatCurrency, monthLabel } from "../utils/payrollSelectors";
import "./DashboardPage.css";

function DashboardPage({
  isLoading,
  employees = [],
  departments = [],
  salaries = [],
  attendance = [],
  alerts = [],
  selectedMonth,
  employeeMap = new Map(),
  onRefresh,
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
    const totalSalary = payrollByMonth.reduce((sum, row) => sum + Number(row.NetSalary || 0), 0);
    const averageSalary = payrollByMonth.length ? totalSalary / payrollByMonth.length : 0;
    const attendanceTotal = attendanceTotals(attendance.filter((item) => item.AttendanceMonth === selectedMonth));
    const departmentMap = new Map(departments.map((item) => [item.DepartmentID, item.DepartmentName]));
    const byDepartment = groupCount(employees, (item) => departmentMap.get(item.DepartmentID));

    return {
      employeeCount: employees.length,
      totalSalary,
      averageSalary,
      totalLeaveAbsent: attendanceTotal.LeaveDays + attendanceTotal.AbsentDays,
      byDepartment,
      attendanceTotal,
    };
  }, [employees, departments, payrollByMonth, attendance, selectedMonth]);

  const attendanceChart = [
    { label: "Work", value: summary.attendanceTotal.WorkDays },
    { label: "Leave", value: summary.attendanceTotal.LeaveDays },
    { label: "Absent", value: summary.attendanceTotal.AbsentDays },
  ];

  if (isLoading) {
    return (
      <div className="dashboard-page" style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", minHeight: "60vh" }}>
        <div style={{ border: "4px solid rgba(0,0,0,0.1)", width: "40px", height: "40px", borderRadius: "50%", borderLeftColor: "#7c6547", animation: "spin 1s linear infinite" }}></div>
        <p style={{ marginTop: "1rem", color: "#7c6547", fontWeight: "bold" }}>Loading data...</p>
        <style>{`
          @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="page-header dashboard-heading">
        <div>
          <h1>Dashboard Overview</h1>
          <p className="month-label">Month: {monthLabel(selectedMonth)}</p>
        </div>
        <button className="btn-submit" type="button" onClick={onRefresh}>
          Refresh Data
        </button>
      </div>

      <div className="metrics-grid">
        <Metric label="Total Employees" value={summary.employeeCount} />
        <Metric label="Total Payroll Cost" value={formatCurrency(summary.totalSalary)} />
        <Metric label="Average Salary" value={formatCurrency(summary.averageSalary)} />
        <Metric label="Leave/Absent Days" value={summary.totalLeaveAbsent} />
        <Metric label="Active Alerts" value={alerts.length} />
      </div>

      <div className="dashboard-content chart-grid">
        <section className="dashboard-section wide-section">
          <h2 className="section-title">Payroll Over Time</h2>
          <LineChart data={payrollTrend(salaries)} />
        </section>

        <section className="dashboard-section">
          <h2 className="section-title">Employees by Department</h2>
          <BarChart data={toChartRows(summary.byDepartment)} />
        </section>

        <section className="dashboard-section">
          <h2 className="section-title">Attendance Summary</h2>
          <PieChart data={attendanceChart} />
        </section>

        <section className="dashboard-section">
          <h2 className="section-title">Export Overview</h2>
          <div className="export-buttons">
            <button className="export-btn excel-btn" onClick={onExportExcel}>
              Export Excel
            </button>
            <button className="export-btn pdf-btn" onClick={onExportPdf}>
              Export PDF
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div className="metric-card">
      <div className="metric-content">
        <p className="metric-label">{label}</p>
        <h2 className="metric-value">{value}</h2>
      </div>
    </div>
  );
}

export default DashboardPage;
