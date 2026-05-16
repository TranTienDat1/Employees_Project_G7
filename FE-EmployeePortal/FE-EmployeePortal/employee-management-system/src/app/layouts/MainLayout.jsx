import { useState } from "react";
import { NavLink } from "react-router-dom";
import "./MainLayout.css";

function MainLayout({
  children,
  currentUser,
  onLogout,
  selectedMonth,
  onMonthChange,
  alerts = [],
  onRefresh,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const canManageEmployees =
    currentUser?.RoleName === "Admin" || currentUser?.RoleName === "HR Manager";
  const canManageDepartments =
    currentUser?.RoleName === "Admin" || currentUser?.RoleName === "HR Manager";
  const canManagePayroll =
    currentUser?.RoleName === "Admin" || currentUser?.RoleName === "Payroll Manager";
  const canManageAccounts = currentUser?.RoleName === "Admin";
  const canViewReports =
    currentUser?.RoleName === "Admin" ||
    currentUser?.RoleName === "HR Manager" ||
    currentUser?.RoleName === "Payroll Manager";

  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefreshClick = async () => {
    if (onRefresh) {
      setIsRefreshing(true);
      await onRefresh();
      setTimeout(() => setIsRefreshing(false), 800); // Animation duration
    }
  };

  const menuItems = [
    { label: "Dashboard", path: "/", icon: "D", show: true },
    {
      label: "Employees",
      path: "/employees",
      icon: "E",
      show: canManageEmployees || canManagePayroll,
    },
    {
      label: "Departments",
      path: "/departments",
      icon: "O",
      show: canManageDepartments,
    },
    {
      label: "Attendance",
      path: "/attendance",
      icon: "A",
      show: true, // Visible for all, but content will be filtered
    },
    {
      label: "Payroll",
      path: "/salary",
      icon: "$",
      show: true, // Visible for all, but content will be filtered
    },
    { label: "Reports", path: "/reports", icon: "R", show: canViewReports },
    { label: "Alerts", path: "/alerts", icon: "!", show: true },
    { label: "Profile", path: "/profile", icon: "U", show: true },

    {
      label: "Accounts",
      path: "/accounts",
      icon: "K",
      show: canManageAccounts,
    },
  ];

  const visibleItems = menuItems.filter((item) => item.show);

  return (
    <div className="layout-container">
      <header className="layout-header">
        <div className="header-content">
          <div className="header-left">
            <button
              className={`sidebar-toggle ${sidebarOpen ? 'open' : ''}`}
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <span className="bar"></span>
              <span className="bar"></span>
              <span className="bar"></span>
            </button>
            <h1 className="header-title">Employee Portal</h1>
          </div>
          <div className="header-right">
            <button 
              className={`refresh-btn ${isRefreshing ? 'spinning' : ''}`}
              onClick={handleRefreshClick}
              title="Làm mới dữ liệu"
            >
              🔄
            </button>

            {selectedMonth && onMonthChange && (
              <div className="header-month">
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

            <NavLink to="/alerts" className="notification-bell-container">
              <span className="bell-icon">🔔</span>
              {alerts.length > 0 && (
                <span className="notification-badge">{alerts.length}</span>
              )}
            </NavLink>

            <div className="account-container">
              <button
                className={`account-trigger ${accountMenuOpen ? 'active' : ''}`}
                onClick={() => setAccountMenuOpen(!accountMenuOpen)}
              >
                <div className="avatar-circle">
                  {currentUser?.Username?.charAt(0).toUpperCase()}
                </div>
                <div className="account-info">
                  <span className="account-name">{currentUser?.Username}</span>
                  <span className="account-role">{currentUser?.RoleName}</span>
                </div>
                <span className="chevron-icon">▼</span>
              </button>

              {accountMenuOpen && (
                <div className="account-dropdown animate-pop">
                  <div className="dropdown-header">
                    <strong>{currentUser?.Username}</strong>
                    <span>{currentUser?.RoleName}</span>
                  </div>
                  <hr />
                  <NavLink to="/profile" className="dropdown-item" onClick={() => setAccountMenuOpen(false)}>
                    👤 Hồ sơ cá nhân
                  </NavLink>
                  <button className="dropdown-item logout" onClick={onLogout}>
                    🚪 Đăng xuất
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="layout-body">
        <aside className={`layout-sidebar ${sidebarOpen ? "open" : "closed"}`}>
          <nav className="sidebar-nav">
            {visibleItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className="nav-link"
                end
                onClick={() => {
                  if (window.innerWidth < 768) {
                    setSidebarOpen(false);
                  }
                }}
              >
                <span className="nav-label">{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className="layout-main">{children}</main>
      </div>
    </div>
  );
}

export default MainLayout;
