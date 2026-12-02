import { useState } from "react";
import { FiArrowLeft, FiSave } from "react-icons/fi";
import { Link } from "react-router-dom";
import { getApiErrorMessage } from "../services/api";

const fields = [
  { name: "employee_number", label: "Employee number", placeholder: "e.g. SH-1001" },
  { name: "first_name", label: "First name", placeholder: "First name" },
  { name: "last_name", label: "Last name", placeholder: "Last name" },
  { name: "email", label: "Email address", placeholder: "name@company.com", type: "email" },
  { name: "phone_number", label: "Phone number", placeholder: "+1 555 0100", type: "tel" },
  { name: "department", label: "Department", placeholder: "e.g. Engineering" },
  { name: "job_title", label: "Job title", placeholder: "e.g. Software Engineer" },
  { name: "hire_date", label: "Hire date", type: "date" },
];

function todayAsInputValue() {
  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000);
  return localToday.toISOString().slice(0, 10);
}

function validationMessage(name, value) {
  if (!String(value || "").trim()) return "This field is required.";
  if (name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return "Enter a valid email address.";
  }
  if (name === "hire_date" && value > todayAsInputValue()) {
    return "Hire date cannot be in the future.";
  }
  return "";
}

function apiErrorsToFormErrors(data) {
  const errors = {};
  if (data && typeof data === "object") {
    Object.entries(data).forEach(([key, value]) => {
      errors[key] = Array.isArray(value) ? value.join(" ") : String(value);
    });
  }
  return errors;
}

export default function EmployeeForm({ initialValues, onSubmit, submitLabel }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [requestError, setRequestError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: validationMessage(name, value) }));
    setRequestError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    fields.forEach(({ name }) => {
      nextErrors[name] = validationMessage(name, values[name]);
    });
    if (!values.employment_status) {
      nextErrors.employment_status = "Choose an employment status.";
    }
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    setSaving(true);
    setRequestError("");
    try {
      await onSubmit(values);
    } catch (error) {
      const serverErrors = apiErrorsToFormErrors(error.response?.data);
      if (Object.keys(serverErrors).length > 0) {
        setErrors((current) => ({ ...current, ...serverErrors }));
      }
      setRequestError(getApiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="form-card" onSubmit={handleSubmit} noValidate>
      <div className="form-card-heading">
        <div>
          <h2>Employee information</h2>
          <p>Fields marked with an asterisk are required.</p>
        </div>
        <span className="required-note"><span>*</span> Required</span>
      </div>

      {requestError && <div className="alert alert-danger" role="alert">{requestError}</div>}
      <div className="row g-4">
        {fields.map(({ name, label, placeholder, type = "text" }) => (
          <div className="col-md-6" key={name}>
            <label className="form-label" htmlFor={name}>
              {label} <span className="required-star">*</span>
            </label>
            <input
              id={name}
              name={name}
              type={type}
              className={`form-control ${errors[name] ? "is-invalid" : ""}`}
              placeholder={placeholder}
              value={values[name] || ""}
              max={type === "date" ? todayAsInputValue() : undefined}
              onChange={handleChange}
              aria-invalid={Boolean(errors[name])}
              aria-describedby={errors[name] ? `${name}-error` : undefined}
            />
            {errors[name] && (
              <div id={`${name}-error`} className="invalid-feedback">{errors[name]}</div>
            )}
          </div>
        ))}
        <div className="col-md-6">
          <label className="form-label" htmlFor="employment_status">
            Employment status <span className="required-star">*</span>
          </label>
          <select
            id="employment_status"
            name="employment_status"
            className={`form-select ${errors.employment_status ? "is-invalid" : ""}`}
            value={values.employment_status || "ACTIVE"}
            onChange={handleChange}
            aria-invalid={Boolean(errors.employment_status)}
          >
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
          {errors.employment_status && (
            <div className="invalid-feedback">{errors.employment_status}</div>
          )}
        </div>
      </div>
      <div className="form-actions">
        <Link className="btn btn-light" to="/employees">
          <FiArrowLeft aria-hidden="true" /> Cancel
        </Link>
        <button className="btn btn-primary" type="submit" disabled={saving}>
          <FiSave aria-hidden="true" />
          {saving ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
