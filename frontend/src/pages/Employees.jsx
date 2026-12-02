import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiEdit2, FiEye, FiPlus, FiSearch, FiTrash2 } from "react-icons/fi";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/StatusBadge";
import { useToast } from "../hooks/ToastContext";
import { deleteEmployee, getApiErrorMessage, getEmployees } from "../services/api";

export default function Employees() {
  const notify = useToast();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState({ search: "", department: "", employment_status: "" });
  const [draft, setDraft] = useState(query);
  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    getEmployees({ ...query, page })
      .then(({ data }) => {
        if (active) setResult(data);
      })
      .catch((requestError) => {
        if (active) setError(getApiErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [page, query, refresh]);

  function applyFilters(event) {
    event.preventDefault();
    setPage(1);
    setQuery(draft);
  }

  async function handleDelete(employee) {
    const confirmed = window.confirm(
      `Delete ${employee.first_name} ${employee.last_name} (${employee.employee_number})? This action cannot be undone.`,
    );
    if (!confirmed) return;
    setDeletingId(employee.id);
    try {
      await deleteEmployee(employee.id);
      notify("Employee deleted successfully.");
      setRefresh((current) => current + 1);
    } catch (requestError) {
      notify(getApiErrorMessage(requestError), "error");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="PEOPLE"
        title="Employees"
        description="Manage employee records and browse your organization."
        action={<Link className="btn btn-primary" to="/employees/new"><FiPlus /> Add employee</Link>}
      />
      <section className="content-card directory-card">
        <form className="filter-bar" onSubmit={applyFilters}>
          <label className="search-field">
            <FiSearch aria-hidden="true" />
            <span className="visually-hidden">Search employees</span>
            <input
              value={draft.search}
              onChange={(event) => setDraft((current) => ({ ...current, search: event.target.value }))}
              placeholder="Search name, email or employee number"
            />
          </label>
          <label className="filter-field">
            <span className="visually-hidden">Filter by department</span>
            <input
              value={draft.department}
              onChange={(event) => setDraft((current) => ({ ...current, department: event.target.value }))}
              placeholder="Department"
            />
          </label>
          <label className="filter-field">
            <span className="visually-hidden">Filter by employment status</span>
            <select
              value={draft.employment_status}
              onChange={(event) => setDraft((current) => ({ ...current, employment_status: event.target.value }))}
            >
              <option value="">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </label>
          <button className="btn btn-light filter-submit" type="submit">Apply filters</button>
        </form>
        {error && <div className="alert alert-danger mx-4 mt-4" role="alert">{error}</div>}
        {loading ? (
          <div className="loading-panel directory-loading"><div className="spinner-border text-primary" role="status" /><span>Loading employees...</span></div>
        ) : !error && result?.results.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><FiSearch /></div>
            <h3>No employees found</h3>
            <p>{result.count === 0 && !query.search && !query.department && !query.employment_status ? "Your employee directory is empty. Add a record to get started." : "Try adjusting your search or filters."}</p>
            {result.count === 0 && !query.search && !query.department && !query.employment_status && <Link to="/employees/new" className="btn btn-primary">Add employee</Link>}
          </div>
        ) : !error && result && (
          <>
            <div className="table-responsive">
              <table className="table employee-table directory-table mb-0">
                <thead><tr><th>Employee</th><th>Contact</th><th>Department / title</th><th>Hire date</th><th>Status</th><th className="text-end">Actions</th></tr></thead>
                <tbody>
                  {result.results.map((employee) => (
                    <tr key={employee.id}>
                      <td><Link className="employee-name" to={`/employees/${employee.id}`}>{employee.first_name} {employee.last_name}</Link><span className="table-subtext">{employee.employee_number}</span></td>
                      <td><span>{employee.email}</span><span className="table-subtext">{employee.phone_number}</span></td>
                      <td><span>{employee.department}</span><span className="table-subtext">{employee.job_title}</span></td>
                      <td>{employee.hire_date}</td>
                      <td><StatusBadge status={employee.employment_status} /></td>
                      <td>
                        <div className="table-actions">
                          <Link to={`/employees/${employee.id}`} className="icon-button" aria-label={`View ${employee.first_name} ${employee.last_name}`} title="View"><FiEye /></Link>
                          <Link to={`/employees/${employee.id}/edit`} className="icon-button" aria-label={`Edit ${employee.first_name} ${employee.last_name}`} title="Edit"><FiEdit2 /></Link>
                          <button type="button" className="icon-button danger-action" aria-label={`Delete ${employee.first_name} ${employee.last_name}`} title="Delete" disabled={deletingId === employee.id} onClick={() => handleDelete(employee)}><FiTrash2 /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="table-footer">
              <span>Showing {result.count === 0 ? 0 : (page - 1) * 10 + 1}–{Math.min(page * 10, result.count)} of {result.count} employees</span>
              <div className="pagination-controls">
                <button className="btn btn-light btn-sm" type="button" disabled={!result.previous || loading} onClick={() => setPage((current) => current - 1)}>Previous</button>
                <span>Page {page}</span>
                <button className="btn btn-light btn-sm" type="button" disabled={!result.next || loading} onClick={() => setPage((current) => current + 1)}>Next</button>
              </div>
            </div>
          </>
        )}
      </section>
    </>
  );
}
