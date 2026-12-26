import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api, ApiError } from '../api/cliente'
import type { Caja, ResumenVentas } from '../tipos'
import { estiloArqueo, fechaHora } from '../util/arqueo'
import { aCentavos, dinero } from '../util/dinero'
import { formatearFecha, haceDias, hoy, inicioDeMes } from '../util/fechas'

export function ReportesPagina() {
  const [desde, setDesde] = useState(hoy())
  const [hasta, setHasta] = useState(hoy())
  const [resumen, setResumen] = useState<ResumenVentas | null>(null)
  const [cajas, setCajas] = useState<Caja[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!desde || !hasta) return
    let vigente = true
    setCargando(true)
    const rango = `desde=${desde}&hasta=${hasta}`

    // Las dos consultas salen al mismo tiempo, no una después de la otra
    Promise.all([
      api<ResumenVentas>(`/reportes/ventas?${rango}`),
      api<Caja[]>(`/reportes/cajas?${rango}`),
    ])
      .then(([datosVentas, datosCajas]) => {
        if (!vigente) return
        setResumen(datosVentas)
        setCajas(datosCajas)
        setError(null)
      })
      .catch((err) => {
        if (vigente) setError(err instanceof ApiError ? err.message : 'Ocurrió un error inesperado')
      })
      .finally(() => {
        if (vigente) setCargando(false)
      })

    return () => {
      vigente = false
    }
  }, [desde, hasta])

  function aplicarRango(nuevoDesde: string) {
    setDesde(nuevoDesde)
    setHasta(hoy())
  }

  const totalCentavos = resumen ? aCentavos(resumen.totalVendido) : 0

  return (
    <main className="min-h-screen bg-slate-100 p-6">
      <header className="mx-auto mb-6 flex max-w-6xl items-center gap-4">
        <Link to="/" className="text-sm font-medium text-blue-600 hover:underline">
          ← Inicio
        </Link>
        <h1 className="text-2xl font-bold text-slate-800">Reportes</h1>
      </header>

      <div className="mx-auto max-w-6xl space-y-6">
        {/* Filtros */}
        <section className="flex flex-wrap items-end gap-4 rounded-xl bg-white p-6 shadow">
          <div>
            <label htmlFor="desde" className="block text-sm font-medium text-slate-700">Desde</label>
            <input
              id="desde"
              type="date"
              max={hoy()}
              value={desde}
              onChange={(e) => setDesde(e.target.value)}
              className="mt-1 rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            />
          </div>
          <div>
            <label htmlFor="hasta" className="block text-sm font-medium text-slate-700">Hasta</label>
            <input
              id="hasta"
              type="date"
              max={hoy()}
              value={hasta}
              onChange={(e) => setHasta(e.target.value)}
              className="mt-1 rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            />
          </div>
          <div className="flex gap-2">
            <Atajo texto="Hoy" alClic={() => aplicarRango(hoy())} />
            <Atajo texto="Últimos 7 días" alClic={() => aplicarRango(haceDias(6))} />
            <Atajo texto="Este mes" alClic={() => aplicarRango(inicioDeMes())} />
          </div>
          {cargando && <span className="text-sm text-slate-400">Actualizando...</span>}
        </section>

        {error && (
          <div role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
        )}

        {resumen && !error && (
          <div className={`space-y-6 transition-opacity ${cargando ? 'opacity-60' : ''}`}>
            {/* Tarjetas de resumen */}
            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Indicador titulo="Total vendido" valor={dinero(resumen.totalVendido)} destacado />
              <Indicador titulo="Ventas" valor={String(resumen.cantidadVentas)} />
              <Indicador titulo="IVA (13%)" valor={dinero(resumen.totalIva)} />
              <Indicador titulo="Ticket promedio" valor={dinero(resumen.ticketPromedio)} />
            </section>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Por día */}
              <section className="rounded-xl bg-white p-6 shadow">
                <h2 className="font-semibold text-slate-800">Ventas por día</h2>
                {resumen.porDia.length === 0 ? (
                  <SinDatos />
                ) : (
                  <table className="mt-4 w-full text-left text-sm">
                    <thead className="border-b text-slate-500">
                      <tr>
                        <th className="py-2 font-medium">Fecha</th>
                        <th className="py-2 text-right font-medium">Ventas</th>
                        <th className="py-2 text-right font-medium">IVA</th>
                        <th className="py-2 text-right font-medium">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {resumen.porDia.map((d) => (
                        <tr key={d.fecha} className="border-b last:border-0">
                          <td className="py-2">{formatearFecha(d.fecha)}</td>
                          <td className="py-2 text-right">{d.cantidadVentas}</td>
                          <td className="py-2 text-right">{dinero(d.iva)}</td>
                          <td className="py-2 text-right font-semibold">{dinero(d.total)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </section>

              {/* Por cajero */}
              <section className="rounded-xl bg-white p-6 shadow">
                <h2 className="font-semibold text-slate-800">Ventas por cajero</h2>
                {resumen.porCajero.length === 0 ? (
                  <SinDatos />
                ) : (
                  <ul className="mt-4 space-y-4">
                    {resumen.porCajero.map((c) => {
                      const porcentaje = totalCentavos > 0 ? (aCentavos(c.total) / totalCentavos) * 100 : 0
                      return (
                        <li key={c.cajero}>
                          <div className="flex justify-between text-sm">
                            <span className="font-medium text-slate-800">{c.cajero}</span>
                            <span className="text-slate-600">
                              {c.cantidadVentas} {c.cantidadVentas === 1 ? 'venta' : 'ventas'} · {' '}
                              <strong>{dinero(c.total)}</strong>
                            </span>
                          </div>
                          <div className="mt-1 h-2 rounded-full bg-slate-100">
                            <div
                              className="h-2 rounded-full bg-blue-500"
                              style={{ width: `${porcentaje}%` }}
                              aria-hidden="true"
                            />
                          </div>
                          <span className="text-xs text-slate-400">{porcentaje.toFixed(0)}% del total</span>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </section>
            </div>

            {/* Cajas cerradas */}
            <section className="rounded-xl bg-white p-6 shadow">
              <h2 className="font-semibold text-slate-800">Cajas cerradas</h2>
              {cajas.length === 0 ? (
                <SinDatos />
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b text-slate-500">
                      <tr>
                        <th className="py-2 font-medium">Caja</th>
                        <th className="py-2 font-medium">Cajero</th>
                        <th className="py-2 font-medium">Apertura</th>
                        <th className="py-2 font-medium">Cierre</th>
                        <th className="py-2 text-right font-medium">Ventas</th>
                        <th className="py-2 text-right font-medium">Esperado</th>
                        <th className="py-2 text-right font-medium">Contado</th>
                        <th className="py-2 text-right font-medium">Arqueo</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cajas.map((c) => {
                        const diferencia = aCentavos(c.diferencia ?? 0)
                        const estilo = estiloArqueo(diferencia)
                        return (
                          <tr key={c.id} className="border-b last:border-0">
                            <td className="py-2">#{c.id}</td>
                            <td className="py-2">{c.cajero}</td>
                            <td className="py-2">{fechaHora(c.fechaApertura)}</td>
                            <td className="py-2">{c.fechaCierre ? fechaHora(c.fechaCierre) : '—'}</td>
                            <td className="py-2 text-right">{c.cantidadVentas}</td>
                            <td className="py-2 text-right">{dinero(c.efectivoEsperado)}</td>
                            <td className="py-2 text-right">{dinero(c.efectivoContado ?? 0)}</td>
                            <td className="py-2 text-right">
                              <span
                                title={c.observacion ?? undefined}
                                className={`rounded-full px-2 py-0.5 text-xs font-semibold ${estilo.fondo} ${estilo.texto}`}
                              >
                                {estilo.etiqueta} {diferencia !== 0 && dinero(c.diferencia ?? 0)}
                              </span>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  )
}

function Atajo({ texto, alClic }: { texto: string; alClic: () => void }) {
  return (
    <button
      onClick={alClic}
      className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
    >
      {texto}
    </button>
  )
}

function Indicador({ titulo, valor, destacado }: { titulo: string; valor: string; destacado?: boolean }) {
  return (
    <div className={`rounded-xl p-6 shadow ${destacado ? 'bg-blue-600 text-white' : 'bg-white'}`}>
      <p className={`text-sm ${destacado ? 'text-blue-100' : 'text-slate-500'}`}>{titulo}</p>
      <p className={`mt-1 text-3xl font-bold ${destacado ? '' : 'text-slate-800'}`}>{valor}</p>
    </div>
  )
}

function SinDatos() {
  return <p className="py-8 text-center text-sm text-slate-400">Sin datos en este rango</p>
}