import { useEffect, useState, type FormEvent } from 'react'
import { api, ApiError } from '../api/cliente'
import type { Caja } from '../tipos'
import { estiloArqueo } from '../util/arqueo'
import { aCentavos, dinero, formatearCentavos } from '../util/dinero'

interface Props {
  alCerrar: (caja: Caja) => void
  alCancelar: () => void
}

export function CerrarCaja({ alCerrar, alCancelar }: Props) {
  const [resumen, setResumen] = useState<Caja | null>(null)
  const [contado, setContado] = useState('')
  const [observacion, setObservacion] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  // Se piden los totales actualizados: durante el turno hubo ventas nuevas
  useEffect(() => {
    api<Caja>('/caja/actual')
      .then(setResumen)
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Ocurrió un error inesperado'))
  }, [])

  const contadoValido = contado.trim() !== '' && Number.isFinite(Number(contado)) && Number(contado) >= 0
  const diferenciaCentavos =
    resumen && contadoValido ? aCentavos(Number(contado)) - aCentavos(resumen.efectivoEsperado) : null

  async function confirmar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (!contadoValido || enviando) return
    setEnviando(true)
    setError(null)
    try {
      const cerrada = await api<Caja>('/caja/cerrar', {
        method: 'POST',
        body: JSON.stringify({
          efectivoContado: aCentavos(Number(contado)) / 100,
          observacion: observacion.trim() || null,
        }),
      })
      alCerrar(cerrada)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Ocurrió un error inesperado')
      setEnviando(false)
    }
  }

  if (!resumen) {
    return (
      <div className="mx-auto max-w-md rounded-xl bg-white p-8 shadow">
        {error ? (
          <div role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
        ) : (
          <p className="text-slate-500">Cargando resumen de la caja...</p>
        )}
      </div>
    )
  }

  const estilo = diferenciaCentavos !== null ? estiloArqueo(diferenciaCentavos) : null

  return (
    <form onSubmit={confirmar} className="mx-auto max-w-md rounded-xl bg-white p-8 shadow">
      <h2 className="text-xl font-bold text-slate-800">Cerrar caja #{resumen.id}</h2>
      <p className="mt-1 text-sm text-slate-500">Cuente el efectivo de la gaveta e ingrese el total.</p>

      <dl className="mt-6 space-y-2 text-sm">
        <Fila etiqueta="Fondo inicial" valor={dinero(resumen.montoInicial)} />
        <Fila etiqueta="Ventas realizadas" valor={String(resumen.cantidadVentas)} />
        <Fila etiqueta="Total vendido" valor={dinero(resumen.totalVentas)} />
        <div className="flex justify-between border-t pt-2 text-base font-semibold text-slate-800">
          <dt>Efectivo esperado</dt>
          <dd>{dinero(resumen.efectivoEsperado)}</dd>
        </div>
      </dl>

      {error && (
        <div role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <label htmlFor="contado" className="mt-6 block text-sm font-medium text-slate-700">
        Efectivo contado ($)
      </label>
      <input
        id="contado"
        type="number"
        min="0"
        step="0.01"
        autoFocus
        value={contado}
        onChange={(e) => setContado(e.target.value)}
        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
      />

      {estilo && diferenciaCentavos !== null && (
        <div className={`mt-3 flex justify-between rounded-lg px-4 py-3 text-sm font-semibold ${estilo.fondo} ${estilo.texto}`}>
          <span>{estilo.etiqueta}</span>
          <span>{formatearCentavos(diferenciaCentavos)}</span>
        </div>
      )}

      <label htmlFor="observacion" className="mt-4 block text-sm font-medium text-slate-700">
        Observación (opcional)
      </label>
      <textarea
        id="observacion"
        rows={2}
        maxLength={255}
        value={observacion}
        onChange={(e) => setObservacion(e.target.value)}
        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
      />

      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={alCancelar}
          className="flex-1 rounded-lg border border-slate-300 py-2 font-semibold text-slate-700 hover:bg-slate-50"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={!contadoValido || enviando}
          className="flex-1 rounded-lg bg-red-600 py-2 font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {enviando ? 'Cerrando...' : 'Confirmar cierre'}
        </button>
      </div>
    </form>
  )
}

function Fila({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className="flex justify-between text-slate-600">
      <dt>{etiqueta}</dt>
      <dd>{valor}</dd>
    </div>
  )
}