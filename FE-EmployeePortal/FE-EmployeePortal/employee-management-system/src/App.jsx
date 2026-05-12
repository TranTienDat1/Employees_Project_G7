import { useEffect, useMemo, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import "./App.css";
import {
  createDepartment,
  createEmployee,
  createSalary,
  deleteDepartmentApi,
  deleteEmployeeApi,
  deleteSalaryApi,
  fetchBootstrapData,
  loginAccount,
  registerAccount,
  updateDepartment,
  updateEmployee,
  updateSalary,
  upsertAttendance,
} from "./api/payrollApi";
import MainLayout from "./app/layouts/MainLayout";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import EmployeesPage from "./pages/EmployeesPage";
import DepartmentsPage from "./pages/DepartmentsPage";
import AttendancePage from "./pages/AttendancePage";
import SalaryPage from "./pages/SalaryPage";
import ContractsPage from "./pages/ContractsPage";
import AccountsPage from "./pages/AccountsPage";

const NOW = new Date().toISOString().slice(0, 19).replace("T", " ");

const initialAccounts = [
  {
    AccountID: 1,
    Username: "admin",
    Password: "123456",
    Role: "admin",
    RoleName: "Admin",
    EmployeeID: null,
  },
  {
    AccountID: 2,
    Username: "hrmanager",
    Password: "123456",
    Role: "manager",
    RoleName: "HR Manager",
    EmployeeID: 1,
  },
  {
    AccountID: 3,
    Username: "staff",
    Password: "123456",
    Role: "employee",
    RoleName: "Employee",
    EmployeeID: 2,
  },
  {
    AccountID: 4,
    Username: "payrollmanager",
    Password: "123456",
    Role: "manager",
    RoleName: "Payroll Manager",
    EmployeeID: 3,
  },
];

const createInitialContracts = (employeesData) =>
  employeesData.map((employee, index) => ({
    ContractID: index + 1,
    EmployeeID: employee.EmployeeID,
    ContractType: "Fixed-term",
    StartDate: "2024-01-01",
    EndDate: "2026-12-31",
    CreatedAt: NOW,
  }));

const normalizeText = (value) =>
  String(value ?? "")
    .toLowerCase()
    .trim();

const dateInputToMonth = (value) => {
  if (!value) return "";
  return `${value.slice(0, 7)}-01`;
};

const buildEnrichedEmployees = (employeeRows, departmentRows, positionRows) => {
  const departmentMap = new Map(
    departmentRows.map((item) => [item.DepartmentID, item.DepartmentName]),
  );
  const positionMap = new Map(
    positionRows.map((item) => [item.PositionID, item.PositionName]),
  );

  return employeeRows.map((employee) => ({
    ...employee,
    DepartmentName: departmentMap.get(employee.DepartmentID) ?? "N/A",
    PositionName: positionMap.get(employee.PositionID) ?? "N/A",
  }));
};

const getNextId = (rows, idKey) =>
  rows.length ? Math.max(...rows.map((row) => Number(row[idKey]) || 0)) + 1 : 1;

const computeContractStatus = (endDate) => {
  if (!endDate) return "Not specified";
  const today = new Date();
  const end = new Date(endDate);
  const diffDays = Math.ceil((end - today) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return "Expired";
  if (diffDays <= 45) return "Expiring soon";
  return "Active";
};

function App() {
  const [accounts, setAccounts] = useState(initialAccounts);
  const [currentUser, setCurrentUser] = useState(null);
  const [showLogin, setShowLogin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [departmentRows, setDepartmentRows] = useState([]);
  const [positionRows, setPositionRows] = useState([]);
  const [employeeRows, setEmployeeRows] = useState([]);
  const [attendanceRows, setAttendanceRows] = useState([]);
  const [attendanceLogs, setAttendanceLogs] = useState([]);
  const [salaryRows, setSalaryRows] = useState([]);
  const [contractRows, setContractRows] = useState([]);

  const [employeeForm, setEmployeeForm] = useState({
    FullName: "",
    DepartmentID: 1,
    PositionID: 1,
    Status: "Active",
  });
  const [editingEmployeeId, setEditingEmployeeId] = useState(null);
  const [employeeSearch, setEmployeeSearch] = useState({
    id: "",
    name: "",
    department: "",
    position: "",
  });

  const [departmentForm, setDepartmentForm] = useState({ DepartmentName: "" });
  const [editingDepartmentId, setEditingDepartmentId] = useState(null);
  const [assignForm, setAssignForm] = useState({
    EmployeeID: 1,
    DepartmentID: 1,
  });

  const [selectedMonth, setSelectedMonth] = useState("2024-10-01");
  const [attendanceLogForm, setAttendanceLogForm] = useState({
    EmployeeID: 1,
    date: "2024-10-12",
    checkIn: "08:30",
    checkOut: "17:30",
  });

  const [salaryForm, setSalaryForm] = useState({
    EmployeeID: 1,
    SalaryMonth: "2024-10-01",
    BaseSalary: 10000000,
    Bonus: 0,
    Deductions: 0,
  });
  const [editingSalaryId, setEditingSalaryId] = useState(null);

  const [contractForm, setContractForm] = useState({
    EmployeeID: 1,
    ContractType: "Fixed-term",
    StartDate: "2024-01-01",
    EndDate: "2026-12-31",
  });
  const [editingContractId, setEditingContractId] = useState(null);

  const canManageEmployees =
    currentUser?.Role === "admin" || currentUser?.Role === "HR Manager";
  const canManageDepartments =
    currentUser?.Role === "admin" || currentUser?.Role === "HR Manager";
  const canManagePayroll =
    currentUser?.Role === "admin" || currentUser?.Role === "Payroll Manager";
  const canManageAccounts = currentUser?.Role === "admin";

  useEffect(() => {
    const savedUser = localStorage.getItem("currentUser");
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch {}
    }
  }, []);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await fetchBootstrapData();
        setDepartmentRows(data.departments ?? []);
        setPositionRows(data.positions ?? []);
        setEmployeeRows(data.employees ?? []);
        setAttendanceRows(data.attendance ?? []);
        setSalaryRows(data.salaries ?? []);
        setLoadError("");
      } catch (error) {
        setLoadError("Cannot load data from backend API.");
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  useEffect(() => {
    if (employeeRows.length > 0 && contractRows.length === 0) {
      setContractRows(createInitialContracts(employeeRows));
    }
  }, [employeeRows, contractRows.length]);

  useEffect(() => {
    const defaultDepartmentId = departmentRows[0]?.DepartmentID ?? 1;
    const defaultPositionId = positionRows[0]?.PositionID ?? 1;
    const defaultEmployeeId = employeeRows[0]?.EmployeeID ?? 1;

    setEmployeeForm((prev) => ({
      ...prev,
      DepartmentID: defaultDepartmentId,
      PositionID: defaultPositionId,
    }));

    setAssignForm((prev) => ({
      ...prev,
      EmployeeID: defaultEmployeeId,
      DepartmentID: defaultDepartmentId,
    }));

    setAttendanceLogForm((prev) => ({
      ...prev,
      EmployeeID: defaultEmployeeId,
    }));

    setSalaryForm((prev) => ({
      ...prev,
      EmployeeID: defaultEmployeeId,
    }));

    setContractForm((prev) => ({
      ...prev,
      EmployeeID: defaultEmployeeId,
    }));
  }, [departmentRows, positionRows, employeeRows]);

  const enrichedEmployees = useMemo(
    () => buildEnrichedEmployees(employeeRows, departmentRows, positionRows),
    [employeeRows, departmentRows, positionRows],
  );

  const employeeMap = useMemo(
    () => new Map(enrichedEmployees.map((item) => [item.EmployeeID, item])),
    [enrichedEmployees],
  );

  const payrollByMonth = useMemo(() => {
    return salaryRows
      .filter((item) => item.SalaryMonth === selectedMonth)
      .map((item) => ({
        ...item,
        FullName: employeeMap.get(item.EmployeeID)?.FullName ?? "N/A",
      }));
  }, [salaryRows, selectedMonth, employeeMap]);

  const handleEmployeeSubmit = async (event) => {
    event.preventDefault();
    if (!canManageEmployees) return;

    if (!employeeForm.FullName.trim()) return;

    const payload = {
      FullName: employeeForm.FullName.trim(),
      DepartmentID: Number(employeeForm.DepartmentID),
      PositionID: Number(employeeForm.PositionID),
      Status: employeeForm.Status,
    };

    if (editingEmployeeId) {
      const updated = await updateEmployee(editingEmployeeId, payload);
      setEmployeeRows((prev) =>
        prev.map((item) =>
          item.EmployeeID === editingEmployeeId ? updated : item,
        ),
      );
      setEditingEmployeeId(null);
    } else {
      const created = await createEmployee(payload);
      setEmployeeRows((prev) => [...prev, created]);
      setContractRows((prev) => [
        ...prev,
        {
          ContractID: getNextId(prev, "ContractID"),
          EmployeeID: created.EmployeeID,
          ContractType: "Probation",
          StartDate: "2026-01-01",
          EndDate: "2026-06-30",
          CreatedAt: NOW,
        },
      ]);
    }

    setEmployeeForm({
      FullName: "",
      DepartmentID: departmentRows[0]?.DepartmentID ?? 1,
      PositionID: positionRows[0]?.PositionID ?? 1,
      Status: "Active",
    });
  };

  const startEditEmployee = (employee) => {
    setEditingEmployeeId(employee.EmployeeID);
    setEmployeeForm({
      FullName: employee.FullName,
      DepartmentID: employee.DepartmentID,
      PositionID: employee.PositionID,
      Status: employee.Status,
    });
  };

  const deleteEmployee = async (employeeId) => {
    if (!canManageEmployees) return;
    await deleteEmployeeApi(employeeId);
    setEmployeeRows((prev) =>
      prev.filter((item) => item.EmployeeID !== employeeId),
    );
    setAttendanceRows((prev) =>
      prev.filter((item) => item.EmployeeID !== employeeId),
    );
    setAttendanceLogs((prev) =>
      prev.filter((item) => item.EmployeeID !== employeeId),
    );
    setSalaryRows((prev) =>
      prev.filter((item) => item.EmployeeID !== employeeId),
    );
    setContractRows((prev) =>
      prev.filter((item) => item.EmployeeID !== employeeId),
    );
    setAccounts((prev) =>
      prev.filter((item) => item.EmployeeID !== employeeId),
    );
  };

  const handleDepartmentSubmit = async (event) => {
    event.preventDefault();
    if (!canManageDepartments) return;
    if (!departmentForm.DepartmentName.trim()) return;

    if (editingDepartmentId) {
      const updated = await updateDepartment(editingDepartmentId, {
        DepartmentName: departmentForm.DepartmentName.trim(),
      });
      setDepartmentRows((prev) =>
        prev.map((item) =>
          item.DepartmentID === editingDepartmentId ? updated : item,
        ),
      );
      setEditingDepartmentId(null);
    } else {
      const created = await createDepartment({
        DepartmentName: departmentForm.DepartmentName.trim(),
      });
      setDepartmentRows((prev) => [...prev, created]);
    }

    setDepartmentForm({ DepartmentName: "" });
  };

  const deleteDepartment = async (departmentId) => {
    if (!canManageDepartments) return;
    const hasEmployees = employeeRows.some(
      (item) => item.DepartmentID === Number(departmentId),
    );
    if (hasEmployees) {
      window.alert("Cannot delete a department that still has employees.");
      return;
    }
    await deleteDepartmentApi(departmentId);
    setDepartmentRows((prev) =>
      prev.filter((item) => item.DepartmentID !== Number(departmentId)),
    );
  };

  const assignDepartment = async (event) => {
    event.preventDefault();
    if (!canManageDepartments) return;

    const target = employeeRows.find(
      (item) => item.EmployeeID === Number(assignForm.EmployeeID),
    );
    if (!target) return;

    const updated = await updateEmployee(target.EmployeeID, {
      FullName: target.FullName,
      DepartmentID: Number(assignForm.DepartmentID),
      PositionID: target.PositionID,
      Status: target.Status,
    });

    setEmployeeRows((prev) =>
      prev.map((item) =>
        item.EmployeeID === Number(assignForm.EmployeeID) ? updated : item,
      ),
    );
  };

  const handleAttendanceLogSubmit = async (event) => {
    event.preventDefault();
    if (!canManageEmployees) return;

    if (
      !attendanceLogForm.date ||
      !attendanceLogForm.checkIn ||
      !attendanceLogForm.checkOut
    )
      return;

    const month = dateInputToMonth(attendanceLogForm.date);
    const employeeId = Number(attendanceLogForm.EmployeeID);

    const workHours =
      (new Date(`${attendanceLogForm.date}T${attendanceLogForm.checkOut}`) -
        new Date(`${attendanceLogForm.date}T${attendanceLogForm.checkIn}`)) /
      3600000;
    const isWorked = workHours >= 4 ? 1 : 0;

    setAttendanceLogs((prev) => [
      {
        LogID: getNextId(prev, "LogID"),
        EmployeeID: employeeId,
        WorkDate: attendanceLogForm.date,
        CheckIn: attendanceLogForm.checkIn,
        CheckOut: attendanceLogForm.checkOut,
        WorkHours: Number(workHours.toFixed(2)),
        AttendanceMonth: month,
      },
      ...prev,
    ]);

    const found = attendanceRows.find(
      (item) =>
        item.EmployeeID === employeeId && item.AttendanceMonth === month,
    );

    const nextAttendance = {
      EmployeeID: employeeId,
      AttendanceMonth: month,
      WorkDays: found ? Math.max(found.WorkDays + isWorked, 0) : isWorked,
      AbsentDays: found
        ? Math.max(found.AbsentDays - isWorked, 0)
        : Math.max(26 - isWorked, 0),
      LeaveDays: found?.LeaveDays ?? 0,
    };

    const saved = await upsertAttendance(nextAttendance);

    setAttendanceRows((prev) => {
      const existed = prev.some(
        (item) => item.AttendanceID === saved.AttendanceID,
      );
      if (existed) {
        return prev.map((item) =>
          item.AttendanceID === saved.AttendanceID ? saved : item,
        );
      }

      return [...prev, saved];
    });
  };

  const handleSalarySubmit = async (event) => {
    event.preventDefault();
    if (!canManagePayroll) return;

    const salaryPayload = {
      EmployeeID: Number(salaryForm.EmployeeID),
      SalaryMonth: salaryForm.SalaryMonth,
      BaseSalary: Number(salaryForm.BaseSalary),
      Bonus: Number(salaryForm.Bonus),
      Deductions: Number(salaryForm.Deductions),
    };
    if (editingSalaryId) {
      const updated = await updateSalary(editingSalaryId, salaryPayload);
      setSalaryRows((prev) =>
        prev.map((item) =>
          item.SalaryID === editingSalaryId ? updated : item,
        ),
      );
      setEditingSalaryId(null);
    } else {
      const created = await createSalary(salaryPayload);
      setSalaryRows((prev) => [...prev, created]);
    }

    setSalaryForm({
      EmployeeID: employeeRows[0]?.EmployeeID ?? 1,
      SalaryMonth: "2024-10-01",
      BaseSalary: 10000000,
      Bonus: 0,
      Deductions: 0,
    });
  };

  const handleSalaryDelete = async (salaryId) => {
    if (!canManagePayroll) return;
    await deleteSalaryApi(salaryId);
    setSalaryRows((prev) => prev.filter((item) => item.SalaryID !== salaryId));
  };

  const autoGeneratePayroll = async () => {
    if (!canManagePayroll) return;

    const existedKeys = new Set(
      salaryRows.map((item) => `${item.EmployeeID}-${item.SalaryMonth}`),
    );

    const payloads = [];
    enrichedEmployees.forEach((employee) => {
      const key = `${employee.EmployeeID}-${selectedMonth}`;
      if (existedKeys.has(key)) return;

      const att = attendanceRows.find(
        (item) =>
          item.EmployeeID === employee.EmployeeID &&
          item.AttendanceMonth === selectedMonth,
      );
      const workDays = att?.WorkDays ?? 22;
      const absentDays = att?.AbsentDays ?? 0;
      const base = 9000000;
      const bonus = workDays >= 24 ? 700000 : 300000;
      const deductions = absentDays * 200000;

      payloads.push({
        EmployeeID: employee.EmployeeID,
        SalaryMonth: selectedMonth,
        BaseSalary: base,
        Bonus: bonus,
        Deductions: deductions,
      });
    });

    if (payloads.length === 0) return;

    const createdRows = await Promise.all(
      payloads.map((payload) => createSalary(payload)),
    );
    setSalaryRows((prev) => [...prev, ...createdRows]);
  };

  const handleContractSubmit = (event) => {
    event.preventDefault();
    if (!canManageEmployees) return;

    const payload = {
      EmployeeID: Number(contractForm.EmployeeID),
      ContractType: contractForm.ContractType,
      StartDate: contractForm.StartDate,
      EndDate: contractForm.EndDate,
    };

    if (editingContractId) {
      setContractRows((prev) =>
        prev.map((item) =>
          item.ContractID === editingContractId
            ? { ...item, ...payload, CreatedAt: NOW }
            : item,
        ),
      );
      setEditingContractId(null);
    } else {
      setContractRows((prev) => [
        ...prev,
        {
          ContractID: getNextId(prev, "ContractID"),
          ...payload,
          CreatedAt: NOW,
        },
      ]);
    }

    setContractForm({
      EmployeeID: employeeRows[0]?.EmployeeID ?? 1,
      ContractType: "Fixed-term",
      StartDate: "2024-01-01",
      EndDate: "2026-12-31",
    });
  };

  const handleContractDelete = (contractId) => {
    if (!canManageEmployees) return;
    setContractRows((prev) =>
      prev.filter((item) => item.ContractID !== contractId),
    );
  };

  const handleLogin = async (credentials) => {
    const result = await loginAccount(credentials);
    const account = {
      AccountID: result.UserID,
      Username: result.Username,
      Role: result.Role,
      RoleName: result.RoleName,
      EmployeeID: result.EmployeeID,
    };
    setCurrentUser(account);
    localStorage.setItem("currentUser", JSON.stringify(account));
    localStorage.setItem("accessToken", result.access_token);
  };

  const handleRegister = async (formData) => {
    const result = await registerAccount(formData);
    const newAccount = {
      AccountID: result.UserID,
      Username: result.Username,
      Role: result.Role,
      RoleName: result.RoleName,
      EmployeeID: result.EmployeeID,
    };

    setAccounts((prev) => [...prev, newAccount]);
    setCurrentUser(newAccount);
    localStorage.setItem("currentUser", JSON.stringify(newAccount));
    localStorage.setItem("accessToken", result.access_token);
    return true;
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("currentUser");
    localStorage.removeItem("accessToken");
  };

  const handleAssignAccount = async (accountId, employeeId, roleName) => {
    if (!canManageAccounts) return;

    try {
      const token = localStorage.getItem("accessToken");
      // Gọi API Backend vừa tạo
      const response = await fetch(`http://localhost:8000/auth/users/${accountId}/assign`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          employee_id: employeeId ? Number(employeeId) : null,
          role_name: roleName || null,
        }),
      });

      if (!response.ok) throw new Error("Failed to update account on Backend");

    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.AccountID === accountId) {
          return {
            ...acc,
            EmployeeID: employeeId ? Number(employeeId) : acc.EmployeeID,
            RoleName: roleName ? roleName : acc.RoleName,
            Role: roleName ? (roleName === "Admin" ? "admin" : roleName.includes("Manager") ? "manager" : "employee") : acc.Role,
          };
        }
        return acc;
      })
    );
      alert("Account updated successfully!");
    } catch (error) {
      console.error(error);
      alert("Error saving account! Check if the Backend server is running.");
    }
  };

  const exportPayrollExcel = () => {
    const excelRows = payrollByMonth.map((item) => ({
      EmployeeID: item.EmployeeID,
      EmployeeName: item.FullName,
      Month: item.SalaryMonth,
      BaseSalary: item.BaseSalary,
      Bonus: item.Bonus,
      Deductions: item.Deductions,
      NetSalary: item.NetSalary,
    }));

    const workbook = XLSX.utils.book_new();
    const sheet = XLSX.utils.json_to_sheet(excelRows);
    XLSX.utils.book_append_sheet(workbook, sheet, "Payroll");
    XLSX.writeFile(workbook, `payroll_${selectedMonth}.xlsx`);
  };

  const exportPayrollPdf = () => {
    const doc = new jsPDF();
    autoTable(doc, {
      head: [
        [
          "ID",
          "Employee",
          "Month",
          "Base Salary",
          "Bonus",
          "Deductions",
          "Net Salary",
        ],
      ],
      body: payrollByMonth.map((item) => [
        item.EmployeeID,
        item.FullName,
        item.SalaryMonth,
        item.BaseSalary,
        item.Bonus,
        item.Deductions,
        item.NetSalary,
      ]),
    });
    doc.save(`payroll_${selectedMonth}.pdf`);
  };

  if (isLoading) {
    return (
      <div style={{ padding: "2rem", fontFamily: "system-ui" }}>
        Loading data from backend...
      </div>
    );
  }

  if (loadError) {
    return (
      <div
        style={{ padding: "2rem", color: "#b42318", fontFamily: "system-ui" }}
      >
        {loadError}
      </div>
    );
  }

  if (!currentUser && !showLogin) {
    return (
      <LandingPage
        onSignIn={() => setShowLogin(true)}
        onSignUp={() => setShowLogin(true)}
      />
    );
  }

  if (!currentUser) {
    return (
      <LoginPage
        accounts={accounts}
        onLogin={handleLogin}
        onRegister={handleRegister}
        onBack={() => setShowLogin(false)}
        enrichedEmployees={enrichedEmployees}
      />
    );
  }

  return (
    <BrowserRouter>
      <MainLayout
        currentUser={currentUser}
        onLogout={handleLogout}
        selectedMonth={selectedMonth}
        onMonthChange={setSelectedMonth}
      >
        <Routes>
          <Route
            path="/"
            element={
              <DashboardPage
                employees={employeeRows}
                departments={departmentRows}
                salaries={salaryRows}
                selectedMonth={selectedMonth}
                employeeMap={employeeMap}
                onExportExcel={exportPayrollExcel}
                onExportPdf={exportPayrollPdf}
              />
            }
          />
          <Route
            path="/employees"
            element={
              <EmployeesPage
                employees={employeeRows}
                departments={departmentRows}
                positions={positionRows}
                employeeForm={employeeForm}
                setEmployeeForm={setEmployeeForm}
                employeeSearch={employeeSearch}
                setEmployeeSearch={setEmployeeSearch}
                editingEmployeeId={editingEmployeeId}
                setEditingEmployeeId={setEditingEmployeeId}
                onEmployeeSubmit={handleEmployeeSubmit}
                onEmployeeEdit={startEditEmployee}
                onEmployeeDelete={deleteEmployee}
                canManage={canManageEmployees}
              />
            }
          />
          <Route
            path="/departments"
            element={
              <DepartmentsPage
                departments={departmentRows}
                employees={employeeRows}
                departmentForm={departmentForm}
                setDepartmentForm={setDepartmentForm}
                editingDepartmentId={editingDepartmentId}
                setEditingDepartmentId={setEditingDepartmentId}
                onDepartmentSubmit={handleDepartmentSubmit}
                onDepartmentDelete={deleteDepartment}
                canManage={canManageDepartments}
                assignForm={assignForm}
                setAssignForm={setAssignForm}
                onAssignDepartment={assignDepartment}
              />
            }
          />
          <Route
            path="/attendance"
            element={
              <AttendancePage
                employees={employeeRows}
                attendance={attendanceRows}
                attendanceLogs={attendanceLogs}
                selectedMonth={selectedMonth}
                attendanceLogForm={attendanceLogForm}
                setAttendanceLogForm={setAttendanceLogForm}
                onAttendanceLogSubmit={handleAttendanceLogSubmit}
                canManage={canManageEmployees}
              />
            }
          />
          <Route
            path="/salary"
            element={
              <SalaryPage
                employees={employeeRows}
                salaries={salaryRows}
                setSalaries={setSalaryRows}
                selectedMonth={selectedMonth}
                salaryForm={salaryForm}
                setSalaryForm={setSalaryForm}
                editingSalaryId={editingSalaryId}
                setEditingSalaryId={setEditingSalaryId}
                onSalarySubmit={handleSalarySubmit}
                onSalaryDelete={handleSalaryDelete}
                onAutoGeneratePayroll={autoGeneratePayroll}
                employeeMap={employeeMap}
                canManage={canManagePayroll}
                attendanceData={attendanceRows}
              />
            }
          />
          <Route
            path="/contracts"
            element={
              <ContractsPage
                contracts={contractRows}
                setContracts={setContractRows}
                employees={employeeRows}
                contractForm={contractForm}
                setContractForm={setContractForm}
                editingContractId={editingContractId}
                setEditingContractId={setEditingContractId}
                onContractSubmit={handleContractSubmit}
                onContractDelete={handleContractDelete}
                computeContractStatus={computeContractStatus}
                employeeMap={employeeMap}
                canManage={canManageEmployees}
              />
            }
          />
          <Route
            path="/accounts"
            element={
              <AccountsPage
                accounts={accounts}
                setAccounts={setAccounts}
              employees={employeeRows}
              onAssignAccount={handleAssignAccount}
                canManage={canManageAccounts}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </MainLayout>
    </BrowserRouter>
  );
}

export default App;
