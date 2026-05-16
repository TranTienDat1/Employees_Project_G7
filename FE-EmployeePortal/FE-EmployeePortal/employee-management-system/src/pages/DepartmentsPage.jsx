import DataTable from "../components/DataTable";
import "./page-common.css";

function DepartmentsPage({
  departments,
  employees,
  departmentForm,
  setDepartmentForm,
  editingDepartmentId,
  setEditingDepartmentId,
  assignForm,
  setAssignForm,
  onDepartmentSubmit,
  onDepartmentDelete,
  onAssignDepartment,
  canManage,
}) {
  const columns = [
    { key: "DepartmentID", label: "ID" },
    { key: "DepartmentName", label: "Department Name" },
    {
      key: "employeeCount",
      label: "Employees",
      render: (row) => getEmployeeCountByDept(row.DepartmentID),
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
                setEditingDepartmentId(row.DepartmentID);
                setDepartmentForm({ DepartmentName: row.DepartmentName });
              }}
              disabled={!canManage}
              className="btn-edit"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => onDepartmentDelete(row.DepartmentID)}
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

  const getEmployeeCountByDept = (deptId) => {
    return employees.filter((e) => e.DepartmentID === deptId).length;
  };

  return (
    <div className="generic-page">
      <div className="page-header">
        <h1>Department Management</h1>
      </div>

      <div className="page-content">
        <div className="form-section">
          <h2 className="form-title">
            {editingDepartmentId ? "Update Department" : "Add New Department"}
          </h2>
          <form className="form-grid" onSubmit={onDepartmentSubmit}>
            <input
              placeholder="Department name"
              value={departmentForm.DepartmentName}
              onChange={(event) =>
                setDepartmentForm({ DepartmentName: event.target.value })
              }
              disabled={!canManage}
            />
            <button type="submit" className="btn-submit" disabled={!canManage}>
              {editingDepartmentId ? "Update" : "Add"}
            </button>
            {editingDepartmentId && (
              <button
                type="button"
                className="btn-delete"
                style={{ marginLeft: "8px" }}
                onClick={() => {
                  setEditingDepartmentId(null);
                  setDepartmentForm({ DepartmentName: "" });
                }}
              >
                Cancel
              </button>
            )}
          </form>
        </div>

        <div className="table-section">
          <DataTable columns={columns} rows={departments} />
        </div>

        <div className="form-section">
          <h2 className="form-title">Assign Employee to Department</h2>
          <form className="form-grid" onSubmit={onAssignDepartment}>
            <select
              value={assignForm.EmployeeID}
              onChange={(event) =>
                setAssignForm((prev) => ({
                  ...prev,
                  EmployeeID: Number(event.target.value),
                }))
              }
              disabled={!canManage}
            >
              <option value="" disabled>
                -- Select Employee --
              </option>
              {employees.map((item) => (
                <option key={item.EmployeeID} value={item.EmployeeID}>
                  ID {item.EmployeeID} - {item.FullName}
                </option>
              ))}
            </select>
            <select
              value={assignForm.DepartmentID}
              onChange={(event) =>
                setAssignForm((prev) => ({
                  ...prev,
                  DepartmentID: Number(event.target.value),
                }))
              }
              disabled={!canManage}
            >
              <option value="" disabled>
                -- Select Department --
              </option>
              {departments.map((item) => (
                <option key={item.DepartmentID} value={item.DepartmentID}>
                  {item.DepartmentName}
                </option>
              ))}
            </select>
            <button type="submit" className="btn-submit" disabled={!canManage}>
              Update
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default DepartmentsPage;
