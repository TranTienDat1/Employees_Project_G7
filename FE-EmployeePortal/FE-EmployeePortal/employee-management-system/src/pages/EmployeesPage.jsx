import { useMemo } from "react";
import { BarChart } from "../components/Charts";
import DataTable from "../components/DataTable";
import "./EmployeesPage.css";

function EmployeesPage({
  employees,
  departments,
  positions,
  employeeForm,
  setEmployeeForm,
  employeeSearch,
  setEmployeeSearch,
  editingEmployeeId,
  setEditingEmployeeId,
  onEmployeeSubmit,
  onEmployeeEdit,
  onEmployeeDelete,
  salaries,
  attendance,
  canManage,
}) {
  const enrichedEmployees = useMemo(() => {
    const departmentMap = new Map(
      departments.map((item) => [item.DepartmentID, item.DepartmentName]),
    );
    const positionMap = new Map(
      positions.map((item) => [item.PositionID, item.PositionName]),
    );

    return employees.map((employee) => ({
      ...employee,
      DepartmentName: departmentMap.get(employee.DepartmentID) ?? "N/A",
      PositionName: positionMap.get(employee.PositionID) ?? "N/A",
    }));
  }, [employees, departments, positions]);

  const filteredEmployees = useMemo(() => {
    return enrichedEmployees.filter((item) => {
      const matchId = employeeSearch.id
        ? String(item.EmployeeID).includes(employeeSearch.id)
        : true;
      const matchName = employeeSearch.name
        ? String(item.FullName)
            .toLowerCase()
            .includes(employeeSearch.name.toLowerCase())
        : true;
      const matchDepartment = employeeSearch.department
        ? String(item.DepartmentName)
            .toLowerCase()
            .includes(employeeSearch.department.toLowerCase())
        : true;
      const matchPosition = employeeSearch.position
        ? String(item.PositionName)
            .toLowerCase()
            .includes(employeeSearch.position.toLowerCase())
        : true;
      return matchId && matchName && matchDepartment && matchPosition;
    });
  }, [enrichedEmployees, employeeSearch]);

  const departmentDistribution = useMemo(() => {
    const counts = filteredEmployees.reduce((acc, item) => {
      acc[item.DepartmentName] = (acc[item.DepartmentName] ?? 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts).map(([label, value]) => ({ label, value }));
  }, [filteredEmployees]);

  const columns = [
    { key: "EmployeeID", label: "ID" },
    { key: "FullName", label: "Full Name" },
    { key: "DepartmentName", label: "Department" },
    { key: "PositionName", label: "Position" },
    { key: "Status", label: "Status" },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="action-cell">
          <div className="action-buttons">
            <button
              type="button"
              onClick={() => window.alert(employeeDetail(row, salaries, attendance))}
              className="btn-edit"
            >
              View
            </button>
            <button
              type="button"
              onClick={() => {
                onEmployeeEdit(row);
                setEditingEmployeeId(row.EmployeeID);
              }}
              disabled={!canManage}
              className="btn-edit"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => onEmployeeDelete(row.EmployeeID)}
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
    <div className="employees-page">
      <div className="page-header">
        <h1>Employee Management</h1>
      </div>

      <div className="page-content">
        <div className="form-section">
          <h2 className="form-title">
            {editingEmployeeId ? "Update Employee" : "Add New Employee"}
          </h2>
          <form className="form-grid" onSubmit={onEmployeeSubmit}>
            <div>
              <label>Full Name</label>
              <input
                placeholder="Enter full name"
                value={employeeForm.FullName}
                onChange={(event) =>
                  setEmployeeForm((prev) => ({
                    ...prev,
                    FullName: event.target.value,
                  }))
                }
                disabled={!canManage}
              />
            </div>
            <div>
              <label>Department</label>
              <select
                value={employeeForm.DepartmentID}
                onChange={(event) =>
                  setEmployeeForm((prev) => ({
                    ...prev,
                    DepartmentID: Number(event.target.value),
                  }))
                }
                disabled={!canManage}
              >
                {departments.map((item) => (
                  <option key={item.DepartmentID} value={item.DepartmentID}>
                    {item.DepartmentName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label>Position</label>
              <select
                value={employeeForm.PositionID}
                onChange={(event) =>
                  setEmployeeForm((prev) => ({
                    ...prev,
                    PositionID: Number(event.target.value),
                  }))
                }
                disabled={!canManage}
              >
                {positions.map((item) => (
                  <option key={item.PositionID} value={item.PositionID}>
                    {item.PositionName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label>Status</label>
              <select
                value={employeeForm.Status}
                onChange={(event) =>
                  setEmployeeForm((prev) => ({
                    ...prev,
                    Status: event.target.value,
                  }))
                }
                disabled={!canManage}
              >
                <option>Active</option>
                <option>On Leave</option>
                <option>Probation</option>
                <option>Intern</option>
              </select>
            </div>
            <button type="submit" className="btn-submit" disabled={!canManage}>
              {editingEmployeeId ? "Update" : "Add"}
            </button>
          </form>
        </div>

        <div className="search-section">
          <h2 className="form-title">Search</h2>
          <div className="search-grid">
            <input
              placeholder="Search by ID..."
              value={employeeSearch.id}
              onChange={(event) =>
                setEmployeeSearch((prev) => ({
                  ...prev,
                  id: event.target.value,
                }))
              }
            />
            <input
              placeholder="Search by name..."
              value={employeeSearch.name}
              onChange={(event) =>
                setEmployeeSearch((prev) => ({
                  ...prev,
                  name: event.target.value,
                }))
              }
            />
            <input
              placeholder="Search by department..."
              value={employeeSearch.department}
              onChange={(event) =>
                setEmployeeSearch((prev) => ({
                  ...prev,
                  department: event.target.value,
                }))
              }
            />
            <input
              placeholder="Search by position..."
              value={employeeSearch.position}
              onChange={(event) =>
                setEmployeeSearch((prev) => ({
                  ...prev,
                  position: event.target.value,
                }))
              }
            />
          </div>
          <p className="result-count">
            Found {filteredEmployees.length} employees
          </p>
        </div>

        <div className="table-section">
          <h2 className="form-title">Department Distribution</h2>
          <BarChart data={departmentDistribution} />
        </div>

        <div className="table-section">
          <DataTable columns={columns} rows={filteredEmployees} />
        </div>
      </div>
    </div>
  );
}

function employeeDetail(employee, salaries = [], attendance = []) {
  const latestSalary = [...salaries]
    .filter((item) => item.EmployeeID === employee.EmployeeID)
    .sort((a, b) => String(b.SalaryMonth).localeCompare(String(a.SalaryMonth)))[0];
  const latestAttendance = [...attendance]
    .filter((item) => item.EmployeeID === employee.EmployeeID)
    .sort((a, b) => String(b.AttendanceMonth).localeCompare(String(a.AttendanceMonth)))[0];
  return [
    `Employee: ${employee.FullName}`,
    `Department: ${employee.DepartmentName}`,
    `Position: ${employee.PositionName}`,
    `Status: ${employee.Status}`,
    `Latest salary: ${latestSalary?.NetSalary ?? "N/A"}`,
    `Attendance: ${latestAttendance ? `${latestAttendance.WorkDays} work, ${latestAttendance.LeaveDays} leave, ${latestAttendance.AbsentDays} absent` : "N/A"}`,
  ].join("\n");
}

export default EmployeesPage;
