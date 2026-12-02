import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft, FiEdit2, FiMail, FiPhone, FiTrash2 } from "react-icons/fi";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/StatusBadge";
import { useToast } from "../hooks/ToastContext";
import { deleteEmployee, getApiErrorMessage, getEmployee } from "../services/api";

export default function EmployeeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const notify = useToast();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getEmployee(id)
      .then(({ data }) => {
        if (active) setEmployee(data);
      })
      .catch((requestError) => {
        if (active) setError(getApiErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [id]);

  async function handleDelete() {
    const confirmed = window.confirm(
      `Delete ${employee.first_name} ${employee.last_name} (${employee.employee_number})? This action cannot be undone.`,
    );
    if (!confirmed) return;
    try {
      await deleteEmployee(employee.id);
      notify("Employee deleted successfully.");
      navigate("/employees");
    } catch (requestError) {
      notify(getApiErrorMessage(requestError), "error");
    }
  }

  if (loading) {
    return <div className="loading-panel"><div className="spinner-border text-primary" role="status" /><span>Loading employee profile...</span></div>;
  }
  if (error) return <div className="alert alert-danger" role="alert">{error}</div>;
  if (!employee) return null;

  return (
    <>
      <PageHeader
        eyebrow="EMPLOYEE PROFILE"
        title={`${employee.first_name} ${employee.last_name}`}
        description={`${employee.job_title} · ${employee.department}`}
        action={
          <div className="detail-actions">
            <Link to="/employees" className="btn btn-light"><FiArrowLeft /> Directory</Link>
            <Link to={`/employees/${employee.id}/edit`} className="btn btn-primary"><FiEdit2 /> Edit</Link>
            <button type="button" className="btn btn-outline-danger" onClick={handleDelete}><FiTrash2 /> Delete</button>
          </div>
        }
      />
      <section className="profile-card">
        <div className="profile-banner">
          <div className="profile-avatar">{employee.first_name[0]}{employee.last_name[0]}</div>
          <div className="profile-identity">
            <div className="profile-identity-top"><h2>{employee.first_name} {employee.last_name}</h2><StatusBadge status={employee.employment_status} /></div>
            <p>{employee.job_title} <span>·</span> {employee.department}</p>
            <div className="profile-contact">
              <span><FiMail /> {employee.email}</span>
              <span><FiPhone /> {employee.phone_number}</span>
            </div>
          </div>
        </div>
        <div className="profile-section">
          <div className="section-heading"><div><h2>Employment details</h2><p>Saved employee information</p></div></div>
          <div className="detail-grid">
            <Detail label="Employee number" value={employee.employee_number} />
            <Detail label="Department" value={employee.department} />
            <Detail label="Job title" value={employee.job_title} />
            <Detail label="Hire date" value={employee.hire_date} />
            <Detail label="Employment status" value={<StatusBadge status={employee.employment_status} />} />
            <Detail label="Email address" value={employee.email} />
            <Detail label="Phone number" value={employee.phone_number} />
            <Detail label="Record created" value={new Date(employee.created_at).toLocaleString()} />
            <Detail label="Last updated" value={new Date(employee.updated_at).toLocaleString()} />
          </div>
        </div>
      </section>
    </>
  );
}

function Detail({ label, value }) {
  return <div className="detail-item"><span>{label}</span><strong>{value}</strong></div>;
}
