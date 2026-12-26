import { Link } from 'react-router'
import type { Caja } from '../tipos'
import { estiloArqueo, fechaHora } from '../util/arqueo'
import { aCentavos, dinero, formatearCentavos } from '../util/dinero'

interface Props {
  caja: Caja
  alAbrirNueva: () => void
}

export function ResultadoCierre({ caja, alAbrirNueva }: Props) {
  const diferenciaCentavos = aCentavos(caja.diferencia ?? 0)
  const estilo = estiloArqueo(diferenciaCentavos)

  return (
    <div className="mx-auto max-w-md rounded-xl bg-white p-8 shadow">
      <p className="text-center text-sm font-medium text-slate-500">Caja #{caja.id} cerrada</p>

      <div className={`mt-4 rounded-xl py-6 text-center ${estilo.fondo}`}>
        <p className={`text-3xl font-bold ${estilo.texto}`}>{estilo.etiqueta}</p>
        <p className={`mt-1 text-lg font-semibold ${estilo.texto}`}>{formatearCentavos(diferenciaCentavos)}</p>
      </div>

      <dl className="mt-6 space-y-2 text-sm text-slate-600">
        <Fila etiqueta="Cajero" valor={caja.cajero} />
        <Fila etiqueta="Apertura" valor={fechaHora(caja.fechaApertura)} />
        {caja.fechaCierre && <Fila etiqueta="Cierre" valor={fechaHora(caja.fechaCierre)} />}
        <Fila etiqueta="Fondo inicial" valor={dinero(caja.montoInicial)} />
        <Fila etiqueta="Ventas realizadas" valor={String(caja.cantidadVentas)} />
        <Fila etiqueta="Total vendido" valor={dinero(caja.totalVentas)} />
        <Fila etiqueta="Efectivo esperado" valor={dinero(caja.efectivoEsperado)} />
        <Fila etiqueta="Efectivo contado" valor={dinero(caja.efectivoContado ?? 0)} />
        {caja.observacion && <Fila etiqueta="Observación" valor={caja.observacion} />}
      </dl>

      <div className="mt-8 flex gap-3">
        <Link
          to="/"
          className="flex-1 rounded-lg border border-slate-300 py-2 text-center font-semibold text-slate-700 hover:bg-slate-50"
        >
          Ir al inicio
        </Link>
        <button
          onClick={alAbrirNueva}
          className="flex-1 rounded-lg bg-blue-600 py-2 font-semibold text-white hover:bg-blue-700"
        >
          Abrir nueva caja
        </button>
      </div>
    </div>
  )
}

function Fila({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt>{etiqueta}</dt>
      <dd className="text-right font-medium text-slate-800">{valor}</dd>
    </div>
  )
}