import { Menu } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import './Header.css'

interface HeaderProps {
  onToggleSidebar: () => void
}

function Header({ onToggleSidebar }: HeaderProps) {
  const { user } = useAuth()

  // Determine the account designation
  const accountLabel = user?.role === 'REGISTRAR'
  ? 'Registrar'
  : user?.role === 'SHARED_FACULTY'
    ? 'Shared Faculty'
    : user?.school
      ? `${user.school.name} (${user.school.abbreviation})`
      : 'Executive Director'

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

      <div className="header-account">
        {accountLabel}
      </div>
    </header>
  )
}

export default Header
