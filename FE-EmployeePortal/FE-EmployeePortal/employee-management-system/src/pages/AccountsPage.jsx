import { useState } from "react";
import DataTable from "../components/DataTable";
import "./page-common.css";

function AccountsPage({ accounts, setAccounts, employees, onAssignAccount, canManage }) {
  const [assignForm, setAssignForm] = useState({
    AccountID: "",
    EmployeeID: "",
    RoleName: "",
  });

  const handleDeleteAccount = (accountId) => {
    if (!canManage) return;
    setAccounts((prev) => prev.filter((item) => item.AccountID !== accountId));
  };

  const columns = [
    { key: "AccountID", label: "ID" },
    { key: "Username", label: "Username" },
    { key: "RoleName", label: "Role" },
    { key: "EmployeeID", label: "Employee ID" },
    ...(canManage
      ? [
          {
            key: "actions",
            label: "Actions",
            render: (row) => (
              <div className="action-cell">
                <div className="action-buttons">
                  <button
                    type="button"
                    onClick={() => handleDeleteAccount(row.AccountID)}
                    className="btn-delete"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ),
          },
        ]
      : []),
  ];

  const accountRows = accounts.map((acc) => ({
    ...acc,
    id: acc.AccountID,
  }));

  return (
    <div className="generic-page">
      <div className="page-header">
        <h1>System Account Management</h1>
      </div>

      <div className="page-content">
        <div className="table-section">
          <p style={{ color: "#7c6547", margin: "0 0 1rem" }}>
            List of all accounts in the system (admin only for management)
          </p>
          <DataTable columns={columns} rows={accountRows} />
        </div>

        {canManage && (
          <div className="form-section">
            <h2 className="form-title">Assign Account to Employee</h2>
            <form
              className="form-grid"
              onSubmit={(e) => {
                e.preventDefault();
                if (assignForm.AccountID && (assignForm.EmployeeID || assignForm.RoleName)) {
                  onAssignAccount(Number(assignForm.AccountID), assignForm.EmployeeID, assignForm.RoleName);
                  setAssignForm({ AccountID: "", EmployeeID: "", RoleName: "" }); // Xoá trắng form sau khi gán
                }
              }}
            >
              <select
                value={assignForm.AccountID}
                onChange={(e) => setAssignForm((prev) => ({ ...prev, AccountID: e.target.value }))}
                required
              >
                <option value="" disabled>Select Account</option>
                {accounts.map((acc) => (
                  <option key={acc.AccountID} value={acc.AccountID}>
                    {acc.Username} ({acc.RoleName || acc.Role})
                  </option>
                ))}
              </select>
              <select
                value={assignForm.RoleName}
                onChange={(e) => setAssignForm((prev) => ({ ...prev, RoleName: e.target.value }))}
              >
                <option value="">-- Keep Current Role --</option>
                <option value="Admin">Admin</option>
                <option value="HR Manager">HR Manager</option>
                <option value="Payroll Manager">Payroll Manager</option>
                <option value="Employee">Employee</option>
              </select>
              <select
                value={assignForm.EmployeeID}
                onChange={(e) => setAssignForm((prev) => ({ ...prev, EmployeeID: e.target.value }))}
              >
                <option value="">-- Keep Current Employee --</option>
                {employees.map((emp) => (
                  <option key={emp.EmployeeID} value={emp.EmployeeID}>
                    ID {emp.EmployeeID} - {emp.FullName}
                  </option>
                ))}
              </select>
              <button type="submit" className="btn-submit">
                Assign
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default AccountsPage;
