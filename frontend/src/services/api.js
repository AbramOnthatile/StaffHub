import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api",
  headers: { "Content-Type": "application/json" },
});

export function getEmployees(params = {}) {
  return api.get("/employees/", { params });
}

export function getEmployee(id) {
  return api.get(`/employees/${id}/`);
}

export function createEmployee(employee) {
  return api.post("/employees/", employee);
}

export function updateEmployee(id, employee) {
  return api.put(`/employees/${id}/`, employee);
}

export function deleteEmployee(id) {
  return api.delete(`/employees/${id}/`);
}

export function getDashboardStats() {
  return api.get("/dashboard/stats/");
}

export function getApiErrorMessage(error) {
  if (!error.response) {
    return "Could not connect to StaffHub. Check that the backend is running.";
  }
  const data = error.response.data;
  if (typeof data?.detail === "string") {
    return data.detail;
  }
  return "The request could not be completed. Review the submitted information and try again.";
}

export default api;
