import { NavLink, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Shield, Menu, X, LayoutDashboard, MessageSquarePlus, LogOut, ChevronDown } from 'lucide-react';
import './Navbar.css';

function Navbar() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch { setUser(null); }
    }
  }, []);

  useEffect(() => {
    const onStorage = () => {
      const stored = localStorage.getItem('user');
      if (stored) {
        try { setUser(JSON.parse(stored)); } catch { setUser(null); }
      } else {
        setUser(null);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const stored = localStorage.getItem('user');
      const parsed = stored ? JSON.parse(stored) : null;
      if (JSON.stringify(parsed) !== JSON.stringify(user)) {
        setUser(parsed);
      }
    }, 500);
    return () => clearInterval(interval);
  }, [user]);

  // Scroll listener for navbar shrink effect
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('sessionId');
    localStorage.removeItem('policyId');
    setUser(null);
    setDropdownOpen(false);
    navigate('/login');
  };

  const closeMobile = () => setMobileOpen(false);

  return (
    <>
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="navbar-inner container">
          {/* Brand */}
          <NavLink to="/" className="navbar-brand" onClick={closeMobile}>
            <div className="brand-icon-wrap">
              <Shield size={22} strokeWidth={2.5} />
            </div>
            <span className="brand-text">
              InsuranceClaim<span className="brand-accent">Pro</span>
            </span>
          </NavLink>

          {/* Desktop Links */}
          <ul className="navbar-links">
            <li>
              <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
                Home
              </NavLink>
            </li>
            {user && (
              <>
                <li>
                  <NavLink to="/session" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                    <MessageSquarePlus size={16} />
                    New Session
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                    <LayoutDashboard size={16} />
                    Dashboard
                  </NavLink>
                </li>
              </>
            )}
          </ul>

          {/* Actions */}
          <div className="navbar-actions">
            {user ? (
              <div className="navbar-user-wrap">
                <button
                  className="navbar-user-btn"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  onBlur={() => setTimeout(() => setDropdownOpen(false), 200)}
                >
                  <span className="user-avatar">
                    {user.name?.charAt(0)?.toUpperCase() || '?'}
                  </span>
                  <span className="user-name">{user.name}</span>
                  <ChevronDown size={14} className={`chevron ${dropdownOpen ? 'open' : ''}`} />
                </button>
                {dropdownOpen && (
                  <div className="user-dropdown animate-scale">
                    <div className="dropdown-header">
                      <p className="dropdown-name">{user.name}</p>
                      <p className="dropdown-email">{user.email}</p>
                    </div>
                    <div className="dropdown-divider" />
                    <button className="dropdown-item" onClick={handleLogout}>
                      <LogOut size={15} />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <NavLink to="/login" className="btn btn-primary btn-sm">
                Sign In
              </NavLink>
            )}

            {/* Mobile Hamburger */}
            <button className="mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <>
          <div className="mobile-overlay" onClick={closeMobile} />
          <div className="mobile-drawer animate-slide-right">
            <div className="mobile-drawer-header">
              <div className="brand-icon-wrap">
                <Shield size={20} strokeWidth={2.5} />
              </div>
              <span className="brand-text">
                InsuranceClaim<span className="brand-accent">Pro</span>
              </span>
            </div>
            <nav className="mobile-nav">
              <NavLink to="/" className="mobile-link" onClick={closeMobile} end>Home</NavLink>
              {user && (
                <>
                  <NavLink to="/session" className="mobile-link" onClick={closeMobile}>New Session</NavLink>
                  <NavLink to="/dashboard" className="mobile-link" onClick={closeMobile}>Dashboard</NavLink>
                </>
              )}
            </nav>
            {user ? (
              <div className="mobile-footer">
                <div className="mobile-user-info">
                  <span className="user-avatar">{user.name?.charAt(0)?.toUpperCase() || '?'}</span>
                  <div>
                    <p className="mobile-user-name">{user.name}</p>
                    <p className="mobile-user-email">{user.email}</p>
                  </div>
                </div>
                <button className="btn btn-outline btn-sm" onClick={() => { closeMobile(); handleLogout(); }}>
                  <LogOut size={14} /> Sign Out
                </button>
              </div>
            ) : (
              <div className="mobile-footer">
                <NavLink to="/login" className="btn btn-primary" onClick={closeMobile} style={{ width: '100%' }}>
                  Sign In
                </NavLink>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}

export default Navbar;
