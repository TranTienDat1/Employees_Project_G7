export const groupCount = (rows, getKey) =>
  rows.reduce((acc, row) => {
    const key = getKey(row) || "Other";
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});

export const toChartRows = (object) =>
  Object.entries(object).map(([label, value]) => ({ label, value }));

export const payrollTrend = (salaries) => {
  const byMonth = salaries.reduce((acc, item) => {
    acc[item.SalaryMonth] = (acc[item.SalaryMonth] ?? 0) + Number(item.NetSalary || 0);
    return acc;
  }, {});
  return Object.entries(byMonth)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([label, value]) => ({ label, value }));
};

export const payrollByDepartment = (salaries, employees, departments) => {
  const employeeMap = new Map(employees.map((item) => [String(item.EmployeeID), item]));
  const departmentMap = new Map(departments.map((item) => [String(item.DepartmentID), item.DepartmentName]));
  return salaries.reduce((acc, salary) => {
    const employee = employeeMap.get(String(salary.EmployeeID));
    if (!employee) {
      acc["Unknown"] = (acc["Unknown"] ?? 0) + Number(salary.NetSalary || 0);
      return acc;
    }
    const departmentName = employee.DepartmentName || "Other";
    acc[departmentName] = (acc[departmentName] ?? 0) + Number(salary.NetSalary || 0);
    return acc;
  }, {});
};

export const attendanceTotals = (attendance) =>
  attendance.reduce(
    (acc, item) => ({
      WorkDays: acc.WorkDays + Number(item.WorkDays || 0),
      LeaveDays: acc.LeaveDays + Number(item.LeaveDays || 0),
      AbsentDays: acc.AbsentDays + Number(item.AbsentDays || 0),
    }),
    { WorkDays: 0, LeaveDays: 0, AbsentDays: 0 },
  );

export const buildAlerts = ({ employees, attendance, salaries }) => {
  const now = new Date();
  const salaryMap = salaries.reduce((acc, item) => {
    const list = acc.get(item.EmployeeID) ?? [];
    list.push(item);
    acc.set(item.EmployeeID, list);
    return acc;
  }, new Map());

  const alerts = [];

  employees.forEach((employee) => {
    if (employee.DateOfBirth) {
      const dob = new Date(employee.DateOfBirth);
      if (dob.getMonth() === now.getMonth()) {
        alerts.push({
          id: `birthday-${employee.EmployeeID}`,
          type: "Birthday",
          severity: "Info",
          EmployeeID: employee.EmployeeID,
          message: `${employee.FullName} has a birthday this month`,
        });
      }
    }
    if (employee.HireDate) {
      const hireDate = new Date(employee.HireDate);
      if (hireDate.getMonth() === now.getMonth()) {
        alerts.push({
          id: `anniversary-${employee.EmployeeID}`,
          type: "Work Anniversary",
          severity: "Info",
          EmployeeID: employee.EmployeeID,
          message: `${employee.FullName} reaches a work anniversary this month`,
        });
      }
    }
  });

  attendance
    .filter((item) => Number(item.LeaveDays || 0) + Number(item.AbsentDays || 0) > 6)
    .forEach((item) => {
      alerts.push({
        id: `leave-${item.EmployeeID}-${item.AttendanceMonth}`,
        type: "Attendance",
        severity: Number(item.LeaveDays || 0) + Number(item.AbsentDays || 0) > 10 ? "Critical" : "Warning",
        EmployeeID: item.EmployeeID,
        message: `Leave/absent days exceeded threshold in ${item.AttendanceMonth}`,
      });
    });

  salaryMap.forEach((items, employeeId) => {
    const sorted = [...items].sort((a, b) => String(a.SalaryMonth).localeCompare(String(b.SalaryMonth)));
    for (let index = 1; index < sorted.length; index += 1) {
      const previous = Number(sorted[index - 1].NetSalary || 0);
      const current = Number(sorted[index].NetSalary || 0);
      if (previous > 0 && Math.abs(current - previous) / previous > 0.3) {
        alerts.push({
          id: `salary-${employeeId}-${sorted[index].SalaryMonth}`,
          type: "Salary",
          severity: "Critical",
          EmployeeID: employeeId,
          message: `Salary changed more than 30% in ${sorted[index].SalaryMonth}`,
        });
      }
    }
  });

  return alerts;
};
