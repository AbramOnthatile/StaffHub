import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiBriefcase, FiUserCheck, FiUserMinus, FiUsers } from "react-icons/fi";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/StatusBadge";
import { getApiErrorMessage, getDashboardStats } from "../services/api";

function MetricCard({ label, value, icon: Icon, accent }) {
  return (
    <div className="metric-card">
      <div className={`metric-icon ${accent}`}><Icon aria-hidden="true" /></div>
      <div className="metric-label">{label}</div>
      <div className="metric-value">{value}</div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getDashboardStats()
      .then(({ data }) => setStats(data))
      .catch((requestError) => setError(getApiErrorMessage(requestError)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageHeader
        eyebrow="OVERVIEW"
        title="Dashboard"
        description="A clear view of your people and organization."
        action={<Link className="btn btn-primary" to="/employees/new"><FiUsers /> Add employee</Link>}
      />
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {loading ? (
        <div className="loading-panel"><div className="spinner-border text-primary" role="status" /><span>Loading dashboard data...</span></div>
      ) : stats && (
        <>
          <div className="metrics-grid">
            <MetricCard label="Total employees" value={stats.total_employees} icon={FiUsers} accent="blue" />
            <MetricCard label="Active employees" value={stats.active_employees} icon={FiUserCheck} accent="green" />
            <MetricCard label="Inactive employees" value={stats.inactive_employees} icon={FiUserMinus} accent="orange" />
            <MetricCard label="Departments" value={stats.total_departments} icon={FiBriefcase} accent="purple" />
          </div>
          <section className="content-card recent-card">
            <div className="section-heading">
              <div><h2>Recently added</h2><p>Your latest employee records</p></div>
              <Link to="/employees" className="text-link">View directory <FiArrowRight /></Link>
            </div>
            {stats.recent_employees.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon"><FiUsers /></div>
                <h3>No employees yet</h3>
                <p>Add your first employee to start building your directory.</p>
                <Link to="/employees/new" className="btn btn-primary">Add first employee</Link>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table employee-table mb-0">
                  <thead><tr><th>Employee</th><th>Department</th><th>Job title</th><th>Status</th><th /></tr></thead>
                  <tbody>
                    {stats.recent_employees.map((employee) => (
                      <tr key={employee.id}>
                        <td><Link className="employee-name" to={`/employees/${employee.id}`}>{employee.first_name} {employee.last_name}</Link><span className="table-subtext">{employee.employee_number}</span></td>
                        <td>{employee.department}</td>
                        <td>{employee.job_title}</td>
                        <td><StatusBadge status={employee.employment_status} /></td>
                        <td className="text-end"><Link className="row-link" to={`/employees/${employee.id}`} aria-label={`View ${employee.first_name} ${employee.last_name}`}><FiArrowRight /></Link></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
          <section className="statistics-strip">
            <div><span className="statistics-label">Workforce status</span><strong>Employee statistics</strong></div>
            <div className="statistics-items">
              {(stats.employee_statistics || []).map((item) => (
                <div className="statistics-item" key={item.status}>
                  <StatusBadge status={item.status} /><strong>{item.count}</strong>
                </div>
              ))}
              {stats.employee_statistics.length === 0 && <span className="muted-copy">Statistics will appear when employees are added.</span>}
            </div>
          </section>
        </>
      )}
    </>
  );
}
