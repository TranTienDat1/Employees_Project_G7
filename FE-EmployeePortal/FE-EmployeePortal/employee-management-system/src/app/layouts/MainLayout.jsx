import { useState } from "react";
import { Link } from "react-router-dom";
import "./MainLayout.css";

function MainLayout({
  children,
  currentUser,
  onLogout,
  selectedMonth,
  onMonthChange,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const canManageEmployees =
    currentUser?.Role === "admin" || currentUser?.Role === "manager";
  const canManageDepartments =
    currentUser?.Role === "admin" || currentUser?.Role === "manager";
  const canManageAccounts = currentUser?.Role === "admin";

  const menuItems = [
    { label: "Dashboard", path: "/", icon: "📊", show: true },
    { label: "Employees", path: "/employees", icon: "👥", show: true },
    {
      label: "Departments",
      path: "/departments",
      icon: "🏢",
      show: canManageDepartments,
    },
    {
      label: "Attendance",
      path: "/attendance",
      icon: "✓",
      show: canManageEmployees,
    },
    { label: "Salary", path: "/salary", icon: "💰", show: true },
    { label: "Contracts", path: "/contracts", icon: "📄", show: true },
    {
      label: "Accounts",
      path: "/accounts",
      icon: "🔐",
      show: canManageAccounts,
    },
  ];

  const visibleItems = menuItems.filter((item) => item.show);

  return (
    <div className="layout-container">
      <header className="layout-header">
        <div className="header-content">
          <button
            className="sidebar-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            ☰
          </button>
          <h1 className="header-title">Employee Management System</h1>
          {selectedMonth && onMonthChange && (
            <div className="header-month">
              <label>Month: </label>
              <input
                type="month"
                value={selectedMonth?.slice(0, 7)}
                onChange={(e) => {
                  const [year, month] = e.target.value.split("-");
                  onMonthChange(`${year}-${month}-01`);
                }}
              />
            </div>
          )}
          <div className="header-user">
            <span className="user-badge">{currentUser?.Username}</span>
            <span className="user-role">({currentUser?.Role})</span>
            <button className="logout-btn" onClick={onLogout}>
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="layout-body">
        <aside className={`layout-sidebar ${sidebarOpen ? "open" : "closed"}`}>
          <nav className="sidebar-nav">
            {visibleItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className="nav-link"
                onClick={() => {
                  if (window.innerWidth < 768) {
                    setSidebarOpen(false);
                  }
                }}
              >
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
              </Link>
            ))}
          </nav>
        </aside>

        <main className="layout-main">{children}</main>
      </div>
    </div>
  );
}

export default MainLayout;
