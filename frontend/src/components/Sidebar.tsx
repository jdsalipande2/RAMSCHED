import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  GraduationCap,
  BookOpen,
  DoorOpen,
  CalendarDays,
  CalendarClock,
  Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import './Sidebar.css'

// Defines the structure of each sidebar menu item
interface MenuItem {
  label: string
  path: string
  icon: LucideIcon
}

// Separate menu configuration for each user role
const menuConfig: Record<string, MenuItem[]> = {
  REGISTRAR: [
    {
      label: 'Academic Structure',
      path: '/registrar/academic-structure',
      icon: GraduationCap,
    },
    {
      label: 'Program Curriculum',
      path: '/registrar/program-curriculum',
      icon: BookOpen,
    },
    {
      label: 'Room Allocation',
      path: '/registrar/room-allocation',
      icon: DoorOpen,
    },
    {
      label: 'Schedules',
      path: '/registrar/schedules',
      icon: CalendarDays,
    },
  ],

  EXECUTIVE_DIRECTOR: [
    {
      label: 'Schedules',
      path: '/executive-director/schedules',
      icon: CalendarClock,
    },
    {
      label: 'Program Curriculum',
      path: '/executive-director/program-curriculum',
      icon: BookOpen,
    },
    {
      label: 'Rooms',
      path: '/executive-director/rooms',
      icon: DoorOpen,
    },
    {
      label: 'Faculty',
      path: '/executive-director/faculty',
      icon: Users,
    },
  ],

  SHARED_FACULTY: [
    {
      label: 'Schedules',
      path: '/shared-faculty/schedules',
      icon: CalendarDays,
    },
    {
      label: 'Faculty',
      path: '/shared-faculty/faculty',
      icon: Users,
    },
  ],
}

interface SidebarProps {
  isCollapsed?: boolean
}

function Sidebar({ isCollapsed = false }: SidebarProps) {
  const { user } = useAuth()

  const menuItems = user ? menuConfig[user.role] ?? [] : []

  return (
    <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>

      {/* School logo */}
      <div className="sidebar-brand">
        <div className="sidebar-logo">
          <img src="/apc-logo.png" alt="Asia Pacific College Logo" />
        </div>
      </div>

      {/* Sidebar navigation */}
      <nav className="sidebar-navigation">
        {menuItems.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `sidebar-menu-item ${isActive ? 'active' : ''}`
              }
              title={isCollapsed ? item.label : undefined}
            >
              <Icon size={20} />

              {!isCollapsed && (
                <span>{item.label}</span>
              )}
            </NavLink>
          )
        })}
      </nav>

    </aside>
  )
}

export default Sidebar
