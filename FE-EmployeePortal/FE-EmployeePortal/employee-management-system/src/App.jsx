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
  fetchAccounts,
  fetchBootstrapData,
  loginAccount,
  registerAccount,
  updateDepartment,
  updateEmployee,
  updateSalary,
  upsertAttendance,
  fetchAlerts,
  resetUserPasswordApi,
  fetchResetRequestsApi,
  deleteAccountApi,
  createAccountApi,
  assignAccountApi,
} from "./api/payrollApi";
import MainLayout from "./app/layouts/MainLayout";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import EmployeesPage from "./pages/EmployeesPage";
import DepartmentsPage from "./pages/DepartmentsPage";
import AttendancePage from "./pages/AttendancePage";
import SalaryPage from "./pages/SalaryPage";
import AccountsPage from "./pages/AccountsPage";
import ReportsPage from "./pages/ReportsPage";
import AlertsPage from "./pages/AlertsPage";

import ProfilePage from "./pages/ProfilePage";
import Toast from "./components/Toast";
import ConfirmModal from "./components/ConfirmModal";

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




function App() {
  const [accounts, setAccounts] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [showLogin, setShowLogin] = useState(false);
  const [isLoading, setIsLoading] = useState(!!localStorage.getItem("currentUser"));
  const [loadError, setLoadError] = useState("");

  const [departmentRows, setDepartmentRows] = useState([]);
  const [positionRows, setPositionRows] = useState([]);
  const [employeeRows, setEmployeeRows] = useState([]);
  const [attendanceRows, setAttendanceRows] = useState([]);
  // attendanceLogs removed because it's not backed by database
  const [salaryRows, setSalaryRows] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [resetRequests, setResetRequests] = useState([]);
  const [notification, setNotification] = useState(null);
  const [confirmConfig, setConfirmConfig] = useState({ show: false, title: "", message: "", onConfirm: null });


  const showNotify = (message, type = "success") => {
    setNotification({ message, type });
  };




  const [employeeForm, setEmployeeForm] = useState({
    FullName: "",
    DepartmentID: 1,
    PositionID: 1,
    Status: "Working",
    Gender: "",
    PhoneNumber: "",
    DividendAmount: 0,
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
  const [attendanceForm, setAttendanceForm] = useState({
    EmployeeID: 1,
    AttendanceMonth: "2024-10",
    WorkDays: 22,
    LeaveDays: 0,
    AbsentDays: 0,
  });

  const [salaryForm, setSalaryForm] = useState({
    EmployeeID: 1,
    SalaryMonth: "2024-10-01",
    BaseSalary: 10000000,
    Bonus: 0,
    Deductions: 0,
  });
  const [editingSalaryId, setEditingSalaryId] = useState(null);
  const [showSalaryForm, setShowSalaryForm] = useState(false);




  const canManageEmployees =
    currentUser?.RoleName === "Admin" || currentUser?.RoleName === "HR Manager";
  const canManageDepartments =
    currentUser?.RoleName === "Admin" || currentUser?.RoleName === "HR Manager";
  const canManagePayroll =
    currentUser?.RoleName === "Admin" || 
    currentUser?.RoleName === "Payroll Manager" ||
    currentUser?.RoleName === "HR Manager";
  const canManageAccounts = currentUser?.RoleName === "Admin";

  useEffect(() => {
    const savedUser = localStorage.getItem("currentUser");
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch {}
    }
  }, []);

  const fetchAllData = async () => {
    setIsLoading(true);
    try {
      const data = await fetchBootstrapData();
      setDepartmentRows(data.departments ?? []);
      setPositionRows(data.positions ?? []);
      setEmployeeRows(data.employees ?? []);
      setAttendanceRows(data.attendance ?? []);
      setSalaryRows(data.salaries ?? []);
      
      const alertsData = await fetchAlerts(selectedMonth.slice(0, 7));
      setAlerts(alertsData ?? []);
      setLoadError("");
    } catch (error) {
      if (error.message.includes("401") || error.message.includes("Authentication required") || error.message.includes("Invalid or expired token")) {
         // Token expired or invalid
         handleLogout();
      } else {
         setLoadError("Cannot load data from backend API.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!currentUser) return;
    fetchAllData();
  }, [currentUser]);

  useEffect(() => {
    if (canManageAccounts) {
      fetchAccounts()
        .then(setAccounts)
        .catch(() => console.error("Failed to load accounts"));
      
      import("./api/payrollApi").then(({ fetchResetRequestsApi }) => {
        fetchResetRequestsApi()
          .then(setResetRequests)
          .catch(() => console.error("Failed to load reset requests"));
      });
    }
  }, [canManageAccounts]);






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

    setAttendanceForm((prev) => ({
      ...prev,
      EmployeeID: defaultEmployeeId,
    }));

    setSalaryForm((prev) => ({
      ...prev,
      EmployeeID: defaultEmployeeId,
    }));

  }, [departmentRows, positionRows, employeeRows]);

  const enrichedEmployees = useMemo(
    () => buildEnrichedEmployees(employeeRows, departmentRows, positionRows),
    [employeeRows, departmentRows, positionRows],
  );

  const employeeMap = useMemo(
    () => new Map(enrichedEmployees.map((item) => [String(item.EmployeeID), item])),
    [enrichedEmployees],
  );

  const payrollByMonth = useMemo(() => {
    const targetMonth = selectedMonth.slice(0, 7);
    return salaryRows
      .filter((item) => item.SalaryMonth?.slice(0, 7) === targetMonth)
      .map((item) => ({
        ...item,
        FullName: employeeMap.get(String(item.EmployeeID))?.FullName ?? "N/A",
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
      Gender: employeeForm.Gender,
      PhoneNumber: employeeForm.PhoneNumber,
      DividendAmount: Number(employeeForm.DividendAmount || 0),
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
    }


    setEmployeeForm({
      FullName: "",
      DepartmentID: departmentRows[0]?.DepartmentID ?? 1,
      PositionID: positionRows[0]?.PositionID ?? 1,
      Status: "Working",
      Gender: "",
      PhoneNumber: "",
      DividendAmount: 0,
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

  const deleteEmployee = (employeeId) => {
    if (!canManageEmployees) return;
    setConfirmConfig({
      show: true,
      title: "Xác nhận xóa nhân viên",
      message: `Bạn có chắc chắn muốn xóa nhân viên ID ${employeeId}? Hành động này không thể hoàn tác.`,
      onConfirm: async () => {
        try {
          await deleteEmployeeApi(employeeId);
          setEmployeeRows((prev) => prev.filter((item) => item.EmployeeID !== employeeId));
          setAttendanceRows((prev) => prev.filter((item) => item.EmployeeID !== employeeId));
          setSalaryRows((prev) => prev.filter((item) => item.EmployeeID !== employeeId));
          setAccounts((prev) => prev.filter((item) => item.EmployeeID !== employeeId));
          showNotify("Nhân viên đã được xóa thành công!", "success");
        } catch (error) {
          const msg = error.response?.data?.detail || error.message;
          showNotify("Lỗi xóa nhân viên: " + msg, "error");
        } finally {
          setConfirmConfig({ show: false });
        }
      }
    });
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

  const deleteDepartment = (departmentId) => {
    if (!canManageDepartments) return;
    const hasEmployees = employeeRows.some(
      (item) => item.DepartmentID === Number(departmentId),
    );
    if (hasEmployees) {
      showNotify("Không thể xóa phòng ban vẫn còn nhân viên.", "error");
      return;
    }
    setConfirmConfig({
      show: true,
      title: "Xác nhận xóa phòng ban",
      message: "Bạn có chắc chắn muốn xóa phòng ban này?",
      onConfirm: async () => {
        try {
          await deleteDepartmentApi(departmentId);
          setDepartmentRows((prev) =>
            prev.filter((item) => item.DepartmentID !== Number(departmentId)),
          );
          showNotify("Phòng ban đã được xóa thành công!", "success");
        } catch (error) {
          const msg = error.response?.data?.detail || error.message;
          showNotify("Lỗi xóa phòng ban: " + msg, "error");
        } finally {
          setConfirmConfig({ show: false });
        }
      }
    });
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

  const handleAttendanceSubmit = async (event) => {
    event.preventDefault();
    if (!canManageEmployees) return;

    const payload = {
      EmployeeID: attendanceForm.EmployeeID,
      AttendanceMonth: attendanceForm.AttendanceMonth + "-01",
      WorkDays: Number(attendanceForm.WorkDays),
      LeaveDays: Number(attendanceForm.LeaveDays),
      AbsentDays: Number(attendanceForm.AbsentDays),
    };

    const year = parseInt(payload.AttendanceMonth.substring(0, 4));
    const month = parseInt(payload.AttendanceMonth.substring(5, 7));
    const daysInMonth = new Date(year, month, 0).getDate();

    if (payload.WorkDays + payload.LeaveDays + payload.AbsentDays > daysInMonth) {
      showNotify(`Lỗi: Tổng số ngày (Làm + Phép + Vắng) không được vượt quá ${daysInMonth} ngày!`, "error");
      return;
    }

    const saved = await upsertAttendance(payload);

    // Automatically switch the view to the month just recorded so the user can see the result
    setSelectedMonth(payload.AttendanceMonth);

    setAttendanceRows((prev) => {
      // Use == for loose equality to handle possible string vs number ID differences
      const existed = prev.some(
        (item) => String(item.AttendanceID) === String(saved.AttendanceID),
      );
      if (existed) {
        return prev.map((item) =>
          String(item.AttendanceID) === String(saved.AttendanceID) ? saved : item,
        );
      }
      return [...prev, saved];
    });

    showNotify("Chấm công đã được ghi nhận thành công!", "success");

    setAttendanceForm({
      EmployeeID: employeeRows[0]?.EmployeeID ?? 1,
      AttendanceMonth: attendanceForm.AttendanceMonth, // Keep the same month for convenience
      WorkDays: "",
      LeaveDays: "",
      AbsentDays: "",
    });
  };

  const handleSalarySubmit = async (event) => {
    event.preventDefault();
    if (!canManagePayroll) return;

    const base = Number(salaryForm.BaseSalary || 0);
    const bonus = Number(salaryForm.Bonus || 0);
    const deductions = Number(salaryForm.Deductions || 0);
    const net = base + bonus - deductions;

    const salaryPayload = {
      EmployeeID: Number(salaryForm.EmployeeID),
      SalaryMonth: salaryForm.SalaryMonth,
      BaseSalary: base,
      Bonus: bonus,
      Deductions: deductions,
      NetSalary: net,
    };
    try {
      console.log("Submitting salary payload:", salaryPayload);
      if (editingSalaryId) {
        const updated = await updateSalary(editingSalaryId, salaryPayload);
        setSalaryRows((prev) =>
          prev.map((item) =>
            item.SalaryID === editingSalaryId ? updated : item,
          ),
        );
        setEditingSalaryId(null);
        showNotify("Salary record updated successfully!", "success");
      } else {
        const created = await createSalary(salaryPayload);
        setSalaryRows((prev) => [...prev, created]);
        showNotify("Salary record added successfully!", "success");
      }

      // Refresh all data to ensure sync with backend
      await fetchAllData();

      setSalaryForm({
        EmployeeID: employeeRows[0]?.EmployeeID ?? 1,
        SalaryMonth: selectedMonth,
        BaseSalary: 10000000,
        Bonus: 0,
        Deductions: 0,
      });
    } catch (error) {
      console.error("Salary submit error:", error);
      showNotify("Error saving salary record: " + error.message, "error");
    }
  };

  const handleSalaryDelete = (salaryId) => {
    if (!canManagePayroll) return;
    setConfirmConfig({
      show: true,
      title: "Xác nhận xóa bảng lương",
      message: "Bạn có chắc chắn muốn xóa bản ghi lương này?",
      onConfirm: async () => {
        try {
          await deleteSalaryApi(salaryId);
          setSalaryRows((prev) => prev.filter((item) => item.SalaryID !== salaryId));
          showNotify("Bảng lương đã được xóa thành công!", "success");
          const alertsData = await fetchAlerts(selectedMonth.slice(0, 7));
          setAlerts(alertsData ?? []);
        } catch (error) {
          const msg = error.response?.data?.detail || error.message;
          showNotify("Lỗi xóa bảng lương: " + msg, "error");
        } finally {
          setConfirmConfig({ show: false });
        }
      }
    });
  };

  const autoGeneratePayroll = async () => {
    if (!canManagePayroll) return;

    const targetMonth = selectedMonth.slice(0, 7);
    console.log("Auto-generating for month:", targetMonth);
    
    const existedKeys = new Set(
      salaryRows.map((item) => `${item.EmployeeID}-${item.SalaryMonth?.slice(0, 7)}`),
    );
    console.log("Existed salary keys:", Array.from(existedKeys));

    const payloads = [];
    enrichedEmployees.forEach((employee) => {
      // Only generate for active/working/probation/intern/leave statuses
      const payRequired = [
        "Working", "Đang làm việc", "Active",
        "Probation", "Thử việc",
        "Internship", "Thực tập",
        "On Leave", "Nghỉ phép"
      ];
      
      if (!payRequired.includes(employee.Status)) {
        console.log(`Skipping employee ${employee.EmployeeID} - Status: ${employee.Status}`);
        return;
      }

      const key = `${employee.EmployeeID}-${targetMonth}`;
      if (existedKeys.has(key)) {
        console.log(`Skipping employee ${employee.EmployeeID} - already has salary for ${targetMonth}`);
        return;
      }

      const att = attendanceRows.find(
        (item) =>
          item.EmployeeID === employee.EmployeeID &&
          item.AttendanceMonth?.slice(0, 7) === targetMonth,
      );
      
      console.log(`Found attendance for ${employee.EmployeeID}:`, att);
      const workDays = att?.WorkDays ?? 22;
      const absentDays = att?.AbsentDays ?? 0;
      const base = 9000000;
      const bonus = workDays >= 24 ? 700000 : 300000;
      const deductions = absentDays * 200000;

      payloads.push({
        EmployeeID: employee.EmployeeID,
        SalaryMonth: targetMonth + "-01",
        BaseSalary: base,
        Bonus: bonus,
        Deductions: deductions,
      });
    });

    if (payloads.length === 0) {
      showNotify("All employees already have salary records for this month.", "info");
      return;
    }

    try {
      const createdRows = await Promise.all(
        payloads.map((payload) => createSalary(payload)),
      );
      setSalaryRows((prev) => [...prev, ...createdRows]);
      showNotify(`Successfully generated ${createdRows.length} salary records!`, "success");
      
      // Refresh alerts immediately after generation
      const alertsData = await fetchAlerts(selectedMonth.slice(0, 7));
      setAlerts(alertsData ?? []);
    } catch (error) {
      showNotify("Error auto-generating payroll: " + error.message, "error");
    }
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
      const payload = {
        employee_id: employeeId ? Number(employeeId) : null,
        role_name: roleName || null,
      };
      
      const updated = await assignAccountApi(accountId, payload);

      setAccounts((prev) =>
        prev.map((acc) =>
          Number(acc.AccountID) === Number(accountId)
            ? { 
                ...acc, 
                EmployeeID: updated.EmployeeID, 
                RoleName: updated.RoleName || acc.RoleName,
                Role: updated.Role || acc.Role
              }
            : acc
        )
      );
      showNotify("Account updated successfully!", "success");
    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.detail || error.message;
      showNotify("Lỗi lưu tài khoản: " + msg, "error");
    }
  };

  const handleResetPassword = async (accountId, newPassword) => {
    if (!canManageAccounts) return;
    console.log("App handleResetPassword called with ID:", accountId);
    try {
      const response = await resetUserPasswordApi(accountId, newPassword);
      console.log("Backend response for reset password:", response);
      
      // Delay 1s to ensure DB consistency
      await new Promise(r => setTimeout(r, 1000));
      
      const updatedRequests = await fetchResetRequestsApi();
      setResetRequests(updatedRequests);
      
      showNotify("Mật khẩu đã được đặt lại và dọn dẹp yêu cầu thành công!", "success");
    } catch (error) {
      console.error("FAILED to reset password:", error);
      showNotify("Lỗi khi đặt lại mật khẩu: " + (error.response?.data?.detail || error.message), "error");
    }
  };

  const handleAccountDelete = async (accountId) => {
    if (!canManageAccounts) return;
    try {
      await deleteAccountApi(accountId);
      
      // Local state update for instant feedback
      setAccounts(prev => prev.filter(acc => Number(acc.AccountID) !== Number(accountId)));
      
      // Sync requests list
      const updatedRequests = await fetchResetRequestsApi();
      setResetRequests(updatedRequests);
      
      showNotify("Tài khoản đã được xóa vĩnh viễn!", "success");
    } catch (error) {
      showNotify("Lỗi khi xóa tài khoản: " + error.message, "error");
    }
  };

  const handleCreateAccount = async (payload) => {
    if (!canManageAccounts) return;
    try {
      await createAccountApi(payload);
      const updated = await fetchAccounts();
      setAccounts(updated);
      showNotify("Tài khoản mới đã được tạo!", "success");
    } catch (error) {
      const msg = error.response?.data?.detail || error.message;
      showNotify("Lỗi tạo tài khoản: " + msg, "error");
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

  if (isLoading) {
    return (
      <div style={{ padding: "2rem", fontFamily: "system-ui", textAlign: "center", marginTop: "20vh" }}>
        <div style={{ border: "4px solid #f3f3f3", borderTop: "4px solid #3498db", borderRadius: "50%", width: "40px", height: "40px", animation: "spin 1s linear infinite", margin: "0 auto 1rem" }}></div>
        <p>Loading data from system...</p>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (loadError) {
    return (
      <div style={{ padding: "2rem", color: "#b42318", fontFamily: "system-ui", textAlign: "center" }}>
        <h2>Data Loading Error</h2>
        <p>{loadError}</p>
        <button className="btn-submit" onClick={() => window.location.reload()} style={{ width: "fit-content", marginTop: "1rem" }}>Retry</button>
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
        onNotify={showNotify}
      />
    );
  }

  return (
    <div className="app-root">
      <BrowserRouter>
        {currentUser ? (
          <MainLayout
            currentUser={currentUser}
            onLogout={handleLogout}
            selectedMonth={selectedMonth}
            onMonthChange={setSelectedMonth}
            alerts={alerts}
            onRefresh={fetchAllData}
          >
            <Routes>
              <Route
                path="/"
                element={
                  <DashboardPage
                    currentUser={currentUser}
                    employees={employeeRows}
                    departments={departmentRows}
                    salaries={salaryRows}
                    attendance={attendanceRows}
                    alerts={alerts}
                    selectedMonth={selectedMonth}
                    employeeMap={employeeMap}
                    onRefresh={fetchAllData}
                    onExportExcel={exportPayrollExcel}
                    onExportPdf={exportPayrollPdf}
                  />
                }
              />
              <Route
                path="/employees"
                element={
                  <EmployeesPage
                    currentUser={currentUser}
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
                    currentUser={currentUser}
                    employees={employeeRows}
                    attendance={attendanceRows}
                    departments={departmentRows}
                    attendanceForm={attendanceForm}
                    setAttendanceForm={setAttendanceForm}
                    onAttendanceSubmit={handleAttendanceSubmit}
                    selectedMonth={selectedMonth}
                    canManage={canManageEmployees}
                  />
                }
              />

              <Route
                path="/salary"
                element={
                  <SalaryPage
                    currentUser={currentUser}
                    salaries={salaryRows}
                    employees={enrichedEmployees}
                    departments={departmentRows}
                    salaryForm={salaryForm}
                    setSalaryForm={setSalaryForm}
                    showSalaryForm={showSalaryForm}
                    setShowSalaryForm={setShowSalaryForm}
                    onSalarySubmit={handleSalarySubmit}
                    onSalaryDelete={handleSalaryDelete}
                    onAutoGeneratePayroll={autoGeneratePayroll}
                    selectedMonth={selectedMonth}
                    canManage={canManagePayroll}
                    editingSalaryId={editingSalaryId}
                    setEditingSalaryId={setEditingSalaryId}
                  />
                }
              />

              <Route
                path="/accounts"
                element={
                  <AccountsPage
                    accounts={accounts}
                    employees={employeeRows}
                    resetRequests={resetRequests}
                    canManage={canManageAccounts}
                    onResetPassword={handleResetPassword}
                    onDeleteAccount={handleAccountDelete}
                    onCreateAccount={handleCreateAccount}
                    onAssignAccount={handleAssignAccount}
                  />
                }
              />
              <Route
                path="/reports"
                element={
                  <ReportsPage
                    employees={enrichedEmployees}
                    departments={departmentRows}
                    salaries={salaryRows}
                    attendance={attendanceRows}
                    onExportExcel={exportPayrollExcel}
                    onExportPdf={exportPayrollPdf}
                    selectedMonth={selectedMonth}
                  />
                }
              />
              <Route
                path="/alerts"
                element={
                  <AlertsPage alerts={alerts} employees={employeeRows} />
                }
              />
              <Route
                path="/profile"
                element={
                  <ProfilePage 
                    currentUser={currentUser} 
                    onLogout={handleLogout} 
                    enrichedEmployees={enrichedEmployees}
                  />
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </MainLayout>
        ) : (
          <Routes>
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        )}
      </BrowserRouter>
      {notification && (
        <Toast 
          message={notification.message} 
          type={notification.type} 
          onClose={() => setNotification(null)} 
        />
      )}
      <ConfirmModal
        show={confirmConfig.show}
        title={confirmConfig.title}
        message={confirmConfig.message}
        onConfirm={confirmConfig.onConfirm}
        onCancel={() => setConfirmConfig({ ...confirmConfig, show: false })}
      />
    </div>
  );
}




export default App;
