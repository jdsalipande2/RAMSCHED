import { useState, useEffect, useRef } from 'react'
import { Menu, ChevronDown, LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Header.css'

interface HeaderProps {
  onToggleSidebar: () => void
}

function Header({ onToggleSidebar }: HeaderProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Determine the account designation
  const accountLabel = user?.role === 'REGISTRAR'
    ? 'Registrar'
    : user?.role === 'SHARED_FACULTY'
      ? 'Shared Faculty'
      : user?.school
        ? `${user.school.name} (${user.school.abbreviation})`
        : 'Executive Director'

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  // Handle logout
  const handleLogout = () => {
    logout()
    setIsDropdownOpen(false)
    navigate('/login', { replace: true })
  }

  return (
    <header className="dashboard-header">
      <button
        type="button"
        className="sidebar-toggle"
        onClick={onToggleSidebar}
        aria-label="Toggle sidebar"
      >
        <Menu size={24} />
      </button>

      <div className="header-account-container" ref={dropdownRef}>
        <button
          type="button"
          className="header-account"
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          aria-expanded={isDropdownOpen}
          aria-haspopup="true"
        >
          {accountLabel}
          <ChevronDown
            size={16}
            className={isDropdownOpen ? 'dropdown-chevron open' : 'dropdown-chevron'}
          />
        </button>

        {isDropdownOpen && (
          <div className="account-dropdown">
            <button
              type="button"
              className="dropdown-logout"
              onClick={handleLogout}
            >
              <LogOut size={18} />
              <span>Log out</span>
            </button>
          </div>
        )}
      </div>
    </header>
  )
}

export default Header