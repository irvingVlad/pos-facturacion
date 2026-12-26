import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api, ApiError } from '../api/cliente'
import { useAuth } from '../auth/useAuth'
import { AbrirCaja } from '../componentes/AbrirCaja'
import { CerrarCaja } from '../componentes/CerrarCaja'
import { PuntoVenta } from '../componentes/PuntoVenta'
import { ResultadoCierre } from '../componentes/ResultadoCierre'
import type { Caja } from '../tipos'

export function CajaPagina() {
  const { sesion } = useAuth()
  const [caja, setCaja] = useState<Caja | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [cerrando, setCerrando] = useState(false)
  const [cajaCerrada, setCajaCerrada] = useState<Caja | null>(null)

  useEffect(() => {
    api<Caja>('/caja/actual')
      .then(setCaja)
      .catch((err) => {
        // 400 = "No tiene una caja abierta": no es un error, se muestra el formulario de apertura
        if (!(err instanceof ApiError && err.estado === 400)) {
          setError(err instanceof ApiError ? err.message : 'Ocurrió un error inesperado')
        }
      })
      .finally(() => setCargando(false))
  }, [])

  function contenido() {
    if (cargando) return <p className="text-slate-500">Cargando caja...</p>
    if (error) {
      return <div role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
    }
    if (cajaCerrada) {
      return (
        <ResultadoCierre
          caja={cajaCerrada}
          alAbrirNueva={() => {
            setCajaCerrada(null)
            setCaja(null)
          }}
        />
      )
    }
    if (!caja) return <AbrirCaja alAbrir={setCaja} />
    if (cerrando) {
      return (
        <CerrarCaja
          alCancelar={() => setCerrando(false)}
          alCerrar={(cerrada) => {
            setCerrando(false)
            setCajaCerrada(cerrada)
          }}
        />
      )
    }
    return <PuntoVenta caja={caja} alSolicitarCierre={() => setCerrando(true)} />
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6">
      <header className="mx-auto mb-6 flex max-w-6xl items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/" className="text-sm font-medium text-blue-600 hover:underline">
            ← Inicio
          </Link>
          <h1 className="text-2xl font-bold text-slate-800">Caja</h1>
        </div>
        <span className="text-sm text-slate-500">Cajero: {sesion?.nombre}</span>
      </header>

      <div className="mx-auto max-w-6xl">{contenido()}</div>
    </main>
  )
}