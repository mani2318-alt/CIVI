import React from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { Home, Book, FileText, User, Bell } from 'lucide-react';
import i14 from '../assets/i14.jpg';
import './AppLayout.css';

const AppLayout = () => {
  const location = useLocation();

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/': return 'Voting Dashboard';
      case '/explore': return 'Indian Constitution';
      case '/bills': return 'Bills & Status';
      case '/profile': return 'My Profile';
      default: return 'Civic App';
    }
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header flex-between">
        <h2>{getPageTitle()}</h2>
        <button className="icon-btn">
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>
      </header>

      {/* Main Content Area */}
      <main className="main-content">
        <Outlet />
      </main>

      {/* Bottom Navigation */}
      <nav className="bottom-nav">
        <div className="sidebar-brand">
          <img src={i14} alt="CIVI Logo" style={{ width: '100%', height: '140px', borderRadius: '16px', objectFit: 'cover', border: '3px solid var(--primary)', marginBottom: '12px', boxShadow: 'var(--shadow-md)' }} />
          <span className="brand-text">CIVI</span>
        </div>
        <NavLink to="/" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
          <Home size={24} />
          <span>Home</span>
        </NavLink>
        <NavLink to="/explore" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
          <Book size={24} />
          <span>Explore</span>
        </NavLink>
        <NavLink to="/bills" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
          <FileText size={24} />
          <span>Bills</span>
        </NavLink>
        <NavLink to="/profile" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
          <User size={24} />
          <span>Profile</span>
        </NavLink>
      </nav>
    </div>
  );
};

export default AppLayout;
