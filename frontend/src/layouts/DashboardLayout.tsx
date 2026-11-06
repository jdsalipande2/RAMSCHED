import { useState } from 'react'
import { Outlet } from 'react-router-dom'

import Sidebar from '../components/Sidebar'
import Header from '../components/Header'
import Footer from '../components/Footer'

import './DashboardLayout.css'

function DashboardLayout() {
  // Controls whether the sidebar is collapsed or expanded
  const [isCollapsed, setIsCollapsed] = useState(false)

  // Toggles the sidebar state
  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed)
  }

  return (
    <div className="dashboard-layout">

      {/* Sidebar navigation */}
      <Sidebar isCollapsed={isCollapsed} />

      <div className="main-section">

        {/* Header */}
        <Header onToggleSidebar={toggleSidebar} />

        {/* Page content */}
        <main className="dashboard-content">
          <Outlet />
        </main>

        {/* Footer */}
        <Footer />

      </div>
    </div>
  )
}

export default DashboardLayout