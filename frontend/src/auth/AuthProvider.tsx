import { useState, type ReactNode } from 'react'
import { api } from '../api/cliente'
import { AuthContexto } from './AuthContexto'
import { borrarSesion, guardarSesion, leerSesion, type Sesion } from './sesionAlmacenada'

export function AuthProvider({ children }: { children: ReactNode }) {
  // Al abrir la app se recupera la sesión guardada (si el token sigue vigente)
  const [sesion, setSesion] = useState<Sesion | null>(() => leerSesion())

  async function iniciarSesion(username: string, password: string) {
    const nueva = await api<Sesion>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    })
    guardarSesion(nueva)
    setSesion(nueva)
  }

  function cerrarSesion() {
    borrarSesion()
    setSesion(null)
  }

  return (
    <AuthContexto.Provider value={{ sesion, iniciarSesion, cerrarSesion }}>
      {children}
    </AuthContexto.Provider>
  )
}