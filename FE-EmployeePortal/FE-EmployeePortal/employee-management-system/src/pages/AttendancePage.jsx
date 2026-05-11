import DataTable from "../components/DataTable";
import { monthLabel } from "../utils/payrollSelectors";
import "./page-common.css";

function AttendancePage({
  employees,
  attendance,
  attendanceLogs,
  attendanceLogForm,
  setAttendanceLogForm,
  selectedMonth,
  onAttendanceLogSubmit,
  canManage,
}) {
  const enrichedEmployees = employees.map((emp) => ({
    ...emp,
    id: emp.EmployeeID,
  }));

  const attendanceByMonth = attendance
    .filter((item) => item.AttendanceMonth === selectedMonth)
    .map((item) => {
      const emp = employees.find((e) => e.EmployeeID === item.EmployeeID);
      return {
        ...item,
        FullName: emp?.FullName ?? "N/A",
      };
    });

  const logsFilteredByMonth = attendanceLogs
    .filter((item) => item.AttendanceMonth === selectedMonth)
    .map((item) => {
      const emp = employees.find((e) => e.EmployeeID === item.EmployeeID);
      return {
        ...item,
        FullName: emp?.FullName ?? "N/A",
      };
    });

  const attendanceColumns = [
    { key: "AttendanceID", label: "ID" },
    { key: "FullName", label: "Employee" },
    { key: "WorkDays", label: "Work Days" },
    { key: "AbsentDays", label: "Absent Days" },
    { key: "LeaveDays", label: "Leave Days" },
  ];

  const logsColumns = [
    { key: "LogID", label: "ID" },
    { key: "FullName", label: "Employee" },
    { key: "WorkDate", label: "Date" },
    { key: "CheckIn", label: "Check-in" },
    { key: "CheckOut", label: "Check-out" },
    { key: "WorkHours", label: "Hours" },
  ];

  return (
    <div className="generic-page">
      <div className="page-header">
        <h1>Attendance Management</h1>
        <p style={{ margin: "0.5rem 0 0", color: "#7c6547" }}>
          Month: {monthLabel(selectedMonth)}
        </p>
      </div>

      <div className="page-content">
        <div className="form-section">
          <h2 className="form-title">Record Check-in / Check-out</h2>
          <form className="form-grid" onSubmit={onAttendanceLogSubmit}>
            <select
              value={attendanceLogForm.EmployeeID}
              onChange={(event) =>
                setAttendanceLogForm((prev) => ({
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
            <input
              type="date"
              value={attendanceLogForm.date}
              onChange={(event) =>
                setAttendanceLogForm((prev) => ({
                  ...prev,
                  date: event.target.value,
                }))
              }
              disabled={!canManage}
            />
            <input
              type="time"
              value={attendanceLogForm.checkIn}
              onChange={(event) =>
                setAttendanceLogForm((prev) => ({
                  ...prev,
                  checkIn: event.target.value,
                }))
              }
              disabled={!canManage}
            />
            <input
              type="time"
              value={attendanceLogForm.checkOut}
              onChange={(event) =>
                setAttendanceLogForm((prev) => ({
                  ...prev,
                  checkOut: event.target.value,
                }))
              }
              disabled={!canManage}
            />
            <button type="submit" className="btn-submit" disabled={!canManage}>
              Record
            </button>
          </form>
        </div>

        <div className="table-section">
          <h2 className="form-title">Attendance Summary</h2>
          <DataTable columns={attendanceColumns} rows={attendanceByMonth} />
        </div>

        <div className="table-section">
          <h2 className="form-title">Detailed History</h2>
          <DataTable columns={logsColumns} rows={logsFilteredByMonth} />
        </div>
      </div>
    </div>
  );
}

export default AttendancePage;
