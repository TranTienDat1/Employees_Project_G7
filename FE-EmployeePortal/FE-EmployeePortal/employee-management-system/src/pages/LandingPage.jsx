import "./LandingPage.css";

function LandingPage({ onSignIn, onSignUp }) {
  return (
    <div className="landing-container">
      <div className="landing-content">
        <div className="landing-hero">
          <h1 className="landing-title">Employee Management System</h1>
          <p className="landing-subtitle">
            A comprehensive solution to manage employees, payroll, and attendance in one place.
          </p>
        </div>

        <div className="landing-features">
          <div className="feature-item">
            <div className="feature-icon">👥</div>
            <h3>Employee Management</h3>
            <p>Store and update employee information efficiently and securely.</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon">🏢</div>
            <h3>Department Management</h3>
            <p>Organize teams and track performance metrics by department.</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon">💰</div>
            <h3>Payroll Management</h3>
            <p>Automatically calculate salaries, bonuses, and deductions accurately.</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon">⏱️</div>
            <h3>Attendance Tracking</h3>
            <p>Record working hours and manage employee attendance history.</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon">📊</div>
            <h3>Reports & Analytics</h3>
            <p>Generate insightful HR reports and visualize payroll data.</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon">🔔</div>
            <h3>System Alerts</h3>
            <p>Receive real-time notifications about critical system events.</p>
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
