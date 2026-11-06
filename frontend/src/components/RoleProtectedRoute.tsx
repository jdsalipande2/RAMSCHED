import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

type UserRole = 'REGISTRAR' | 'EXECUTIVE_DIRECTOR' | 'SHARED_FACULTY'

interface RoleProtectedRouteProps {
  allowedRoles: UserRole[]
}

function RoleProtectedRoute({ allowedRoles }: RoleProtectedRouteProps) {
  const { user, isAuthenticated } = useAuth()

  // Check whether the user is logged in
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />
  }

  // Check whether the user's role is allowed
  if (!allowedRoles.includes(user.role)) {
    // Redirect the user to their own dashboard
    const roleHome: Record<UserRole, string> = {
      REGISTRAR: '/registrar/academic-structure',
      EXECUTIVE_DIRECTOR: '/executive-director/schedules',
      SHARED_FACULTY: '/shared-faculty/schedules',
    }

    return <Navigate to={roleHome[user.role]} replace />
  }

  // Allow access if the user's role is authorized
  return <Outlet />
}

export default RoleProtectedRoute
