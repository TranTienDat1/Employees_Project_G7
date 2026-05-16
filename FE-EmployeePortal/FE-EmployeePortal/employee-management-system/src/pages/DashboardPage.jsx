import { useMemo, useState } from "react";
import { BarChart, LineChart, PieChart } from "../components/Charts";
import { attendanceTotals, groupCount, payrollTrend, toChartRows } from "../utils/dashboardMetrics";
import { formatCurrency, monthLabel } from "../utils/payrollSelectors";
import "./DashboardPage.css";

function DashboardPage({
  isLoading,
  currentUser,
  employees = [],
  departments = [],
  salaries = [],
  attendance = [],
  alerts = [],
  auditLogs = [],
  selectedMonth,
  employeeMap = new Map(),
  onRefresh,
  onExportExcel,
  onExportPdf,
}) {
  const [activeTab, setActiveTab] = useState("analytics");
  const isEmployee = currentUser?.RoleName === "Employee";

  const mySalaries = useMemo(() => {
    return isEmployee
      ? salaries.filter((s) => String(s.EmployeeID) === String(currentUser.EmployeeID))
      : salaries;
  }, [salaries, isEmployee, currentUser]);

  const myAttendance = useMemo(() => {
    return isEmployee
      ? attendance.filter((a) => String(a.EmployeeID) === String(currentUser.EmployeeID))
      : attendance;
  }, [attendance, isEmployee, currentUser]);

  const payrollByMonth = useMemo(() => {
    const targetMonth = selectedMonth.slice(0, 7);
    return mySalaries
      .filter((item) => item.SalaryMonth?.slice(0, 7) === targetMonth)
      .map((item) => ({
        ...item,
        FullName: employeeMap.get(String(item.EmployeeID))?.FullName ?? "N/A",
      }));
  }, [mySalaries, selectedMonth, employeeMap]);

  const summary = useMemo(() => {
    const targetMonth = selectedMonth.slice(0, 7);
    const totalSalary = payrollByMonth.reduce((sum, row) => sum + Number(row.NetSalary || 0), 0);
    const averageSalary = payrollByMonth.length ? totalSalary / payrollByMonth.length : 0;
    const attendanceTotal = attendanceTotals(myAttendance.filter((item) => item.AttendanceMonth?.slice(0, 7) === targetMonth));
    const departmentMap = new Map(departments.map((item) => [String(item.DepartmentID), item.DepartmentName]));
    const byDepartment = groupCount(employees, (item) => departmentMap.get(String(item.DepartmentID)));

    return {
      employeeCount: employees.length,
      totalSalary,
      averageSalary,
      totalLeaveAbsent: attendanceTotal.LeaveDays + attendanceTotal.AbsentDays,
      byDepartment,
      attendanceTotal,
    };
  }, [employees, departments, payrollByMonth, myAttendance, selectedMonth]);

  const attendanceChart = [
    { label: "Working", value: summary.attendanceTotal.WorkDays },
    { label: "On Leave", value: summary.attendanceTotal.LeaveDays },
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
    <div className="dashboard-page animate-fade-in">
      <header className="page-header">
        <div className="header-info">
          <h1>Tổng quan hệ thống</h1>
          <p className="muted-text">Dữ liệu chi tiết cho {monthLabel(selectedMonth)}</p>
        </div>
      </header>

      <div className="corporate-tabs">
        <button 
          className={`tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          Thống kê & Phân tích
        </button>
        <button 
          className={`tab-btn ${activeTab === 'details' ? 'active' : ''}`}
          onClick={() => setActiveTab('details')}
        >
          Bảng lương chi tiết
        </button>
      </div>

      <div className="metrics-grid">
        <Metric 
          label={isEmployee ? "Trạng thái" : "Tổng nhân viên"} 
          value={isEmployee ? "Đang làm việc" : summary.employeeCount} 
          icon="👥"
          color="blue"
        />
        <Metric 
          label={isEmployee ? "Thực nhận (Tháng)" : "Tổng quỹ lương"} 
          value={formatCurrency(isEmployee ? (payrollByMonth[0]?.NetSalary ?? 0) : summary.totalSalary)} 
          icon="💰"
          color="green"
        />
        <Metric 
          label="Tổng ngày vắng/phép" 
          value={summary.totalLeaveAbsent} 
          icon="📅"
          color="orange"
        />
        <Metric 
          label="Cảnh báo hệ thống" 
          value={alerts.length} 
          icon="⚠️"
          color="red"
        />
      </div>

      {activeTab === 'analytics' ? (
        <div className="dashboard-content">
          <div className="chart-grid">
            <div className="chart-card">
              <h3>Biến động quỹ lương (6 tháng)</h3>
              <LineChart data={payrollTrend(mySalaries)} />
            </div>
            <div className="chart-card">
              <h3>Tỷ lệ chuyên cần</h3>
              <PieChart data={attendanceChart} />
            </div>
          </div>
          
          {!isEmployee && (
            <div className="chart-card full-width">
              <h3>Nhân sự theo phòng ban</h3>
              <div style={{ height: "300px" }}>
                <BarChart data={toChartRows(summary.byDepartment)} />
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="dashboard-content">
          <div className="data-section">
            <div className="section-header">
              <h3>Chi tiết lương tháng {monthLabel(selectedMonth)}</h3>
              <div className="export-actions">
                <button className="btn-secondary sm" onClick={onExportExcel}>Excel</button>
                <button className="btn-secondary sm" onClick={onExportPdf}>PDF</button>
              </div>
            </div>
            <div className="table-responsive">
              <table className="clean-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Họ và Tên</th>
                    <th>Lương cơ bản</th>
                    <th>Thực nhận</th>
                    <th>Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {payrollByMonth.map(row => (
                    <tr key={row.SalaryID}>
                      <td>{row.EmployeeID}</td>
                      <td>{row.FullName}</td>
                      <td>{formatCurrency(row.BaseSalary)}</td>
                      <td className="strong">{formatCurrency(row.NetSalary)}</td>
                      <td><span className="status-badge success">Đã chốt</span></td>
                    </tr>
                  ))}
                  {payrollByMonth.length === 0 && (
                    <tr><td colSpan="5" className="empty-msg">Chưa có dữ liệu lương tháng này.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}




function Metric({ label, value, icon, color }) {
  return (
    <div className={`metric-card card-${color}`}>
      <div className="metric-header">
        <div className="metric-icon-box">{icon}</div>
      </div>
      <div className="metric-content">
        <p className="metric-label">{label}</p>
        <h2 className="metric-value">{value}</h2>
      </div>
    </div>
  );
}

function ActivityItem({ icon, text, time }) {
  return (
    <div className="activity-item">
      <span className="activity-icon">{icon}</span>
      <div className="activity-details">
        <p className="activity-text" style={{ fontSize: "0.82rem", fontWeight: "600", marginBottom: "2px" }}>{text}</p>
        <span className="activity-time" style={{ fontSize: "0.72rem" }}>{time}</span>
      </div>
    </div>
  );
}



export default DashboardPage;
