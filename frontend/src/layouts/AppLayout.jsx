import { NavLink, Outlet } from "react-router-dom";
import { FiGrid, FiUsers, FiUserPlus, FiBriefcase } from "react-icons/fi";

const navigation = [
  { to: "/", label: "Dashboard", icon: FiGrid, end: true },
  { to: "/employees", label: "Employees", icon: FiUsers },
];

export default function AppLayout() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink to="/" className="brand">
          <span className="brand-mark"><FiBriefcase aria-hidden="true" /></span>
          <span>staff<span>hub</span></span>
        </NavLink>
        <div className="nav-section-label">Workspace</div>
        <nav className="side-nav" aria-label="Main navigation">
          {navigation.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            >
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
          <NavLink
            to="/employees/new"
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            <FiUserPlus aria-hidden="true" />
            <span>Add employee</span>
          </NavLink>
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-footer-mark">SH</div>
          <div>
            <strong>StaffHub</strong>
            <span>Employee management</span>
          </div>
        </div>
      </aside>
      <div className="main-column">
        <header className="topbar">
          <div className="topbar-context">Workspace <span>/</span> People</div>
          <div className="user-chip">
            <div className="user-avatar">SH</div>
            <div><strong>StaffHub Admin</strong><span>Administrator</span></div>
          </div>
        </header>
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
