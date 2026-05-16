import { useState } from "react";
import { BarChart, LineChart, PieChart } from "../components/Charts";
import { attendanceTotals, groupCount, payrollByDepartment, payrollTrend, toChartRows } from "../utils/dashboardMetrics";
import { formatCurrency, monthLabel } from "../utils/payrollSelectors";
import "./page-common.css";

function ReportsPage({ employees, departments, salaries, attendance, onExportExcel, onExportPdf, selectedMonth }) {
  const [activeTab, setActiveTab] = useState("payroll");
  const filteredSalaries = salaries.filter((s) => s.SalaryMonth === selectedMonth);
  const filteredAttendance = attendance.filter((a) => a.AttendanceMonth === selectedMonth);

  const departmentMap = new Map(departments.map((item) => [String(item.DepartmentID), item.DepartmentName]));
  const employeesByDepartment = toChartRows(groupCount(employees, (item) => item.DepartmentName || departmentMap.get(String(item.DepartmentID)) || "Other"));
  const employeesByStatus = toChartRows(groupCount(employees, (item) => item.Status));
  const payrollTotal = filteredSalaries.reduce((sum, item) => sum + Number(item.NetSalary || 0), 0);
  const attendanceTotal = attendanceTotals(filteredAttendance);
  const dividendRows = employees.map((item) => ({
    label: item.FullName,
    value: Number(item.DividendAmount || 0),
  }));

  return (
    <div className="generic-page" style={{ animation: 'fadeIn 0.5s ease-out' }}>
      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .premium-card { background: rgba(255, 255, 255, 0.7); backdrop-filter: blur(10px); border: 1px solid rgba(255, 255, 255, 0.3); border-radius: 20px; box-shadow: 0 8px 32px rgba(0,0,0,0.05); transition: all 0.3s ease; }
        .premium-card:hover { transform: translateY(-5px); box-shadow: 0 12px 40px rgba(0,0,0,0.1); }
        .pill-tab-container { background: #efeae2; padding: 5px; border-radius: 15px; display: inline-flex; gap: 5px; margin-bottom: 2rem; }
        .pill-btn { padding: 10px 25px; border: none; border-radius: 12px; cursor: pointer; font-weight: 600; transition: all 0.3s; background: transparent; color: #7c6547; }
        .pill-btn.active { background: #fff; color: #7c6547; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
      `}</style>

      <div className="page-header page-header-actions">
        <div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: '800', background: 'linear-gradient(45deg, #7c6547, #a68b6a)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Reports & Analytics</h1>
          <p className="muted-text">Detailed report for {monthLabel(selectedMonth)}</p>
        </div>
        <div className="action-buttons">
          <button className="btn-refresh" style={{ borderRadius: '12px', background: '#fff', color: '#7c6547', border: '1px solid #e5d8c4' }} onClick={onExportExcel}>📊 Export Excel</button>
          <button className="btn-refresh" style={{ borderRadius: '12px' }} onClick={onExportPdf}>📄 Export PDF</button>
        </div>
      </div>

      <div className="metrics-summary-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        <Metric label="Total Employees" value={employees.length} icon="👤" color="#4a90e2" />
        <Metric label="Total Payroll" value={formatCurrency(payrollTotal)} icon="💳" color="#50c878" />
        <Metric label="Total Leave Days" value={attendanceTotal.LeaveDays + attendanceTotal.AbsentDays} icon="🕒" color="#ff7f50" />
        <Metric label="Total Dividends" value={formatCurrency(dividendRows.reduce((sum, item) => sum + item.value, 0))} icon="💹" color="#9b59b6" />
      </div>

      <div className="pill-tab-container">
        <button className={`pill-btn ${activeTab === 'payroll' ? 'active' : ''}`} onClick={() => setActiveTab('payroll')}>
          HR & Payroll
        </button>
        <button className={`pill-btn ${activeTab === 'attendance' ? 'active' : ''}`} onClick={() => setActiveTab('attendance')}>
          Attendance & Dividends
        </button>
      </div>

      <div className="reports-layout-grid">
        {activeTab === 'payroll' && (
          <>
            <section className="table-section">
              <h2 className="form-title">👤 HR Analysis</h2>
              <div className="chart-container">
                <p className="chart-label">Personnel Structure by Department</p>
                <BarChart data={employeesByDepartment} />
              </div>
              <div className="chart-container">
                <p className="chart-label">Work Status</p>
                <PieChart data={employeesByStatus} />
              </div>
            </section>

            <section className="table-section">
              <h2 className="form-title">💰 Payroll Structure</h2>
              <div className="chart-container">
                <p className="chart-label">Salary Allocation by Department ({monthLabel(selectedMonth)})</p>
                <PieChart data={toChartRows(payrollByDepartment(filteredSalaries, employees, departments))} />
              </div>
              <div className="chart-container">
                <p className="chart-label">Average Net Salary: <strong>{formatCurrency(filteredSalaries.length ? payrollTotal / filteredSalaries.length : 0)}</strong></p>
              </div>
            </section>

            <section className="table-section full-width">
              <h2 className="form-title">📉 Payroll Trend & Growth</h2>
              <div className="chart-container wide">
                <LineChart data={payrollTrend(salaries)} />
              </div>
            </section>
          </>
        )}

        {activeTab === 'attendance' && (
          <>
            <section className="table-section">
              <h2 className="form-title">📅 Attendance Analysis</h2>
              <div className="chart-container">
                <p className="chart-label">Top 8 Absent/Leave Employees (Month)</p>
                <BarChart
                  data={[...filteredAttendance]
                    .sort((a, b) => (Number(b.LeaveDays || 0) + Number(b.AbsentDays || 0)) - (Number(a.LeaveDays || 0) + Number(a.AbsentDays || 0)))
                    .slice(0, 8)
                    .map((item) => ({ label: employees.find(e => String(e.EmployeeID) === String(item.EmployeeID))?.FullName || `ID ${item.EmployeeID}`, value: Number(item.LeaveDays || 0) + Number(item.AbsentDays || 0) }))}
                />
              </div>
            </section>

            <section className="table-section">
              <h2 className="form-title">📈 Dividend Allocation</h2>
              <div className="chart-container">
                <p className="chart-label">Employee Dividend Details (Top 8)</p>
                <BarChart data={dividendRows.sort((a, b) => b.value - a.value).slice(0, 8)} />
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}

function Metric({ label, value, icon, color }) {
  return (
    <div className="premium-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
      <div style={{ width: '50px', height: '50px', borderRadius: '15px', background: `${color}15`, color: color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>
        {icon}
      </div>
      <div>
        <p style={{ color: '#888', fontSize: '0.9rem', marginBottom: '4px', fontWeight: '500' }}>{label}</p>
        <h2 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#444', margin: 0 }}>{value}</h2>
      </div>
    </div>
  );
}

export default ReportsPage;
