import "./LandingPage.css";

function LandingPage({ onSignIn, onSignUp }) {
  return (
    <div className="landing-container">
      <div className="landing-content">
        <div className="landing-hero">
          <h1 className="landing-title">Employee Management System</h1>
          <p className="landing-subtitle">
            Manage employees, payroll, and attendance in one place
          </p>
        </div>

        <div className="landing-features">
          <div className="feature-item">
            <span className="feature-icon">👥</span>
            <h3>Employee Management</h3>
            <p>Store and update employee information efficiently</p>
          </div>
          <div className="feature-item">
            <span className="feature-icon">🏢</span>
            <h3>Department Management</h3>
            <p>Organize teams and track department metrics</p>
          </div>
          <div className="feature-item">
            <span className="feature-icon">💰</span>
            <h3>Payroll Management</h3>
            <p>Calculate salary, bonus, and deductions automatically</p>
          </div>
          <div className="feature-item">
            <span className="feature-icon">✓</span>
            <h3>Attendance Tracking</h3>
            <p>Track work time and attendance history</p>
          </div>
          <div className="feature-item">
            <span className="feature-icon">📄</span>
            <h3>Contract Management</h3>
            <p>Manage employment contracts and related records</p>
          </div>
          <div className="feature-item">
            <span className="feature-icon">📊</span>
            <h3>Reports & Analytics</h3>
            <p>Generate comprehensive HR and payroll reports</p>
          </div>
          <div className="feature-item">
            <span className="feature-icon">🔔</span>
            <h3>System Alerts</h3>
            <p>Real-time notifications for critical system events</p>
          </div>
        </div>

        <div className="landing-buttons">
          <button className="btn-signin" onClick={onSignIn}>
            Sign In
          </button>
          <button className="btn-signup" onClick={onSignUp}>
            Sign Up
          </button>
        </div>
      </div>
    </div>
  );
}

export default LandingPage;
