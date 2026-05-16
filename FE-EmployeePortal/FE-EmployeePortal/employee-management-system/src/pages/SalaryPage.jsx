import { useState } from "react";
import DataTable from "../components/DataTable";
import { LineChart, PieChart } from "../components/Charts";
import { payrollByDepartment, payrollTrend, toChartRows } from "../utils/dashboardMetrics";
import { formatCurrency, monthLabel } from "../utils/payrollSelectors";
import "./page-common.css";

function SalaryPage({
  currentUser,
  employees,
  salaries,
  selectedMonth,
  salaryForm,
  setSalaryForm,
  showSalaryForm,
  setShowSalaryForm,
  editingSalaryId,
  setEditingSalaryId,
  onSalarySubmit,
  onSalaryDelete,
  onAutoGeneratePayroll,
  canManage,
  departments,
}) {
  const isEmployee = currentUser?.RoleName === "Employee";
  const enrichedEmployees = (employees || []).map((emp) => ({
    ...emp,
    id: emp?.EmployeeID || Math.random(),
  }));

  const mySalaries = isEmployee
    ? salaries.filter((s) => String(s.EmployeeID) === String(currentUser.EmployeeID))
    : salaries;

  const months = Array.from(
    new Set([...mySalaries.map((s) => s.SalaryMonth), selectedMonth]),
  ).sort();

  const payrollByMonth = mySalaries
    .filter((item) => item.SalaryMonth?.slice(0, 7) === selectedMonth.slice(0, 7))
    .map((item) => {
      const emp = employees.find((e) => String(e.EmployeeID) === String(item.EmployeeID));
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
    { key: "EmployeeID", label: "ID" },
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
      key: "Dividend",
      label: "Dividend",
      render: (row) => {
        const emp = employees.find(e => String(e.EmployeeID) === String(row.EmployeeID));
        return formatCurrency(emp?.DividendAmount || 0);
      }
    },
    ...(isEmployee ? [] : [{
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="action-cell">
          <div className="action-buttons">
            <button
              type="button"
              className="btn-action-edit"
              title="Edit record"
              disabled={!canManage}
              onClick={() => {
                setEditingSalaryId(row.SalaryID);
                setSalaryForm({
                  EmployeeID: row.EmployeeID,
                  SalaryMonth: row.SalaryMonth,
                  BaseSalary: row.BaseSalary,
                  Bonus: row.Bonus,
                  Deductions: row.Deductions,
                });
                setShowSalaryForm(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              <span className="icon">✏️</span> Edit
            </button>
            <button
              type="button"
              className="btn-action-delete"
              title="Delete record"
              disabled={!canManage}
              onClick={() => {
                if (window.confirm(`⚠️ Are you sure you want to delete the salary record of employee ID ${row.EmployeeID} for ${monthLabel(row.SalaryMonth)}?`)) {
                  onSalaryDelete(row.SalaryID);
                }
              }}
            >
              <span className="icon">🗑️</span> Delete
            </button>
          </div>
        </div>
      ),
    }]),
  ];

  return (
    <div className="generic-page">
      <div className="page-header">
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <h1>{isEmployee ? "My Payslips" : "Salary Management System"}</h1>
          <p style={{ margin: "0.5rem 0 0", color: "#7c6547" }}>
            Current Month: <span style={{ fontWeight: 'bold' }}>{monthLabel(selectedMonth)}</span>
          </p>
        </div>
        {canManage && (
          <button
            key="btn-add-salary-V3"
            className="btn-submit"
            style={{ 
              padding: "1rem 2rem", 
              fontSize: "1.1rem", 
              fontWeight: "900",
              background: "#2563eb", // Bright Blue
              color: "#ffffff",
              borderRadius: "50px",
              border: "3px solid #60a5fa",
              boxShadow: "0 10px 20px rgba(37, 99, 235, 0.4)",
              cursor: "pointer",
              transition: "all 0.3s"
            }}
            onClick={() => {
              console.log("CRITICAL: Add Salary Triggered!");
              setEditingSalaryId(null);
              
              const defaultEmpId = (employees && employees.length > 0) ? employees[0].EmployeeID : "";
              
              setSalaryForm({
                EmployeeID: defaultEmpId,
                SalaryMonth: selectedMonth,
                BaseSalary: 10000000,
                Bonus: 0,
                Deductions: 0,
              });
              
              setShowSalaryForm(true);
            }}
          >
            🚀 CLICK TO ADD SALARY
          </button>
        )}
      </div>

      <div className="page-content">
        {!isEmployee && (
          <>
            {/* Simple Inline Form */}
            {showSalaryForm && (
              <div style={{ 
                padding: "20px", 
                backgroundColor: "#f9f9f9", 
                border: "2px solid #2563eb", 
                borderRadius: "12px",
                marginBottom: "20px"
              }}>
                <h3 style={{ marginBottom: "15px", color: "#2563eb" }}>
                  {editingSalaryId ? "Cập nhật lương" : "Thêm bản ghi lương mới"}
                </h3>
                
                <form onSubmit={async (e) => {
                  e.preventDefault();
                  await onSalarySubmit(e);
                  setShowSalaryForm(false);
                }}>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "15px" }}>
                    <div>
                      <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>Nhân viên</label>
                      <select
                        value={salaryForm.EmployeeID}
                        onChange={(e) => setSalaryForm({...salaryForm, EmployeeID: Number(e.target.value)})}
                        style={{ width: "100%", padding: "8px", borderRadius: "5px", border: "1px solid #ccc" }}
                        required
                      >
                        <option value="">-- Chọn nhân viên --</option>
                        {(employees || []).map(emp => (
                          <option key={emp.EmployeeID} value={emp.EmployeeID}>{emp.FullName} (ID: {emp.EmployeeID})</option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>Tháng lương</label>
                      <input
                        type="month"
                        value={salaryForm.SalaryMonth?.slice(0, 7)}
                        onChange={(e) => setSalaryForm({...salaryForm, SalaryMonth: e.target.value + "-01"})}
                        style={{ width: "100%", padding: "8px", borderRadius: "5px", border: "1px solid #ccc" }}
                        required
                      />
                    </div>
                    
                    <div>
                      <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>Lương cơ bản</label>
                      <input
                        type="number"
                        value={salaryForm.BaseSalary}
                        onChange={(e) => setSalaryForm({...salaryForm, BaseSalary: e.target.value})}
                        style={{ width: "100%", padding: "8px", borderRadius: "5px", border: "1px solid #ccc" }}
                        required
                      />
                    </div>
                    
                    <div>
                      <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>Thưởng</label>
                      <input
                        type="number"
                        value={salaryForm.Bonus}
                        onChange={(e) => setSalaryForm({...salaryForm, Bonus: e.target.value})}
                        style={{ width: "100%", padding: "8px", borderRadius: "5px", border: "1px solid #ccc" }}
                      />
                    </div>
                    
                    <div>
                      <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>Khấu trừ</label>
                      <input
                        type="number"
                        value={salaryForm.Deductions}
                        onChange={(e) => setSalaryForm({...salaryForm, Deductions: e.target.value})}
                        style={{ width: "100%", padding: "8px", borderRadius: "5px", border: "1px solid #ccc" }}
                      />
                    </div>
                  </div>
                  
                  <div style={{ marginTop: "20px", textAlign: "right" }}>
                    <button 
                      type="button" 
                      onClick={() => setShowSalaryForm(false)}
                      style={{ padding: "8px 20px", marginRight: "10px", borderRadius: "5px", cursor: "pointer" }}
                    >
                      Hủy bỏ
                    </button>
                    <button 
                      type="submit" 
                      style={{ 
                        padding: "8px 30px", 
                        backgroundColor: "#2563eb", 
                        color: "white", 
                        border: "none", 
                        borderRadius: "5px", 
                        fontWeight: "bold",
                        cursor: "pointer"
                      }}
                    >
                      Lưu thông tin
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div style={{ padding: "1.5rem", background: "rgba(255,255,255,0.8)", backdropFilter: 'blur(10px)', borderRadius: "14px", border: '1px solid #e5d8c4' }}>
              <button
                type="button"
                onClick={onAutoGeneratePayroll}
                disabled={!canManage}
                className="btn-submit"
                style={{ width: "100%", fontSize: '1rem', padding: '0.8rem' }}
              >
                🤖 Auto-generate payroll for this month
              </button>
            </div>
          </>
        )}

        {isEmployee && (
           <div className="summary-grid">
            <div className="summary-card">
              <span>Net Salary</span>
              <strong>{formatCurrency(payrollByMonth[0]?.NetSalary ?? 0)}</strong>
            </div>
            <div className="summary-card">
              <span>Total Bonus</span>
              <strong>{formatCurrency(payrollByMonth[0]?.Bonus ?? 0)}</strong>
            </div>
          </div>
        )}

        {/* Summary Grid for Managers and HR */}
        {!isEmployee && (
          <div className="summary-grid">
            <div className="summary-card">
              <span>Record Count</span>
              <strong>{summary.count}</strong>
            </div>
            <div className="summary-card">
              <span>Total Net Payroll</span>
              <strong>{formatCurrency(summary.totalNet)}</strong>
            </div>
            <div className="summary-card">
              <span>Avg. Net Salary</span>
              <strong>{formatCurrency(summary.count ? summary.totalNet / summary.count : 0)}</strong>
            </div>
          </div>
        )}


        {/* Full width chart for trend */}
        <div className="table-section" style={{ marginBottom: "2rem" }}>
          <h2 className="form-title">{isEmployee ? "Biểu đồ lương cá nhân" : "Xu hướng lương toàn công ty"}</h2>
          <div style={{ padding: "1rem", backgroundColor: "#fff", borderRadius: "12px", border: "1px solid #eee" }}>
            <LineChart data={payrollTrend(mySalaries)} />
          </div>
        </div>

        {!isEmployee && (
          <div className="split-grid">
            <section className="table-section">
              <h2 className="form-title">Cơ cấu lương theo phòng ban</h2>
              <PieChart data={toChartRows(payrollByDepartment(payrollByMonth, employees, departments ?? []))} />
            </section>
            {/* You can add another chart or summary here if needed */}
          </div>
        )}

        <div className="table-section">
          <h2 className="form-title">
            {isEmployee ? "Salary Receipt History" : `Detailed Payroll - ${monthLabel(selectedMonth)}`}
          </h2>
          <DataTable columns={columns} rows={payrollByMonth} />
        </div>
      </div>
    </div>
  );
}

export default SalaryPage;
