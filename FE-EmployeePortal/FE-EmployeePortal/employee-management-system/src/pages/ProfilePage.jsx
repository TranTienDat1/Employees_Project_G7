import "./page-common.css";

function ProfilePage({ currentUser, onLogout }) {
  const permissions = {
    admin: ["Manage all modules", "Manage users", "Export reports"],
    "HR Manager": ["Manage Employees, Departments & Contracts", "Manage Attendance", "Export reports"],
    "Payroll Manager": ["Manage Salaries & Payroll", "Calculate Monthly Payroll", "Export reports"],
    employee: ["View own employee profile", "View own payroll history"],
  };

  return (
    <div className="generic-page">
      <div className="page-header">
        <h1>User Profile</h1>
      </div>
      <div className="split-grid">
        <section className="table-section">
          <h2 className="form-title">Account</h2>
          <p>Username: <strong>{currentUser?.Username}</strong></p>
          <p>Role: <strong>{currentUser?.RoleName ?? currentUser?.Role}</strong></p>
          <p>Employee ID: <strong>{currentUser?.EmployeeID ?? "N/A"}</strong></p>
          <button className="btn-submit" onClick={onLogout}>Logout</button>
        </section>
        <section className="table-section">
          <h2 className="form-title">Role Permissions</h2>
          <div className="actions-list">
            {(permissions[currentUser?.Role] ?? []).map((item) => (
              <div className="action-item" key={item}>
                <strong>{item}</strong>
              </div>
            ))}
          </div>
        </section>
        <section className="table-section">
          <h2 className="form-title">Change Password</h2>
          <p className="muted-text">Password change can be connected to Auth DB as the next security step.</p>
        </section>
      </div>
    </div>
  );
}

export default ProfilePage;
