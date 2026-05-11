const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000/api";

async function request(path, options = {}) {
  const token = localStorage.getItem("accessToken");
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {}),
    },
    ...options,
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed: ${response.status}`);
  }

  return response.json();
}

export const fetchBootstrapData = () => request("/bootstrap");

export const loginAccount = (payload) =>
  request("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const registerAccount = (payload) =>
  request("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const createEmployee = (payload) =>
  request("/employees", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const updateEmployee = (employeeId, payload) =>
  request(`/employees/${employeeId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });

export const deleteEmployeeApi = (employeeId) =>
  request(`/employees/${employeeId}`, {
    method: "DELETE",
  });

export const createDepartment = (payload) =>
  request("/departments", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const updateDepartment = (departmentId, payload) =>
  request(`/departments/${departmentId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });

export const deleteDepartmentApi = (departmentId) =>
  request(`/departments/${departmentId}`, {
    method: "DELETE",
  });

export const upsertAttendance = (payload) =>
  request("/attendance", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const createSalary = (payload) =>
  request("/salaries", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const updateSalary = (salaryId, payload) =>
  request(`/salaries/${salaryId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });

export const deleteSalaryApi = (salaryId) =>
  request(`/salaries/${salaryId}`, {
    method: "DELETE",
  });
