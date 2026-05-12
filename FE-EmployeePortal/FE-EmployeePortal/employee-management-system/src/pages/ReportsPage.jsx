import { BarChart, LineChart, PieChart } from "../components/Charts";
import { attendanceTotals, groupCount, payrollByDepartment, payrollTrend, toChartRows } from "../utils/dashboardMetrics";
import { formatCurrency } from "../utils/payrollSelectors";
import "./page-common.css";

function ReportsPage({ employees, departments, salaries, attendance, onExportExcel, onExportPdf }) {
  const departmentMap = new Map(departments.map((item) => [item.DepartmentID, item.DepartmentName]));
  const employeesByDepartment = toChartRows(groupCount(employees, (item) => departmentMap.get(item.DepartmentID)));
  const employeesByStatus = toChartRows(groupCount(employees, (item) => item.Status));
  const payrollTotal = salaries.reduce((sum, item) => sum + Number(item.NetSalary || 0), 0);
  const attendanceTotal = attendanceTotals(attendance);
  const dividendRows = employees.map((item) => ({
    label: item.FullName,
    value: Number(item.DividendAmount || 0),
  }));

  return (
    <div className="generic-page">
      <div className="page-header page-header-actions">
        <div>
          <h1>Reports</h1>
          <p className="muted-text">Integrated HR, payroll, attendance and dividend reporting.</p>
        </div>
        <div className="action-buttons">
          <button className="btn-edit" onClick={onExportExcel}>Export Excel</button>
          <button className="btn-delete" onClick={onExportPdf}>Export PDF</button>
        </div>
      </div>

      <div className="split-grid">
        <section className="table-section">
          <h2 className="form-title">HR Reports</h2>
          <p>Total employees: <strong>{employees.length}</strong></p>
          <BarChart data={employeesByDepartment} />
          <PieChart data={employeesByStatus} />
        </section>

        <section className="table-section">
          <h2 className="form-title">Payroll Reports</h2>
          <p>Total salary: <strong>{formatCurrency(payrollTotal)}</strong></p>
          <p>Average salary: <strong>{formatCurrency(salaries.length ? payrollTotal / salaries.length : 0)}</strong></p>
          <PieChart data={toChartRows(payrollByDepartment(salaries, employees, departments))} />
        </section>

        <section className="table-section">
          <h2 className="form-title">Attendance Reports</h2>
          <p>Leave days: <strong>{attendanceTotal.LeaveDays}</strong></p>
          <p>Absent days: <strong>{attendanceTotal.AbsentDays}</strong></p>
          <BarChart
            data={[...attendance]
              .sort((a, b) => Number(b.LeaveDays || 0) - Number(a.LeaveDays || 0))
              .slice(0, 8)
              .map((item) => ({ label: `Employee ${item.EmployeeID}`, value: item.LeaveDays }))}
          />
        </section>

        <section className="table-section">
          <h2 className="form-title">Payroll Trend</h2>
          <LineChart data={payrollTrend(salaries)} />
        </section>

        <section className="table-section">
          <h2 className="form-title">Dividend Reports</h2>
          <p>Total dividends: <strong>{formatCurrency(dividendRows.reduce((sum, item) => sum + item.value, 0))}</strong></p>
          <BarChart data={dividendRows.slice(0, 8)} />
        </section>
      </div>
    </div>
  );
}

export default ReportsPage;
