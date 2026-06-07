import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import styles from './Navbar.module.css'

export default function Navbar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const navLinks = [
    { to: '/', label: 'Dashboard' },
    { to: '/tasks', label: 'Tasks' },
  ]

  return (
    <header className={styles.navbar}>
      <div className="container">
        <nav className={styles.navInner}>
          {/* Logo */}
          <Link to="/" className={styles.logo}>
            <span className={styles.logoIcon}>✓</span>
            <span className={styles.logoText}>Task<span className={styles.logoAccent}>Flow</span></span>
          </Link>

          {/* Desktop Nav */}
          <ul className={styles.navLinks}>
            {navLinks.map(link => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className={`${styles.navLink} ${location.pathname === link.to ? styles.navLinkActive : ''}`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Right side */}
          <div className={styles.navRight}>
            {user && (
              <div className={styles.profileWrapper}>
                <button
                  id="profile-menu-btn"
                  className={styles.profileBtn}
                  onClick={() => setProfileOpen(o => !o)}
                >
                  <div
                    className="avatar"
                    style={{ background: user.avatar_color || '#16a34a' }}
                  >
                    {user.username?.charAt(0).toUpperCase()}
                  </div>
                  <span className={styles.profileName}>{user.username}</span>
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>

                {profileOpen && (
                  <div className={styles.dropdown}>
                    <div className={styles.dropdownHeader}>
                      <div className="avatar avatar-lg" style={{ background: user.avatar_color || '#16a34a' }}>
                        {user.username?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className={styles.dropdownName}>{user.username}</div>
                        <div className={styles.dropdownEmail}>{user.email}</div>
                      </div>
                    </div>
                    <hr className="divider" />
                    <button
                      id="logout-btn"
                      className={styles.dropdownLogout}
                      onClick={handleLogout}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>
                      </svg>
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Mobile hamburger */}
            <button
              className={styles.hamburger}
              onClick={() => setMenuOpen(o => !o)}
              aria-label="Toggle menu"
            >
              <span className={`${styles.hamLine} ${menuOpen ? styles.hamOpen : ''}`}/>
              <span className={`${styles.hamLine} ${menuOpen ? styles.hamOpen : ''}`}/>
              <span className={`${styles.hamLine} ${menuOpen ? styles.hamOpen : ''}`}/>
            </button>
          </div>
        </nav>

        {/* Mobile menu */}
        {menuOpen && (
          <div className={styles.mobileMenu}>
            {navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={`${styles.mobileLink} ${location.pathname === link.to ? styles.mobileLinkActive : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <button className={`btn btn-outline btn-sm ${styles.mobileLogout}`} onClick={handleLogout}>
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
