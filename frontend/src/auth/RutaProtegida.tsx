import { Navigate, Outlet } from 'react-router'
import type { Rol } from './sesionAlmacenada'
import { useAuth } from './useAuth'

export function RutaProtegida({ roles }: { roles?: Rol[] }) {
  const { sesion } = useAuth()

  if (!sesion) return <Navigate to="/login" replace />
  if (roles && !roles.includes(sesion.rol)) return <Navigate to="/" replace />

  return <Outlet />
}