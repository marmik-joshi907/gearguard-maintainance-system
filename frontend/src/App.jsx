import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import KanbanPage from './pages/KanbanPage';
import CalendarPage from './pages/CalendarPage';
import EquipmentPage from './pages/EquipmentPage';
import TeamsPage from './pages/TeamsPage';
import DepartmentsPage from './pages/DepartmentsPage';
import './index.css';

function App() {
  // Initialize theme from localStorage or default to dark
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved ? saved === 'dark' : true;
  });

  // Toggle theme function
  const toggleTheme = () => {
    setIsDarkMode(prev => !prev);
  };

  // Save theme preference and apply class
  useEffect(() => {
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  return (
    <Router>
      <div className={`app-container ${!isDarkMode ? 'light-theme' : ''}`}>
        <Sidebar isDarkMode={isDarkMode} toggleTheme={toggleTheme} />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/kanban" element={<KanbanPage />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/equipment" element={<EquipmentPage />} />
            <Route path="/teams" element={<TeamsPage />} />
            <Route path="/departments" element={<DepartmentsPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
