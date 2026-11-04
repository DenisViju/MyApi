import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function AdminRoute() {
  const { accessToken, isLoading, user } = useAuth()

  if (isLoading) {
    return <p>Se verifica autentificarea...</p>
  }

  if (!accessToken) {
    return <Navigate to="/login" replace />
  }

  if (user?.role !== 'Admin') {
    return <Navigate to="/products" replace />
  }

  return <Outlet />
}

export default AdminRoute
