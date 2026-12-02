import { BrowserRouter, Route, Routes } from "react-router-dom";
import AppLayout from "./layouts/AppLayout";
import { ToastProvider } from "./hooks/ToastContext";
import Dashboard from "./pages/Dashboard";
import Employees from "./pages/Employees";
import EmployeeDetails from "./pages/EmployeeDetails";
import EmployeeFormPage from "./pages/EmployeeFormPage";

function NotFound() {
  return (
    <div className="empty-state route-not-found">
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist.</p>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="employees" element={<Employees />} />
            <Route path="employees/new" element={<EmployeeFormPage mode="create" />} />
            <Route path="employees/:id" element={<EmployeeDetails />} />
            <Route path="employees/:id/edit" element={<EmployeeFormPage mode="edit" />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}
