import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

function Navigation({ user, onLogout }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    onLogout();
    setIsProfileDropdownOpen(false);
    navigate('/');
  };

  const isActiveRoute = (path) => {
    return location.pathname === path;
  };

  const navItems = user ? [
    { path: '/', label: 'Dashboard', icon: '🏠' },
    { path: '/jobs', label: 'Jobs', icon: '💼' },
    { path: '/courses', label: 'Courses', icon: '🎓' },
    ...(user.role === 'seeker' ? [{ path: '/ats-results', label: 'ATS Results', icon: '📊' }] : [])
  ] : [];

  return (
    <nav className={`navigation ${isScrolled ? 'scrolled' : ''}`}>
      <div className="nav-container">
        {/* Logo */}
        <Link to="/" className="nav-logo">
          <div className="logo-icon">🚀</div>
          <span className="logo-text">SkillOHire</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="nav-menu">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-link ${isActiveRoute(item.path) ? 'active' : ''}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </Link>
          ))}
        </div>

        {/* User Section */}
        {user && (
          <div className="nav-user">
            <div className="user-profile" onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}>
              <div className="user-avatar">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="user-info">
                <span className="user-name">{user.name}</span>
                <span className="user-role">{user.role}</span>
              </div>
              <div className={`dropdown-arrow ${isProfileDropdownOpen ? 'rotated' : ''}`}>
                ▼
              </div>
            </div>

            {/* Profile Dropdown */}
            <div className={`profile-dropdown ${isProfileDropdownOpen ? 'open' : ''}`}>
              <div className="dropdown-header">
                <div className="dropdown-avatar">{user.name.charAt(0).toUpperCase()}</div>
                <div className="dropdown-info">
                  <span className="dropdown-name">{user.name}</span>
                  <span className="dropdown-email">{user.email}</span>
                </div>
              </div>
              <div className="dropdown-divider"></div>
              <Link to="/profile" className="dropdown-item" onClick={() => setIsProfileDropdownOpen(false)}>
                <span className="dropdown-icon">👤</span>
                Profile Settings
              </Link>
              <button className="dropdown-item logout-btn" onClick={handleLogout}>
                <span className="dropdown-icon">🚪</span>
                Sign Out
              </button>
            </div>
          </div>
        )}

        {/* Mobile Menu Button */}
        <button 
          className={`mobile-menu-btn ${isMobileMenuOpen ? 'active' : ''}`}
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          <span className="hamburger-line"></span>
          <span className="hamburger-line"></span>
          <span className="hamburger-line"></span>
        </button>
      </div>

      {/* Mobile Navigation */}
      <div className={`mobile-nav ${isMobileMenuOpen ? 'open' : ''}`}>
        <div className="mobile-nav-header">
          <div className="mobile-user-info">
            {user && (
              <>
                <div className="mobile-avatar">{user.name.charAt(0).toUpperCase()}</div>
                <div>
                  <div className="mobile-name">{user.name}</div>
                  <div className="mobile-role">{user.role}</div>
                </div>
              </>
            )}
          </div>
        </div>
        <div className="mobile-nav-links">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`mobile-nav-link ${isActiveRoute(item.path) ? 'active' : ''}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <span className="mobile-nav-icon">{item.icon}</span>
              <span className="mobile-nav-label">{item.label}</span>
            </Link>
          ))}
          {user && (
            <button className="mobile-logout-btn" onClick={handleLogout}>
              <span className="mobile-nav-icon">🚪</span>
              Sign Out
            </button>
          )}
        </div>
      </div>

      {/* Backdrop for mobile menu */}
      {isMobileMenuOpen && (
        <div className="mobile-backdrop" onClick={() => setIsMobileMenuOpen(false)}></div>
      )}
    </nav>
  );
}

export default Navigation;


