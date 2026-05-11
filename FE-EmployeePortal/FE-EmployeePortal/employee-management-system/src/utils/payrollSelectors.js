export const monthLabel = (value) => {
  const date = new Date(value);
  return date.toLocaleDateString("en-GB", {
    month: "short",
    year: "numeric",
  });
};

export const formatCurrency = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value);

export const enrichEmployees = (employees, departments, positions) => {
  const departmentMap = new Map(
    departments.map((item) => [item.DepartmentID, item.DepartmentName]),
  );
  const positionMap = new Map(
    positions.map((item) => [item.PositionID, item.PositionName]),
  );

  return employees.map((employee) => ({
    ...employee,
    DepartmentName: departmentMap.get(employee.DepartmentID) ?? "N/A",
    PositionName: positionMap.get(employee.PositionID) ?? "N/A",
  }));
};

export const buildPayrollRows = (salaries, attendance, employees) => {
  const employeeMap = new Map(
    employees.map((employee) => [employee.EmployeeID, employee.FullName]),
  );
  const attendanceMap = new Map(
    attendance.map((item) => [
      `${item.EmployeeID}-${item.AttendanceMonth}`,
      item,
    ]),
  );

  return salaries.map((salary) => {
    const key = `${salary.EmployeeID}-${salary.SalaryMonth}`;
    const attendanceInfo = attendanceMap.get(key);

    return {
      ...salary,
      FullName: employeeMap.get(salary.EmployeeID) ?? "N/A",
      WorkDays: attendanceInfo?.WorkDays ?? 0,
      AbsentDays: attendanceInfo?.AbsentDays ?? 0,
      LeaveDays: attendanceInfo?.LeaveDays ?? 0,
    };
  });
};

export const summarizeMonth = (rows, month) => {
  const byMonth = rows.filter((item) => item.SalaryMonth === month);

  const totalNetSalary = byMonth.reduce((sum, item) => sum + item.NetSalary, 0);
  const totalBonus = byMonth.reduce((sum, item) => sum + item.Bonus, 0);
  const totalDeductions = byMonth.reduce(
    (sum, item) => sum + item.Deductions,
    0,
  );
  const averageWorkDays =
    byMonth.length > 0
      ? byMonth.reduce((sum, item) => sum + item.WorkDays, 0) / byMonth.length
      : 0;

  return {
    employeeCount: byMonth.length,
    totalNetSalary,
    totalBonus,
    totalDeductions,
    averageWorkDays,
  };
};
