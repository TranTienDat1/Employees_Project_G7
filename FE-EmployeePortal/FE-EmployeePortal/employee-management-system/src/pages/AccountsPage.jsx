import DataTable from "../components/DataTable";
import "./page-common.css";

function AccountsPage({ accounts, setAccounts, canManage }) {
  const handleDeleteAccount = (accountId) => {
    if (!canManage) return;
    setAccounts((prev) => prev.filter((item) => item.AccountID !== accountId));
  };

  const columns = [
    { key: "AccountID", label: "ID" },
    { key: "Username", label: "Username" },
    { key: "Role", label: "Role" },
    { key: "EmployeeID", label: "Employee ID" },
    ...(canManage
      ? [
          {
            key: "actions",
            label: "Actions",
            render: (row) => (
              <div className="action-cell">
                <div className="action-buttons">
                  <button
                    type="button"
                    onClick={() => handleDeleteAccount(row.AccountID)}
                    className="btn-delete"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ),
          },
        ]
      : []),
  ];

  const accountRows = accounts.map((acc) => ({
    ...acc,
    id: acc.AccountID,
  }));

  return (
    <div className="generic-page">
      <div className="page-header">
        <h1>System Account Management</h1>
      </div>

      <div className="page-content">
        <div className="table-section">
          <p style={{ color: "#7c6547", margin: "0 0 1rem" }}>
            List of all accounts in the system (admin only for management)
          </p>
          <DataTable columns={columns} rows={accountRows} />
        </div>
      </div>
    </div>
  );
}

export default AccountsPage;
