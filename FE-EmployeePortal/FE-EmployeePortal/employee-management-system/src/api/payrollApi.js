const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000/api";

async function request(path, options = {}) {
  const token = localStorage.getItem("accessToken");
  const url = `${API_BASE_URL}${path}`;
  const method = options.method || "GET";
  const body = options.body;
  console.log(`API Request: ${method} ${url}`, body ? JSON.parse(body) : "");

  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {}),
    },
    ...options,
  });

  console.log(`API Response Status: ${response.status} for ${url}`);

  if (!response.ok) {
    const text = await response.text();
    let errorMsg = text;
    try {
      const json = JSON.parse(text);
      if (typeof json.detail === 'string') {
        errorMsg = json.detail;
      } else if (Array.isArray(json.detail)) {
        errorMsg = json.detail.map(d => `${d.loc.join('.')}: ${d.msg}`).join(', ');
      } else {
        errorMsg = json.message || text;
      }
    } catch {
      errorMsg = text || `Request failed: ${response.status}`;
    }
    throw new Error(errorMsg);
  }

  if (response.status === 204) return null;
  return response.json();
}

export const fetchBootstrapData = () => request("/bootstrap/");
export const fetchAlerts = (month) => request(`/alerts/${month ? `?month=${month}` : ""}`);
export const fetchEmployeeById = (id) => request(`/employees/${id}`);


export const fetchAccounts = () => request("/auth/users");

export const fetchEmployeeAttendance = (id) => request(`/attendance/${id}`);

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
  request("/salaries/", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const updateSalary = (salaryId, payload) =>
  request(`/salaries/${salaryId}/`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });

export const deleteSalaryApi = (salaryId) =>
  request(`/salaries/${salaryId}/`, {
    method: "DELETE",
  });

export const resetUserPasswordApi = (userId, newPassword) =>
  request(`/auth/users/${userId}/reset-password`, {
    method: "PUT",
    body: JSON.stringify({ new_password: newPassword }),
  });

export const deleteAccountApi = (userId) =>
  request(`/auth/users/${userId}`, {
    method: "DELETE",
  });

export const createAccountApi = (payload) =>
  request("/auth/users", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const requestPasswordResetApi = (username) =>
  request("/auth/reset-request", {
    method: "POST",
    body: JSON.stringify({ username }),
  });

export const fetchResetRequestsApi = () => request(`/auth/reset-requests?t=${Date.now()}`);

export const fetchAuditLogsApi = () => request("/auth/audit-logs");
export const assignAccountApi = (userId, payload) =>
  request(`/auth/users/${userId}/assign`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });

export const changePasswordApi = (oldPassword, newPassword) => 
  request("/auth/change-password", {
    method: "POST",
    body: JSON.stringify({ old_password: oldPassword, new_password: newPassword }),
  });






