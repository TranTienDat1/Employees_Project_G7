import { useMemo, useState } from "react";
import "./AlertsPage.css";

function AlertsPage({ alerts = [] }) {
  const [filter, setFilter] = useState("All");

  const filtered = useMemo(
    () => alerts.filter((item) => (filter === "All" ? true : item.Severity === filter)),
    [alerts, filter]
  );

  const stats = useMemo(() => {
    return {
      Critical: alerts.filter(a => a.Severity === "Critical").length,
      Warning: alerts.filter(a => a.Severity === "Warning").length,
      Info: alerts.filter(a => a.Severity === "Info").length,
    };
  }, [alerts]);

  return (
    <div className="alerts-page animate-fade-in">
      <header className="page-header">
        <div className="header-info">
          <h1>Trung tâm cảnh báo</h1>
          <p className="muted-text">Theo dõi các sự cố và thông báo quan trọng từ hệ thống</p>
        </div>
      </header>

      <div className="alerts-stats-grid">
        <div className={`stat-card critical ${filter === 'Critical' ? 'active' : ''}`} onClick={() => setFilter('Critical')}>
          <span className="stat-icon">🚨</span>
          <div className="stat-info">
            <span className="stat-label">Nghiêm trọng</span>
            <span className="stat-value">{stats.Critical}</span>
          </div>
        </div>
        <div className={`stat-card warning ${filter === 'Warning' ? 'active' : ''}`} onClick={() => setFilter('Warning')}>
          <span className="stat-icon">⚠️</span>
          <div className="stat-info">
            <span className="stat-label">Cảnh báo</span>
            <span className="stat-value">{stats.Warning}</span>
          </div>
        </div>
        <div className={`stat-card info ${filter === 'Info' ? 'active' : ''}`} onClick={() => setFilter('Info')}>
          <span className="stat-icon">ℹ️</span>
          <div className="stat-info">
            <span className="stat-label">Thông tin</span>
            <span className="stat-value">{stats.Info}</span>
          </div>
        </div>
        <div className={`stat-card all ${filter === 'All' ? 'active' : ''}`} onClick={() => setFilter('All')}>
          <span className="stat-icon">📋</span>
          <div className="stat-info">
            <span className="stat-label">Tất cả</span>
            <span className="stat-value">{alerts.length}</span>
          </div>
        </div>
      </div>

      <div className="alerts-list">
        {filtered.length > 0 ? (
          filtered.map((alert, idx) => (
            <div key={idx} className={`alert-item-card ${alert.Severity?.toLowerCase()}`}>
              <div className="alert-severity-indicator"></div>
              <div className="alert-content">
                <div className="alert-header">
                  <span className="alert-category">{alert.Category}</span>
                  <span className="alert-employee">{alert.EmployeeName}</span>
                </div>
                <h3 className="alert-message">{alert.Message}</h3>
                <p className="alert-detail">{alert.Detail}</p>
              </div>
              <div className="alert-time">Vừa xong</div>
            </div>
          ))
        ) : (
          <div className="empty-alerts">
            <div className="empty-icon">🎉</div>
            <h3>Hệ thống ổn định</h3>
            <p>Không có cảnh báo nào trong danh mục này.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default AlertsPage;
