import { useState } from "react";
import "./LoginPage.css";

function LoginPage({
  onLogin,
  onRegister,
  onBack,
  enrichedEmployees,
  onNotify,
}) {
  const [showRegister, setShowRegister] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [registerForm, setRegisterForm] = useState({
    username: "",
    password: "",
    role: "employee",
    EmployeeID: null,
  });

  const [showForgot, setShowForgot] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();

    const errors = {};
    if (!loginForm.username.trim()) errors.username = "Username is required";
    if (!loginForm.password.trim()) errors.password = "Password is required";

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setIsSubmitting(true);
    setFormErrors({});

    try {
      await onLogin(loginForm);
    } catch (error) {
      setFormErrors({ general: "Invalid username or password!" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();

    const errors = {};
    if (!registerForm.username.trim()) errors.username = "Username is required";
    if (!registerForm.password.trim()) errors.password = "Password is required";

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setIsSubmitting(true);
    setFormErrors({});

    try {
      await onRegister(registerForm);
      setRegisterForm({
        username: "",
        password: "",
        role: "employee",
        EmployeeID: null,
      });
      setShowRegister(false);
      if (onNotify) onNotify("Account registered successfully!", "success");
    } catch (error) {
      setFormErrors({ general: "Cannot create account. Username may already exist." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const [forgotUsername, setForgotUsername] = useState("");

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    try {
      const { requestPasswordResetApi } = await import("../api/payrollApi");
      await requestPasswordResetApi(forgotUsername);
      if (onNotify) onNotify("Request sent successfully to Admin! Please wait for approval.", "success");
      setShowForgot(false);
      setForgotUsername("");
    } catch (error) {
      if (onNotify) onNotify("Error sending request: " + error.message, "error");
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

        {showForgot ? (
          <form className="login-form forgot-form" onSubmit={handleForgotSubmit}>
            <h2 style={{ textAlign: "center" }}>Forgot Password</h2>
            <p className="muted-text" style={{ marginBottom: "20px", fontSize: "14px", textAlign: "center" }}>
              Enter your username to send a password reset request to the administrator.
            </p>
            <div className="form-group">
              <label>Username</label>
              <input 
                type="text" 
                placeholder="Enter your username" 
                required 
                value={forgotUsername}
                onChange={(e) => setForgotUsername(e.target.value)}
              />
            </div>
            <button type="submit" className="login-btn">Send Reset Request</button>
            <button type="button" className="register-link" style={{ textAlign: "center" }} onClick={() => setShowForgot(false)}>Back to Sign In</button>
          </form>


        ) : !showRegister ? (
          <form className="login-form" onSubmit={handleLogin}>
            <h2>Sign In</h2>
            {formErrors.general && (
              <div style={{ color: "#d4441f", marginBottom: "1rem", fontSize: "0.9rem", textAlign: "center" }}>
                {formErrors.general}
              </div>
            )}
            <div className="form-group">
              <label>Username</label>
              <input
                type="text"
                placeholder="Enter username"
                value={loginForm.username}
                onChange={(event) => {
                  setLoginForm((prev) => ({
                    ...prev,
                    username: event.target.value,
                  }));
                  setFormErrors((prev) => ({ ...prev, username: "", general: "" }));
                }}
              />
              {formErrors.username && <span style={{ color: "#d4441f", fontSize: "12px", marginTop: "4px", display: "block" }}>{formErrors.username}</span>}
            </div>
            <div className="form-group">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <label>Password</label>
                <span 
                  onClick={() => setShowForgot(true)}
                  className="forgot-password-link"
                >
                  Forgot Password?
                </span>

              </div>
              <input
                type="password"
                placeholder="Enter password"
                value={loginForm.password}
                onChange={(event) => {
                  setLoginForm((prev) => ({
                    ...prev,
                    password: event.target.value,
                  }));
                  setFormErrors((prev) => ({ ...prev, password: "", general: "" }));
                }}
              />
              {formErrors.password && <span style={{ color: "#d4441f", fontSize: "12px", marginTop: "4px", display: "block" }}>{formErrors.password}</span>}
            </div>
            <button type="submit" className="login-btn" disabled={isSubmitting}>
              {isSubmitting ? "Signing in..." : "Sign In"}
            </button>
            <button
              type="button"
              className="register-link"
              onClick={() => {
                setShowRegister(true);
                setFormErrors({});
              }}
            >
              No account yet? Sign up
            </button>
          </form>

        ) : (
          <form className="login-form" onSubmit={handleRegister}>
            <h2>Create Account</h2>
            {formErrors.general && (
              <div style={{ color: "#d4441f", marginBottom: "1rem", fontSize: "0.9rem", textAlign: "center" }}>
                {formErrors.general}
              </div>
            )}
            <div className="form-group">
              <label>Username</label>
              <input
                type="text"
                placeholder="Enter username"
                value={registerForm.username}
                onChange={(event) => {
                  setRegisterForm((prev) => ({
                    ...prev,
                    username: event.target.value,
                  }));
                  setFormErrors((prev) => ({ ...prev, username: "", general: "" }));
                }}
              />
              {formErrors.username && <span style={{ color: "#d4441f", fontSize: "12px", marginTop: "4px", display: "block" }}>{formErrors.username}</span>}
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Enter password"
                value={registerForm.password}
                onChange={(event) => {
                  setRegisterForm((prev) => ({
                    ...prev,
                    password: event.target.value,
                  }));
                  setFormErrors((prev) => ({ ...prev, password: "", general: "" }));
                }}
              />
              {formErrors.password && <span style={{ color: "#d4441f", fontSize: "12px", marginTop: "4px", display: "block" }}>{formErrors.password}</span>}
            </div>
            <button type="submit" className="login-btn" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Sign Up"}
            </button>
            <button
              type="button"
              className="register-link"
              onClick={() => {
                setShowRegister(false);
                setFormErrors({});
              }}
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
