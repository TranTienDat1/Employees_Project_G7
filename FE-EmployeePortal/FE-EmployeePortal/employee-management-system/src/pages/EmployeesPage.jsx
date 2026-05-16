import { useMemo, useState, useEffect } from "react";
import { BarChart } from "../components/Charts";
import DataTable from "../components/DataTable";
import { fetchEmployeeAttendance } from "../api/payrollApi";
import "./EmployeesPage.css";

function EmployeesPage({
  currentUser,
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
  const [showEditModal, setShowEditModal] = useState(false);
  const [viewingEmployee, setViewingEmployee] = useState(null);
  const [attendanceHistory, setAttendanceHistory] = useState([]);

  useEffect(() => {
    if (editingEmployeeId) {
      setShowEditModal(true);
    }
  }, [editingEmployeeId]);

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
      key: "DividendAmount",
      label: "Dividend",
      render: (row) => (row.DividendAmount ? String(row.DividendAmount).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + " ₫" : "0 ₫")
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="action-cell">
          <div className="action-buttons">
            <button
              type="button"
              onClick={async () => {
                try {
                  const history = await fetchEmployeeAttendance(row.EmployeeID);
                  setAttendanceHistory(history || []);
                  setViewingEmployee(row);
                } catch (err) {
                  window.alert("Could not load attendance information.");
                }
              }}
              className="btn-edit"
            >
              View
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingEmployeeId(row.EmployeeID);
                setEmployeeForm({
                  FullName: row.FullName,
                  DepartmentID: row.DepartmentID,
                  PositionID: row.PositionID,
                  Status: row.Status,
                  Gender: row.Gender || "",
                  PhoneNumber: row.PhoneNumber || "",
                  DividendAmount: row.DividendAmount || 0
                });
                setShowEditModal(true);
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
        <h1>{currentUser?.RoleName === "Payroll Manager" ? "Employee Catalog (View Only)" : "Employee Management"}</h1>
        {canManage && (
          <button
            className="btn-submit"
            onClick={() => {
              setEditingEmployeeId(null);
              setEmployeeForm({
                FullName: "",
                DepartmentID: departments[0]?.DepartmentID || "",
                PositionID: positions[0]?.PositionID || "",
                Status: "Working",
                Gender: "",
                PhoneNumber: "",
                DividendAmount: 0
              });
              setShowEditModal(true);
            }}
          >
            + Add Employee
          </button>
        )}
      </div>

      <div className="page-content">
        {/* Edit Modal */}
        {showEditModal && (
          <div className="modal-overlay">
            <div className="modal-content">
              <div className="modal-header">
                <h2>{editingEmployeeId ? "Update Employee" : "Add New Employee"}</h2>
                <button className="btn-close" onClick={() => setShowEditModal(false)}>×</button>
              </div>
              <form onSubmit={(e) => {
                onEmployeeSubmit(e);
                setShowEditModal(false);
              }}>
                <div className="modal-body">
                  <div className="form-grid">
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
                        onFocus={(e) => e.target.select()}
                        required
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
                      >
                        <option value="Working">Working</option>
                        <option value="On Leave">On Leave</option>
                        <option value="Probation">Probation</option>
                        <option value="Intern">Intern</option>
                        <option value="Resigned">Resigned</option>
                      </select>
                    </div>
                    <div>
                      <label>Gender</label>
                      <select
                        value={employeeForm.Gender || ""}
                        onChange={(event) =>
                          setEmployeeForm((prev) => ({
                            ...prev,
                            Gender: event.target.value,
                          }))
                        }
                      >
                        <option value="" disabled>Select gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label>Phone Number</label>
                      <input
                        placeholder="Enter phone number"
                        value={employeeForm.PhoneNumber || ""}
                        onChange={(event) =>
                          setEmployeeForm((prev) => ({
                            ...prev,
                            PhoneNumber: event.target.value,
                          }))
                        }
                        onFocus={(e) => e.target.select()}
                      />
                    </div>
                    <div>
                      <label>Dividend Amount</label>
                      <input
                        type="number"
                        placeholder="Enter dividend amount"
                        value={employeeForm.DividendAmount === 0 ? "" : employeeForm.DividendAmount}
                        onChange={(event) =>
                          setEmployeeForm((prev) => ({
                            ...prev,
                            DividendAmount: event.target.value === "" ? 0 : Number(event.target.value),
                          }))
                        }
                        onFocus={(e) => e.target.select()}
                      />
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn-edit" onClick={() => setShowEditModal(false)}>Cancel</button>
                  <button type="submit" className="btn-submit">
                    {editingEmployeeId ? "Save Changes" : "Save Employee"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* View Modal */}
        {viewingEmployee && (
          <div className="modal-overlay">
            <div className="modal-content">
              <div className="modal-header">
                <h2>Employee Details</h2>
                <button className="btn-close" onClick={() => setViewingEmployee(null)}>×</button>
              </div>
              <div className="modal-body">
                <div className="info-grid">
                  <span className="info-label">ID:</span>
                  <span className="info-value">{viewingEmployee.EmployeeID}</span>
                  
                  <span className="info-label">Full Name:</span>
                  <span className="info-value">{viewingEmployee.FullName}</span>
                  
                  <span className="info-label">Department:</span>
                  <span className="info-value">{viewingEmployee.DepartmentName}</span>
                  
                  <span className="info-label">Position:</span>
                  <span className="info-value">{viewingEmployee.PositionName}</span>
                  
                  <span className="info-label">Status:</span>
                  <span className="info-value">{viewingEmployee.Status}</span>

                  <span className="info-label">Gender:</span>
                  <span className="info-value">{viewingEmployee.Gender || "N/A"}</span>

                  <span className="info-label">Phone:</span>
                  <span className="info-value">{viewingEmployee.PhoneNumber || "N/A"}</span>

                  <span className="info-label">Dividend:</span>
                  <span className="info-value">{viewingEmployee.DividendAmount ? String(viewingEmployee.DividendAmount).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + " ₫" : "0 ₫"}</span>
                </div>

                <div className="attendance-summary-box">
                  <h3>Attendance Summary</h3>
                  {attendanceHistory.length > 0 ? (
                    attendanceHistory.map((h, i) => (
                      <div key={i} className="attendance-item">
                        <span>{h.AttendanceMonth}</span>
                        <span>Work: {h.WorkDays} | Leave: {h.LeaveDays} | Absent: {h.AbsentDays}</span>
                      </div>
                    ))
                  ) : (
                    <p style={{ fontSize: '0.85rem', color: '#7c6547', margin: 0 }}>No attendance history yet.</p>
                  )}
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-submit" onClick={() => setViewingEmployee(null)}>Close</button>
              </div>
            </div>
          </div>
        )}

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
          <h2 className="form-title">Personnel Distribution by Department</h2>
          <BarChart data={departmentDistribution} />
        </div>

        <div className="table-section">
          <DataTable columns={columns} rows={filteredEmployees} />
        </div>
      </div>
    </div>
  );
}

export default EmployeesPage;
