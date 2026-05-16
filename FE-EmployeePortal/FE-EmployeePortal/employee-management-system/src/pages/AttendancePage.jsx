import { useState } from "react";
import DataTable from "../components/DataTable";
import { BarChart, PieChart } from "../components/Charts";
import { monthLabel } from "../utils/payrollSelectors";
import "./page-common.css";

function AttendancePage({
  currentUser,
  employees,
  attendance,
  attendanceForm,
  setAttendanceForm,
  selectedMonth,
  onAttendanceSubmit,
  departments,
  canManage,
}) {
  const [activeTab, setActiveTab] = useState("list");
  const isEmployee = currentUser?.RoleName === "Employee";

  const enrichedEmployees = employees.map((emp) => ({
    ...emp,
    id: emp.EmployeeID,
  }));

  const myAttendance = isEmployee
    ? attendance.filter((a) => String(a.EmployeeID) === String(currentUser.EmployeeID))
    : attendance;

  const attendanceByMonth = myAttendance
    .filter((item) => item.AttendanceMonth?.slice(0, 7) === selectedMonth.slice(0, 7))
    .map((item) => {
      const emp = employees.find((e) => String(e.EmployeeID) === String(item.EmployeeID));
      return {
        ...item,
        FullName: emp?.FullName ?? "N/A",
      };
    });

  const totals = attendanceByMonth.reduce(
    (acc, item) => ({
      WorkDays: acc.WorkDays + Number(item.WorkDays || 0),
      LeaveDays: acc.LeaveDays + Number(item.LeaveDays || 0),
      AbsentDays: acc.AbsentDays + Number(item.AbsentDays || 0),
    }),
    { WorkDays: 0, LeaveDays: 0, AbsentDays: 0 },
  );

  const topLeave = [...attendanceByMonth]
    .sort((a, b) => Number(b.LeaveDays || 0) + Number(b.AbsentDays || 0) - (Number(a.LeaveDays || 0) + Number(a.AbsentDays || 0)))
    .slice(0, 6)
    .map((item) => ({
      label: item.FullName,
      value: Number(item.LeaveDays || 0) + Number(item.AbsentDays || 0),
    }));

  const departmentRate = (departments ?? []).map((department) => {
    const departmentEmployees = employees.filter((item) => item.DepartmentID === department.DepartmentID);
    const ids = new Set(departmentEmployees.map((item) => item.EmployeeID));
    const rows = attendanceByMonth.filter((item) => ids.has(item.EmployeeID));
    const work = rows.reduce((sum, item) => sum + Number(item.WorkDays || 0), 0);
    const absence = rows.reduce((sum, item) => sum + Number(item.LeaveDays || 0) + Number(item.AbsentDays || 0), 0);
    const rate = work + absence > 0 ? Math.round((work / (work + absence)) * 100) : 0;
    return { label: department.DepartmentName, value: rate };
  });

  // Extract Year and Month from the form state to calculate the correct max days
  const formYear = parseInt((attendanceForm.AttendanceMonth || "").substring(0, 4)) || new Date().getFullYear();
  const formMonth = parseInt((attendanceForm.AttendanceMonth || "").substring(5, 7)) || new Date().getMonth() + 1;
  const maxDaysInMonth = new Date(formYear, formMonth, 0).getDate();

  const attendanceColumns = [
    { key: "EmployeeID", label: "ID" },
    { key: "FullName", label: "Employee" },
    { key: "WorkDays", label: "Work Days" },
    { key: "AbsentDays", label: "Absent Days" },
    { key: "LeaveDays", label: "Leave Days" },
  ];



  return (
    <div className="generic-page">
      <div className="page-header">
        <h1>{isEmployee ? "My Attendance" : "Attendance Management"}</h1>
        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
          <p style={{ margin: "0", color: "#7c6547" }}>
            Month: {monthLabel(selectedMonth)}
          </p>
          {!isEmployee && (
            <div className="tab-switcher" style={{ display: "flex", gap: "0.5rem", background: "#f0f0f0", padding: "0.25rem", borderRadius: "8px" }}>
              <button 
                onClick={() => setActiveTab("list")} 
                style={{ padding: "0.5rem 1rem", border: "none", borderRadius: "6px", cursor: "pointer", background: activeTab === "list" ? "#fff" : "transparent", fontWeight: activeTab === "list" ? "bold" : "normal", boxShadow: activeTab === "list" ? "0 1px 3px rgba(0,0,0,0.1)" : "none" }}
              >
                Input & List
              </button>
              <button 
                onClick={() => setActiveTab("analytics")} 
                style={{ padding: "0.5rem 1rem", border: "none", borderRadius: "6px", cursor: "pointer", background: activeTab === "analytics" ? "#fff" : "transparent", fontWeight: activeTab === "analytics" ? "bold" : "normal", boxShadow: activeTab === "analytics" ? "0 1px 3px rgba(0,0,0,0.1)" : "none" }}
              >
                Analytics & Reports
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="page-content">
        {(activeTab === "list" || isEmployee) && (
          <>
            {!isEmployee && (
              <div className="form-section">

                <h2 className="form-title">Record Monthly Attendance</h2>
                <form className="form-grid" onSubmit={onAttendanceSubmit}>
                  <select
                    value={attendanceForm.EmployeeID || ""}
                    onChange={(event) =>
                      setAttendanceForm((prev) => ({
                        ...prev,
                        EmployeeID: Number(event.target.value),
                      }))
                    }
                    disabled={!canManage}
                  >
                    <option value="" disabled>Select Employee</option>
                    {enrichedEmployees.map((item) => (
                      <option key={item.EmployeeID} value={item.EmployeeID}>
                        {item.FullName}
                      </option>
                    ))}
                  </select>
                  <input
                    type="month"
                    value={attendanceForm.AttendanceMonth || ""}
                    onChange={(event) =>
                      setAttendanceForm((prev) => ({
                        ...prev,
                        AttendanceMonth: event.target.value,
                      }))
                    }
                    disabled={!canManage}
                    required
                  />
                  <input
                    type="number"
                    min="0"
                    max={maxDaysInMonth}
                    placeholder="Work Days"
                    value={attendanceForm.WorkDays || ""}
                    onChange={(event) =>
                      setAttendanceForm((prev) => ({
                        ...prev,
                        WorkDays: event.target.value,
                      }))
                    }
                    disabled={!canManage}
                    required
                  />
                  <input
                    type="number"
                    min="0"
                    max={maxDaysInMonth}
                    placeholder="Leave Days"
                    value={attendanceForm.LeaveDays || ""}
                    onChange={(event) =>
                      setAttendanceForm((prev) => ({
                        ...prev,
                        LeaveDays: event.target.value,
                      }))
                    }
                    disabled={!canManage}
                    required
                  />
                  <input
                    type="number"
                    min="0"
                    max={maxDaysInMonth}
                    placeholder="Absent Days"
                    value={attendanceForm.AbsentDays || ""}
                    onChange={(event) =>
                      setAttendanceForm((prev) => ({
                        ...prev,
                        AbsentDays: event.target.value,
                      }))
                    }
                    disabled={!canManage}
                    required
                  />
                  <button type="submit" className="btn-submit" disabled={!canManage}>
                    Record
                  </button>
                </form>
              </div>
            )}

            <div className="table-section">
              <h2 className="form-title">{isEmployee ? "My Attendance History" : "Attendance List"}</h2>
              <DataTable columns={attendanceColumns} rows={attendanceByMonth} />
            </div>

            {isEmployee && (
              <div className="table-section">
                <h2 className="form-title">Personal Summary</h2>
                <div style={{ maxWidth: "400px", margin: "0 auto" }}>
                  <PieChart
                    data={[
                      { label: "Working", value: totals.WorkDays },
                      { label: "On Leave", value: totals.LeaveDays },
                      { label: "Absent", value: totals.AbsentDays },
                    ]}
                  />
                </div>
              </div>
            )}
          </>
        )}

        {activeTab === "analytics" && !isEmployee && (
          <>
            <div className="table-section">
              <h2 className="form-title">Attendance Summary</h2>
              <div className="split-grid">
                <PieChart
                  data={[
                    { label: "Working", value: totals.WorkDays },
                    { label: "On Leave", value: totals.LeaveDays },
                    { label: "Absent", value: totals.AbsentDays },
                  ]}
                />
                <BarChart data={departmentRate} />
              </div>
            </div>

            <div className="table-section">
              <h2 className="form-title">Top Leave / Absence</h2>
              <BarChart data={topLeave} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default AttendancePage;
