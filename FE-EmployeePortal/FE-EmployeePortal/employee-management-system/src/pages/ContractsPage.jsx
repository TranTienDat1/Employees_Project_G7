import DataTable from "../components/DataTable";
import "./page-common.css";

function ContractsPage({
  employees,
  contracts,
  contractForm,
  setContractForm,
  editingContractId,
  setEditingContractId,
  onContractSubmit,
  onContractDelete,
  computeContractStatus,
  canManage,
}) {
  const enrichedEmployees = employees.map((emp) => ({
    ...emp,
    id: emp.EmployeeID,
  }));

  const contractViewRows = contracts.map((item) => {
    const emp = employees.find((e) => e.EmployeeID === item.EmployeeID);
    return {
      ...item,
      FullName: emp?.FullName ?? "N/A",
      Status: computeContractStatus(item.EndDate),
    };
  });

  const columns = [
    { key: "ContractID", label: "ID" },
    { key: "FullName", label: "Employee" },
    { key: "ContractType", label: "Contract Type" },
    { key: "StartDate", label: "Start Date" },
    { key: "EndDate", label: "End Date" },
    { key: "Status", label: "Status" },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="action-cell">
          <div className="action-buttons">
            <button
              type="button"
              onClick={() => {
                setEditingContractId(row.ContractID);
                setContractForm({
                  EmployeeID: row.EmployeeID,
                  ContractType: row.ContractType,
                  StartDate: row.StartDate,
                  EndDate: row.EndDate,
                });
              }}
              disabled={!canManage}
              className="btn-edit"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => onContractDelete(row.ContractID)}
              disabled={!canManage}
              className="btn-delete"
            >
              Delete
            </button>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="generic-page">
      <div className="page-header">
        <h1>Contract Management</h1>
      </div>

      <div className="page-content">
        <div className="form-section">
          <h2 className="form-title">
            {editingContractId ? "Update Contract" : "Add New Contract"}
          </h2>
          <form className="form-grid" onSubmit={onContractSubmit}>
            <select
              value={contractForm.EmployeeID}
              onChange={(event) =>
                setContractForm((prev) => ({
                  ...prev,
                  EmployeeID: Number(event.target.value),
                }))
              }
              disabled={!canManage}
            >
              {enrichedEmployees.map((item) => (
                <option key={item.EmployeeID} value={item.EmployeeID}>
                  {item.FullName}
                </option>
              ))}
            </select>
            <select
              value={contractForm.ContractType}
              onChange={(event) =>
                setContractForm((prev) => ({
                  ...prev,
                  ContractType: event.target.value,
                }))
              }
              disabled={!canManage}
            >
              <option>Fixed-term</option>
              <option>Indefinite-term</option>
              <option>Probation</option>
            </select>
            <input
              type="date"
              value={contractForm.StartDate}
              onChange={(event) =>
                setContractForm((prev) => ({
                  ...prev,
                  StartDate: event.target.value,
                }))
              }
              disabled={!canManage}
            />
            <input
              type="date"
              value={contractForm.EndDate}
              onChange={(event) =>
                setContractForm((prev) => ({
                  ...prev,
                  EndDate: event.target.value,
                }))
              }
              disabled={!canManage}
            />
            <button type="submit" className="btn-submit" disabled={!canManage}>
              {editingContractId ? "Update" : "Add"}
            </button>
          </form>
        </div>

        <div className="table-section">
          <DataTable columns={columns} rows={contractViewRows} />
        </div>
      </div>
    </div>
  );
}

export default ContractsPage;
