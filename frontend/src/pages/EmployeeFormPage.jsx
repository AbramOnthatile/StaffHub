import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import EmployeeForm from "../components/EmployeeForm";
import { useToast } from "../hooks/ToastContext";
import {
  createEmployee,
  getApiErrorMessage,
  getEmployee,
  updateEmployee,
} from "../services/api";

const emptyEmployee = {
  employee_number: "",
  first_name: "",
  last_name: "",
  email: "",
  phone_number: "",
  department: "",
  job_title: "",
  hire_date: "",
  employment_status: "ACTIVE",
};

export default function EmployeeFormPage({ mode }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const notify = useToast();
  const [employee, setEmployee] = useState(emptyEmployee);
  const [loading, setLoading] = useState(mode === "edit");
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (mode !== "edit") return;
    let active = true;
    getEmployee(id)
      .then(({ data }) => {
        if (active) setEmployee(data);
      })
      .catch((error) => {
        if (active) setLoadError(getApiErrorMessage(error));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [id, mode]);

  async function saveEmployee(values) {
    if (mode === "edit") {
      await updateEmployee(id, values);
      notify("Employee updated successfully.");
      navigate(`/employees/${id}`);
    } else {
      const { data } = await createEmployee(values);
      notify("Employee added successfully.");
      navigate(`/employees/${data.id}`);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="PEOPLE"
        title={mode === "edit" ? "Edit employee" : "Add employee"}
        description={mode === "edit" ? "Update employee information." : "Create a new employee record for your directory."}
      />
      {loading ? (
        <div className="loading-panel"><div className="spinner-border text-primary" role="status" /><span>Loading employee...</span></div>
      ) : loadError ? (
        <div className="alert alert-danger" role="alert">{loadError}</div>
      ) : (
        <EmployeeForm
          key={mode === "edit" ? employee.id : "new"}
          initialValues={employee}
          onSubmit={saveEmployee}
          submitLabel={mode === "edit" ? "Save changes" : "Create employee"}
        />
      )}
    </>
  );
}
