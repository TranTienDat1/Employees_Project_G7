import React, { useState } from "react";
import "./AccountsPage.css";

const AccountsPage = ({ 
  accounts, 
  resetRequests, 
  employees, 
  onAssignAccount, 
  onResetPassword, 
  onDeleteAccount, 
  onCreateAccount,
  canManage 
}) => {
  const [showResetModal, setShowResetModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  
  const [assignForm, setAssignForm] = useState({
    AccountID: "",
    EmployeeID: "",
    RoleName: "Employee"
  });

  const [createForm, setCreateForm] = useState({
    username: "",
    password: "",
    role_name: "Employee",
    employee_id: ""
  });

  const openResetModal = (user) => {
    setSelectedUser(user);
    setNewPassword("123456");
    setShowResetModal(true);
  };

  const handleResetSubmit = () => {
    const userId = selectedUser?.AccountID || selectedUser?.UserID;
    
    if (userId && newPassword) {
      onResetPassword(userId, newPassword);
      setShowResetModal(false);
    }
  };

  const handleDeleteClick = (accountId) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa tài khoản này? Hành động này không thể hoàn tác.")) {
      onDeleteAccount(accountId);
    }
  };

  return (
    <div className="accounts-container">
      <header className="page-header">
        <h1>Quản lý Hệ thống Tài khoản</h1>
        <p className="subtitle">Quản trị viên có quyền cấp phát, đặt lại mật khẩu và thu hồi quyền truy cập.</p>
      </header>

      {/* 1. Reset Requests Section */}
      {canManage && resetRequests.length > 0 && (
        <section className="reset-requests-section">
          <div className="section-title">
            <span className="icon">🔔</span>
            <h2>Yêu cầu cấp lại mật khẩu ({resetRequests.length})</h2>
          </div>
          <div className="requests-grid">
            {resetRequests.map((req) => (
              <div key={req.RequestID} className="request-card">
                <div className="user-info">
                  <span className="username">{req.Username}</span>
                  <span className="time">Yêu cầu: {new Date(req.RequestedAt).toLocaleString()}</span>
                </div>
                <button className="btn-process" onClick={() => openResetModal(req)}>
                  Xử lý ngay
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="management-grid">
        {/* 2. List Section */}
        <section className="accounts-list-section card">
          <div className="section-header">
            <h2>Danh sách Tài khoản</h2>
          </div>
          <div className="table-responsive">
            <table className="modern-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Tên đăng nhập</th>
                  <th>Vai trò</th>
                  <th>Nhân viên liên kết</th>
                  <th className="text-right">Hành động</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((acc) => (
                  <tr key={acc.AccountID}>
                    <td>{acc.AccountID}</td>
                    <td className="font-bold">{acc.Username}</td>
                    <td><span className={`role-badge ${acc.RoleName?.toLowerCase().replace(" ", "-")}`}>{acc.RoleName}</span></td>
                    <td>{acc.EmployeeID ? `ID: ${acc.EmployeeID}` : <span className="muted">Chưa liên kết</span>}</td>
                    <td className="text-right actions">
                      <button className="btn-icon btn-reset" title="Đặt lại mật khẩu" onClick={() => openResetModal(acc)}>🔄</button>
                      <button className="btn-icon btn-delete" title="Xóa tài khoản" onClick={() => handleDeleteClick(acc.AccountID)}>🗑️</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 3. Forms Section */}
        <div className="forms-side">
          {/* Create Form */}
          <section className="create-account-section card">
            <h3>Tạo Tài khoản Mới</h3>
            <div className="form-group">
              <label>Tên đăng nhập</label>
              <input 
                type="text" 
                placeholder="Ví dụ: nhanvien.a" 
                value={createForm.username}
                onChange={(e) => setCreateForm({...createForm, username: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label>Mật khẩu</label>
              <input 
                type="password" 
                placeholder="••••••••" 
                value={createForm.password}
                onChange={(e) => setCreateForm({...createForm, password: e.target.value})}
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Vai trò</label>
                <select 
                  value={createForm.role_name}
                  onChange={(e) => setCreateForm({...createForm, role_name: e.target.value})}
                >
                  <option value="Admin">Admin</option>
                  <option value="HR Manager">HR Manager</option>
                  <option value="Payroll Manager">Payroll Manager</option>
                  <option value="Employee">Employee</option>
                </select>
              </div>
              <div className="form-group">
                <label>Gán Nhân viên (Tùy chọn)</label>
                <select 
                  value={createForm.employee_id}
                  onChange={(e) => setCreateForm({...createForm, employee_id: e.target.value})}
                >
                  <option value="">Không gán</option>
                  {employees.map(emp => (
                    <option key={emp.EmployeeID} value={emp.EmployeeID}>
                      {emp.FullName} (ID: {emp.EmployeeID})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button className="btn-primary full-width" onClick={() => onCreateAccount(createForm)}>Tạo Tài khoản</button>
          </section>

          {/* Assign Form */}
          <section className="assign-account-section card">
            <h3>Liên kết & Phân quyền</h3>
            <div className="form-group">
              <label>Chọn Tài khoản</label>
              <select 
                value={assignForm.AccountID}
                onChange={(e) => setAssignForm({...assignForm, AccountID: e.target.value})}
              >
                <option value="">-- Chọn tài khoản --</option>
                {accounts.map(acc => (
                  <option key={acc.AccountID} value={acc.AccountID}>{acc.Username}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Liên kết Nhân viên</label>
              <select 
                value={assignForm.EmployeeID}
                onChange={(e) => setAssignForm({...assignForm, EmployeeID: e.target.value})}
              >
                <option value="">-- Chọn nhân viên --</option>
                {employees.map(emp => (
                  <option key={emp.EmployeeID} value={emp.EmployeeID}>{emp.FullName}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Đổi Vai trò</label>
              <select 
                value={assignForm.RoleName}
                onChange={(e) => setAssignForm({...assignForm, RoleName: e.target.value})}
              >
                <option value="Admin">Admin</option>
                <option value="HR Manager">HR Manager</option>
                <option value="Payroll Manager">Payroll Manager</option>
                <option value="Employee">Employee</option>
              </select>
            </div>
            <button 
              className="btn-secondary full-width" 
              onClick={() => onAssignAccount(Number(assignForm.AccountID), Number(assignForm.EmployeeID), assignForm.RoleName)}
            >
              Cập nhật Liên kết
            </button>
          </section>
        </div>
      </div>

      {/* RESET PASSWORD MODAL */}
      {showResetModal && (
        <div className="modal-overlay">
          <div className="modal-content card">
            <div className="modal-header">
              <h2>Đặt lại mật khẩu</h2>
              <button className="close-modal" onClick={() => setShowResetModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <p>Bạn đang đặt lại mật khẩu cho tài khoản: <strong>{selectedUser?.Username}</strong></p>
              <div className="form-group">
                <label>Mật khẩu mới</label>
                <input 
                  type="text" 
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  autoFocus
                />
                <small>Hệ thống gợi ý: 123456</small>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-ghost" onClick={() => setShowResetModal(false)}>Hủy bỏ</button>
              <button className="btn-primary" onClick={handleResetSubmit}>Xác nhận Đổi mật khẩu</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccountsPage;
