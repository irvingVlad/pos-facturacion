export type Rol = 'ADMIN' | 'CAJERO'

export interface Sesion {
  token: string
  username: string
  nombre: string
  rol: Rol
}

const CLAVE = 'pos.sesion'

export function guardarSesion(sesion: Sesion): void {
  localStorage.setItem(CLAVE, JSON.stringify(sesion))
}

export function borrarSesion(): void {
  localStorage.removeItem(CLAVE)
}

export function leerSesion(): Sesion | null {
  try {
    const texto = localStorage.getItem(CLAVE)
    if (!texto) return null
    const sesion = JSON.parse(texto) as Sesion
    if (tokenExpirado(sesion.token)) {
      borrarSesion()
      return null
    }
    return sesion
  } catch {
    borrarSesion()
    return null
  }
}

// El JWT tiene 3 partes separadas por puntos; la segunda (payload) trae "exp" en segundos
function tokenExpirado(token: string): boolean {
  const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
  const payload = JSON.parse(atob(base64)) as { exp?: number }
  return !payload.exp || payload.exp * 1000 <= Date.now()
}