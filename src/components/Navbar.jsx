import React, { useEffect, useState, useRef } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import './Navbar.css';

const Navbar = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userName, setUserName] = useState('');
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const checkLoginStatus = () => {
      const loggedInStatus = localStorage.getItem("isLoggedIn") === "true";
      setIsLoggedIn(loggedInStatus);
      const storedName = localStorage.getItem('userName') || localStorage.getItem('userEmail') || '';
      setUserName(storedName);
    };

    // Check on mount
    checkLoginStatus();

    // Listen for storage changes (when login happens in another tab/component)
    const handleStorageChange = (e) => {
      if (e.key === 'isLoggedIn') {
        checkLoginStatus();
      }
      if (e.key === 'userName' || e.key === 'userEmail') {
        const storedName = localStorage.getItem('userName') || localStorage.getItem('userEmail') || '';
        setUserName(storedName);
      }
    };

    // Listen for custom login event
    const handleLoginEvent = () => {
      checkLoginStatus();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('loginStateChanged', handleLoginEvent);

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);

    // Close dropdown when clicking outside
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('loginStateChanged', handleLoginEvent);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    // Clear all auth data
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");
    sessionStorage.removeItem("loggedInUser");
    setIsLoggedIn(false);
    setUserName('');
    setIsDropdownOpen(false);
    // Dispatch custom event to notify other components
    window.dispatchEvent(new Event('loginStateChanged'));
    navigate("/login");
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(prev => !prev);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery) return;
    // basic example: navigate to library search with query
    localStorage.setItem('librarySearch', searchQuery);
    navigate(`/library?search=${encodeURIComponent(searchQuery)}`);
    setIsMobileMenuOpen(false);
  };

  const handleDropdownItemClick = (path) => {
    setIsDropdownOpen(false);
    navigate(path);
  };

  const handleNavLinkClick = (e, path) => {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    if (!isLoggedIn) {
      e.preventDefault();
      localStorage.setItem('redirectAfterLogin', path);
      alert('Please login to access this feature');
      navigate('/login');
    }
  };

  return (
    <nav className={`navbar ${isScrolled ? 'scrolled' : ''}`}>
      <Link to="/" className="logo-container">
        <h2 className="logo">E-Certificate</h2>
      </Link>
      
      <button
        className={`hamburger ${isMobileMenuOpen ? 'open' : ''}`}
        aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={isMobileMenuOpen}
        onClick={toggleMobileMenu}
      >
        <span />
        <span />
        <span />
      </button>

      <div className={`nav-links ${isMobileMenuOpen ? 'open' : ''}`} role="navigation" aria-label="Main Navigation">
        <form className="nav-search" onSubmit={handleSearchSubmit} role="search">
          <input
            className="search-input"
            type="search"
            placeholder="Search certificates, projects..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search certificates and projects"
          />
        </form>

        <NavLink to="/" className={({isActive}) => `nav-link ${isActive? 'active' : ''}`}>
          <svg xmlns="http://www.w3.org/2000/svg" height="20" width="20" fill="currentColor">
            <path d="M6.25 17.5v-6.25h7.5v6.25h-7.5Zm0-7.917V3.333h7.5v6.25h-7.5Z"/>
          </svg>
          <span>Home</span>
        </NavLink>
        <NavLink
          to="/certificate"
          className={({isActive}) => `nav-link ${isActive? 'active' : ''}`}
          onClick={(e) => handleNavLinkClick(e, '/certificate')}
        >
          <svg xmlns="http://www.w3.org/2000/svg" height="20" width="20" fill="currentColor">
            <path d="m8.333 15.833-2.5-2.5 2.5-2.5.834.834-1.667 1.666 1.667 1.667-.834.833Zm3.334 0-.834-.833 1.667-1.667-1.667-1.666.834-.834 2.5 2.5-2.5 2.5Z"/>
          </svg>
          <span>Certificate</span>
        </NavLink>
        <NavLink
          to="/template"
          className={({isActive}) => `nav-link ${isActive? 'active' : ''}`}
          onClick={(e) => handleNavLinkClick(e, '/template')}
        >
          <svg xmlns="http://www.w3.org/2000/svg" height="20" width="20" fill="currentColor">
            <path d="M5 17.5v-15h10v15H5Zm1.667-1.667h6.666V4.167H6.667v11.666Z"/>
          </svg>
          <span>Template</span>
        </NavLink>
        <NavLink
          to="/library"
          className={({isActive}) => `nav-link ${isActive? 'active' : ''}`}
          onClick={(e) => handleNavLinkClick(e, '/library')}
        >
          <svg xmlns="http://www.w3.org/2000/svg" height="20" width="20" fill="currentColor">
            <path d="M5 15V5h10v10H5Zm1.667-1.667h6.666V6.667H6.667v6.666Z"/>
          </svg>
          <span>Library</span>
        </NavLink>
      </div>

      <div className="nav-auth">
        {isLoggedIn ? (
          <div className="profile-wrapper" ref={dropdownRef}>
            <div
              className="profile-icon"
              onClick={() => { toggleDropdown(); setIsMobileMenuOpen(false); }}
              title={userName || 'Profile'}
              role="button"
              aria-haspopup="menu"
              aria-expanded={isDropdownOpen}
            >
              <div className="avatar" aria-hidden>
                {userName ? userName.trim().split(' ')[0].charAt(0).toUpperCase() : 'P'}
              </div>
              <span className="profile-name">{userName ? userName.split(' ')[0] : 'Profile'}</span>
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                height="16" 
                width="16" 
                fill="currentColor"
                className={`dropdown-arrow ${isDropdownOpen ? 'open' : ''}`}
              >
                <path d="M8 12.5 3.5 8l1.4-1.4L8 9.7l3.1-3.1L12.5 8Z"/>
              </svg>
            </div>
            {isDropdownOpen && (
              <div className="profile-dropdown">
                <div 
                  className="dropdown-item"
                  onClick={() => handleDropdownItemClick('/profile')}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" height="20" width="20" fill="currentColor">
                    <path d="M12 12q-1.65 0-2.825-1.175Q8 9.65 8 8q0-1.65 1.175-2.825Q10.35 4 12 4q1.65 0 2.825 1.175Q16 6.35 16 8q0 1.65-1.175 2.825Q13.65 12 12 12Zm-8 8v-2.8q0-.85.438-1.563.437-.712 1.162-1.087 1.55-.775 3.15-1.163Q10.35 13 12 13t3.25.387q1.6.388 3.15 1.163.725.375 1.162 1.087Q20 16.35 20 17.2V20H4Z"/>
                  </svg>
                  <span>My Profile</span>
                </div>
                <div 
                  className="dropdown-item"
                  onClick={() => handleDropdownItemClick('/certificates')}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" height="20" width="20" fill="currentColor">
                    <path d="M5 17.5v-15h10v15H5Zm1.667-1.667h6.666V4.167H6.667v11.666Z"/>
                  </svg>
                  <span>My Certificates</span>
                </div>
                <div className="dropdown-divider"></div>
                <div 
                  className="dropdown-item logout"
                  onClick={handleLogout}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" height="20" width="20" fill="currentColor">
                    <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1"/>
                  </svg>
                  <span>Logout</span>
                </div>
              </div>
            )}
          </div>
        ) : (
          <button className="get-started-btn" onClick={() => navigate('/login')}>
            Get Started
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
