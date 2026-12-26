import { useState, type FormEvent } from 'react'
import { api, ApiError } from '../api/cliente'
import type { Caja } from '../tipos'

export function AbrirCaja({ alAbrir }: { alAbrir: (caja: Caja) => void }) {
  const [monto, setMonto] = useState('20.00')
  const [error, setError] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const valor = Number(monto)
    if (monto.trim() === '' || !Number.isFinite(valor) || valor < 0) {
      setError('Ingrese un monto inicial válido')
      return
    }
    setEnviando(true)
    setError(null)
    try {
      const caja = await api<Caja>('/caja/abrir', {
        method: 'POST',
        body: JSON.stringify({ montoInicial: valor }),
      })
      alAbrir(caja)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Ocurrió un error inesperado')
      setEnviando(false)
    }
  }

  return (
    <form onSubmit={enviar} className="mx-auto max-w-sm rounded-xl bg-white p-8 shadow">
      <h2 className="text-xl font-bold text-slate-800">Abrir caja</h2>
      <p className="mt-1 text-sm text-slate-500">
        Ingrese el fondo inicial en efectivo para dar cambio.
      </p>

      {error && (
        <div role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <label htmlFor="monto" className="mt-6 block text-sm font-medium text-slate-700">
        Monto inicial ($)
      </label>
      <input
        id="monto"
        type="number"
        min="0"
        step="0.01"
        autoFocus
        value={monto}
        onChange={(e) => setMonto(e.target.value)}
        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
      />

      <button
        type="submit"
        disabled={enviando}
        className="mt-6 w-full rounded-lg bg-blue-600 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
      >
        {enviando ? 'Abriendo...' : 'Abrir caja'}
      </button>
    </form>
  )
}