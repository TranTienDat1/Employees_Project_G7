import { useState } from "react";
import "./LoginPage.css";

function LoginPage({
  onLogin,
  onRegister,
  onBack,
  enrichedEmployees,
}) {
  const [showRegister, setShowRegister] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registerForm, setRegisterForm] = useState({
    username: "",
    password: "",
    role: "employee",
    EmployeeID: enrichedEmployees?.[0]?.EmployeeID ?? 1,
  });

  const handleLogin = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      await onLogin(loginForm);
    } catch (error) {
      alert("Invalid username or password!");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    if (!registerForm.username.trim() || !registerForm.password.trim()) {
      alert("Please fill in all required fields!");
      return;
    }
    setIsSubmitting(true);
    try {
      await onRegister(registerForm);
      setRegisterForm({
        username: "",
        password: "",
        role: "employee",
        EmployeeID: enrichedEmployees?.[0]?.EmployeeID ?? 1,
      });
      setShowRegister(false);
    } catch (error) {
      alert("Cannot create account. Username may already exist.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-container">
      {onBack && (
        <button className="back-btn" onClick={onBack}>
          ← Back
        </button>
      )}
      <div className="login-card">
        <h1 className="login-title">Employee Management System</h1>
        <p className="login-subtitle">Complete workforce management platform</p>

        {!showRegister ? (
          <form className="login-form" onSubmit={handleLogin}>
            <h2>Sign In</h2>
            <div className="form-group">
              <label>Username</label>
              <input
                type="text"
                placeholder="admin, manager, or staff"
                value={loginForm.username}
                onChange={(event) =>
                  setLoginForm((prev) => ({
                    ...prev,
                    username: event.target.value,
                  }))
                }
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="123456"
                value={loginForm.password}
                onChange={(event) =>
                  setLoginForm((prev) => ({
                    ...prev,
                    password: event.target.value,
                  }))
                }
              />
            </div>
            <button type="submit" className="login-btn" disabled={isSubmitting}>
              {isSubmitting ? "Signing in..." : "Sign In"}
            </button>
            <button
              type="button"
              className="register-link"
              onClick={() => setShowRegister(true)}
            >
              No account yet? Sign up
            </button>

            <div className="demo-accounts">
              <h3>Accounts are stored in Auth DB.</h3>
            </div>
          </form>
        ) : (
          <form className="login-form" onSubmit={handleRegister}>
            <h2>Create Account</h2>
            <div className="form-group">
              <label>Username</label>
              <input
                type="text"
                placeholder="Enter username"
                value={registerForm.username}
                onChange={(event) =>
                  setRegisterForm((prev) => ({
                    ...prev,
                    username: event.target.value,
                  }))
                }
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Enter password"
                value={registerForm.password}
                onChange={(event) =>
                  setRegisterForm((prev) => ({
                    ...prev,
                    password: event.target.value,
                  }))
                }
              />
            </div>
            <div className="form-group">
              <label>Role</label>
              <select
                value={registerForm.role}
                onChange={(event) =>
                  setRegisterForm((prev) => ({
                    ...prev,
                    role: event.target.value,
                  }))
                }
              >
                <option value="employee">Employee</option>
                <option value="manager">Manager</option>
              </select>
            </div>
            {registerForm.role === "employee" && enrichedEmployees && (
              <div className="form-group">
                <label>Select employee</label>
                <select
                  value={registerForm.EmployeeID}
                  onChange={(event) =>
                    setRegisterForm((prev) => ({
                      ...prev,
                      EmployeeID: Number(event.target.value),
                    }))
                  }
                >
                  {enrichedEmployees.map((emp) => (
                    <option key={emp.EmployeeID} value={emp.EmployeeID}>
                      {emp.FullName}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <button type="submit" className="login-btn" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Sign Up"}
            </button>
            <button
              type="button"
              className="register-link"
              onClick={() => setShowRegister(false)}
            >
              Back to sign in
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default LoginPage;
