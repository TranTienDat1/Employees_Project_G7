import React from "react";
import "./ConfirmModal.css";

const ConfirmModal = ({ show, title, message, onConfirm, onCancel, confirmText = "Xác nhận", cancelText = "Hủy bỏ", type = "danger" }) => {
  if (!show) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content animate-pop" style={{ maxWidth: "400px" }}>
        <div className="modal-header">
          <h3>{title}</h3>
          <button className="close-btn" onClick={onCancel}>&times;</button>
        </div>
        <div className="modal-body">
          <p style={{ textAlign: "center", fontSize: "1.1rem", padding: "1rem 0" }}>{message}</p>
        </div>
        <div className="modal-footer" style={{ justifyContent: "center", gap: "1rem" }}>
          <button className="btn-secondary" onClick={onCancel}>
            {cancelText}
          </button>
          <button 
            className={type === "danger" ? "btn-delete" : "btn-primary"} 
            onClick={onConfirm}
            style={{ padding: "0.6rem 2rem" }}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
