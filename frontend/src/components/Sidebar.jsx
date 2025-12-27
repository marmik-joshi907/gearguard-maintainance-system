import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Wrench, 
  Users, 
  Calendar,
  Settings,
  Monitor,
  Building2,
  Sun,
  Moon
} from 'lucide-react';

const Sidebar = ({ isDarkMode, toggleTheme }) => {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <Wrench size={32} color="#3b82f6" />
        <h1>GearGuard</h1>
        <button 
          className="theme-toggle" 
          onClick={toggleTheme}
          title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          style={{ marginLeft: 'auto' }}
        >
          {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>

      <nav>
        <ul className="nav-menu">
          <li className="nav-item">
            <NavLink to="/" end className={({ isActive }) => isActive ? 'active' : ''}>
              <LayoutDashboard size={20} />
              Dashboard
            </NavLink>
          </li>
          <li className="nav-item">
            <NavLink to="/kanban" className={({ isActive }) => isActive ? 'active' : ''}>
              <Settings size={20} />
              Kanban Board
            </NavLink>
          </li>
          <li className="nav-item">
            <NavLink to="/calendar" className={({ isActive }) => isActive ? 'active' : ''}>
              <Calendar size={20} />
              Calendar
            </NavLink>
          </li>
          <li className="nav-item">
            <NavLink to="/equipment" className={({ isActive }) => isActive ? 'active' : ''}>
              <Monitor size={20} />
              Equipment
            </NavLink>
          </li>
          <li className="nav-item">
            <NavLink to="/teams" className={({ isActive }) => isActive ? 'active' : ''}>
              <Users size={20} />
              Teams
            </NavLink>
          </li>
          <li className="nav-item">
            <NavLink to="/departments" className={({ isActive }) => isActive ? 'active' : ''}>
              <Building2 size={20} />
              Departments
            </NavLink>
          </li>
        </ul>
      </nav>

      <div style={{ marginTop: 'auto', padding: '1rem 0', borderTop: '1px solid var(--bg-card)' }}>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center' }}>
          GearGuard v1.0
          <br />
          Maintenance Tracker
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;
