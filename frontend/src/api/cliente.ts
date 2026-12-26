import { borrarSesion, leerSesion } from '../auth/sesionAlmacenada'

export class ApiError extends Error {
  estado: number
  errores?: Record<string, string>

  constructor(estado: number, mensaje: string, errores?: Record<string, string>) {
    super(mensaje)
    this.name = 'ApiError'
    this.estado = estado
    this.errores = errores
  }
}

// Hace la petición con token y convierte cualquier error en ApiError
async function peticion(ruta: string, opciones: RequestInit): Promise<Response> {
  const sesion = leerSesion()
  const cabeceras = new Headers(opciones.headers)
  if (opciones.body && !cabeceras.has('Content-Type')) {
    cabeceras.set('Content-Type', 'application/json')
  }
  if (sesion) {
    cabeceras.set('Authorization', `Bearer ${sesion.token}`)
  }

  let respuesta: Response
  try {
    respuesta = await fetch(`/api${ruta}`, { ...opciones, headers: cabeceras })
  } catch {
    throw new ApiError(0, 'No se pudo conectar con el servidor')
  }

  // Había sesión pero el backend la rechazó: el token expiró o fue invalidado
  if (respuesta.status === 401 && sesion) {
    borrarSesion()
    window.location.assign('/login')
    throw new ApiError(401, 'La sesión expiró. Inicie sesión de nuevo.')
  }

  if (!respuesta.ok) {
    const cuerpo = await respuesta.json().catch(() => null)
    if (!cuerpo && respuesta.status >= 500) {
      throw new ApiError(respuesta.status, 'El servidor no responde. Intente más tarde.')
    }
    throw new ApiError(respuesta.status, cuerpo?.mensaje ?? `Error ${respuesta.status}`, cuerpo?.errores)
  }

  return respuesta
}

export async function api<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  const respuesta = await peticion(ruta, opciones)
  if (respuesta.status === 204) return undefined as T
  return (await respuesta.json()) as T
}

export async function apiArchivo(ruta: string): Promise<Blob> {
  const respuesta = await peticion(ruta, {})
  return respuesta.blob()
}