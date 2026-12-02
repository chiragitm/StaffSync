import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export const getDashboardPath = (role) => {
  switch (role) {
    case 'HR':
      return '/hr'
    case 'MANAGER':
      return '/manager'
    case 'EMPLOYEE':
      return '/employee'
    default:
      return '/login'
  }
}

const ProtectedRoute = ({ allowedRoles, children }) => {
  const { user, isAuthenticated } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <Navigate
        to={getDashboardPath(user.role)}
        replace
      />
    )
  }

  return children
}

export default ProtectedRoute