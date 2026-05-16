import { useState } from "react";
import "./page-common.css";
import { changePasswordApi } from "../api/payrollApi";

function ProfilePage({ currentUser, onLogout, enrichedEmployees = [] }) {
  const [passForm, setPassForm] = useState({ old: "", new: "", confirm: "" });
  const [message, setMessage] = useState({ text: "", type: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Find employee info corresponding to the account
  const employeeInfo = enrichedEmployees.find(
    (emp) => String(emp.EmployeeID) === String(currentUser?.EmployeeID)
  );

  const permissions = {
    Admin: ["Full system access", "Account & Security management", "Export aggregate reports"],
    "HR Manager": ["Personnel & Department management", "Attendance management", "View employee profiles"],
    "Payroll Manager": ["Salary & Bonus management", "Monthly payroll calculation", "Export salary reports"],
    Employee: ["View personal information", "View salary history", "Send password reset requests"],
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passForm.new !== passForm.confirm) {
      setMessage({ text: "New password does not match!", type: "error" });
      return;
    }
    if (passForm.new.length < 6) {
      setMessage({ text: "New password must be at least 6 characters!", type: "error" });
      return;
    }

    setIsSubmitting(true);
    try {
      await changePasswordApi(passForm.old, passForm.new);
      setMessage({ text: "Password changed successfully!", type: "success" });
      setPassForm({ old: "", new: "", confirm: "" });
    } catch (error) {
      setMessage({ text: "Error: " + error.message, type: "error" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="generic-page">
      <div className="page-header">
        <h1>User Profile</h1>
        <p className="muted-text">Manage personal information and account security</p>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: "1fr 1fr", gap: "2rem" }}>
        {/* Column 1: Information */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <section className="table-section" style={{ padding: "1.5rem" }}>
            <h2 className="form-title">🛡️ Account Information</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem", marginTop: "1rem" }}>
              <p>Username: <strong>{currentUser?.Username}</strong></p>
              <p>Role: <span className="dept-count" style={{ background: "#e0f2fe", color: "#0369a1" }}>{currentUser?.RoleName}</span></p>
              <p>Employee ID: <strong>{currentUser?.EmployeeID || "Not linked"}</strong></p>
              <button 
                className="btn-submit" 
                onClick={onLogout}
                style={{ background: "#ef4444", marginTop: "1rem", width: "fit-content" }}
              >
                Logout
              </button>
            </div>
          </section>

          {employeeInfo && (
            <section className="table-section" style={{ padding: "1.5rem" }}>
              <h2 className="form-title">👤 Personnel Information</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem", marginTop: "1rem" }}>
                <p>Full Name: <strong>{employeeInfo.FullName}</strong></p>
                <p>Department: <strong>{employeeInfo.DepartmentName}</strong></p>
                <p>Position: <strong>{employeeInfo.PositionName}</strong></p>
                <p>Phone Number: <strong>{employeeInfo.PhoneNumber || "Not updated"}</strong></p>
                <p>Gender: <strong>{employeeInfo.Gender}</strong></p>
              </div>
            </section>
          )}

          <section className="table-section" style={{ padding: "1.5rem" }}>
            <h2 className="form-title">📋 System Permissions</h2>
            <div className="activity-list" style={{ marginTop: "1rem" }}>
              {(permissions[currentUser?.RoleName] || permissions["Employee"]).map((p) => (
                <div key={p} className="activity-item" style={{ padding: "0.5rem 0" }}>
                  <span className="activity-icon">✔️</span>
                  <span className="activity-text">{p}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Column 2: Change Password */}
        <section className="table-section" style={{ padding: "1.5rem" }}>
          <h2 className="form-title">🔐 Change Password</h2>
          <p className="muted-text" style={{ marginBottom: "1.5rem" }}>
            You should use a strong password to protect your account.
          </p>
          
          <form onSubmit={handlePasswordChange} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div className="form-group">
              <label>Current Password</label>
              <input
                type="password"
                value={passForm.old}
                onChange={(e) => setPassForm(p => ({ ...p, old: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label>New Password</label>
              <input
                type="password"
                value={passForm.new}
                onChange={(e) => setPassForm(p => ({ ...p, new: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label>Confirm New Password</label>
              <input
                type="password"
                value={passForm.confirm}
                onChange={(e) => setPassForm(p => ({ ...p, confirm: e.target.value }))}
                required
              />
            </div>

            {message.text && (
              <div style={{ 
                padding: "0.8rem", 
                borderRadius: "8px", 
                background: message.type === "success" ? "#dcfce7" : "#fee2e2",
                color: message.type === "success" ? "#166534" : "#991b1b",
                fontSize: "0.9rem",
                fontWeight: "600"
              }}>
                {message.text}
              </div>
            )}

            <button 
              type="submit" 
              className="btn-submit" 
              disabled={isSubmitting}
              style={{ marginTop: "1rem" }}
            >
              {isSubmitting ? "Processing..." : "Update Password"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

export default ProfilePage;
