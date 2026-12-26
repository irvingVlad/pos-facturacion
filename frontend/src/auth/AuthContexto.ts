import { createContext } from 'react'
import type { Sesion } from './sesionAlmacenada'

export interface AuthValor {
  sesion: Sesion | null
  iniciarSesion: (username: string, password: string) => Promise<void>
  cerrarSesion: () => void
}

export const AuthContexto = createContext<AuthValor | null>(null)