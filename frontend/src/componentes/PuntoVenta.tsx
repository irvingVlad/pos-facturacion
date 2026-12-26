import { useRef, useState, type FormEvent } from 'react'
import { api, apiArchivo, ApiError } from '../api/cliente'
import type { Caja, Producto, Venta } from '../tipos'
import { aCentavos, dinero, formatearCentavos } from '../util/dinero'

interface ItemCarrito {
  producto: Producto
  cantidad: number
}

const BILLETES = [1, 5, 10, 20]

export function PuntoVenta({ caja, alSolicitarCierre }: { caja: Caja; alSolicitarCierre: () => void }) {
  const [codigo, setCodigo] = useState('')
  const [carrito, setCarrito] = useState<ItemCarrito[]>([])
  const [efectivo, setEfectivo] = useState('')
  const [mensaje, setMensaje] = useState<string | null>(null)
  const [buscando, setBuscando] = useState(false)
  const [cobrando, setCobrando] = useState(false)
  const [ventaRealizada, setVentaRealizada] = useState<Venta | null>(null)
  const campoCodigo = useRef<HTMLInputElement>(null)

  // Cálculos en centavos (enteros). El precio ya incluye IVA, igual que en el backend.
  const totalCentavos = carrito.reduce((suma, i) => suma + aCentavos(i.producto.precio) * i.cantidad, 0)
  const subtotalCentavos = Math.round(totalCentavos / 1.13)
  const ivaCentavos = totalCentavos - subtotalCentavos
  const efectivoValido = efectivo.trim() !== '' && Number.isFinite(Number(efectivo))
  const efectivoCentavos = efectivoValido ? aCentavos(Number(efectivo)) : 0
  const cambioCentavos = efectivoCentavos - totalCentavos
  const puedeCobrar = carrito.length > 0 && efectivoValido && cambioCentavos >= 0 && !cobrando

  function enfocarCodigo() {
    setTimeout(() => campoCodigo.current?.focus(), 0)
  }

  // El lector de código de barras funciona como un teclado: escribe el código y presiona Enter
  async function agregarPorCodigo(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const texto = codigo.trim()
    if (!texto || buscando) return
    setBuscando(true)
    setMensaje(null)
    try {
      const producto = await api<Producto>(`/productos/codigo/${encodeURIComponent(texto)}`)
      agregar(producto)
    } catch (err) {
      setMensaje(err instanceof ApiError ? err.message : 'Ocurrió un error inesperado')
    } finally {
      setCodigo('')
      setBuscando(false)
      enfocarCodigo()
    }
  }

  function agregar(producto: Producto) {
    const existente = carrito.find((i) => i.producto.id === producto.id)
    const cantidadNueva = (existente?.cantidad ?? 0) + 1
    if (cantidadNueva > producto.stock) {
      setMensaje(`Stock insuficiente: solo hay ${producto.stock} de ${producto.nombre}`)
      return
    }
    setCarrito(
      existente
        ? carrito.map((i) => (i.producto.id === producto.id ? { producto, cantidad: cantidadNueva } : i))
        : [...carrito, { producto, cantidad: 1 }],
    )
  }

  function cambiarCantidad(id: number, delta: number) {
    setMensaje(null)
    setCarrito(
      carrito.flatMap((i) => {
        if (i.producto.id !== id) return [i]
        const nueva = i.cantidad + delta
        if (nueva <= 0) return []
        if (nueva > i.producto.stock) {
          setMensaje(`Stock insuficiente: solo hay ${i.producto.stock} de ${i.producto.nombre}`)
          return [i]
        }
        return [{ ...i, cantidad: nueva }]
      }),
    )
    enfocarCodigo()
  }

  function quitar(id: number) {
    setCarrito(carrito.filter((i) => i.producto.id !== id))
    enfocarCodigo()
  }

  async function cobrar(evento?: FormEvent<HTMLFormElement>) {
    evento?.preventDefault()
    if (!puedeCobrar) return
    setCobrando(true)
    setMensaje(null)
    try {
      const venta = await api<Venta>('/ventas', {
        method: 'POST',
        body: JSON.stringify({
          items: carrito.map((i) => ({ productoId: i.producto.id, cantidad: i.cantidad })),
          efectivoRecibido: efectivoCentavos / 100,
        }),
      })
      setVentaRealizada(venta)
    } catch (err) {
      setMensaje(err instanceof ApiError ? err.message : 'Ocurrió un error inesperado')
    } finally {
      setCobrando(false)
    }
  }

  async function imprimirTicket(idVenta: number) {
    try {
      const pdf = await apiArchivo(`/ventas/${idVenta}/ticket`)
      const url = URL.createObjectURL(pdf)
      window.open(url, '_blank')
      setTimeout(() => URL.revokeObjectURL(url), 60_000)
    } catch (err) {
      setMensaje(err instanceof ApiError ? err.message : 'No se pudo generar el ticket')
    }
  }

  function nuevaVenta() {
    setVentaRealizada(null)
    setCarrito([])
    setEfectivo('')
    setMensaje(null)
    enfocarCodigo()
  }

  const horaApertura = new Date(caja.fechaApertura).toLocaleTimeString('es-SV', {
    hour: '2-digit',
    minute: '2-digit',
  })

  // ----- Pantalla de venta realizada -----
  if (ventaRealizada) {
    return (
      <div className="mx-auto max-w-md rounded-xl bg-white p-8 text-center shadow">
        <p className="text-sm font-medium text-green-600">Venta registrada</p>
        <h2 className="mt-1 text-2xl font-bold text-slate-800">{ventaRealizada.numero}</h2>
        <p className="mt-6 text-sm text-slate-500">Cambio a entregar</p>
        <p className="text-5xl font-bold text-slate-900">{dinero(ventaRealizada.cambio)}</p>
        <p className="mt-2 text-sm text-slate-500">
          Total {dinero(ventaRealizada.total)} · Recibido {dinero(ventaRealizada.efectivoRecibido)}
        </p>

        {mensaje && (
          <div role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {mensaje}
          </div>
        )}

        <div className="mt-8 flex gap-3">
          <button
            onClick={() => imprimirTicket(ventaRealizada.id)}
            className="flex-1 rounded-lg border border-slate-300 py-2 font-semibold text-slate-700 hover:bg-slate-50"
          >
            Imprimir ticket
          </button>
          <button
            autoFocus
            onClick={nuevaVenta}
            className="flex-1 rounded-lg bg-blue-600 py-2 font-semibold text-white hover:bg-blue-700"
          >
            Nueva venta
          </button>
        </div>
      </div>
    )
  }

  // ----- Pantalla de venta -----
  return (
    <div>
        <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-slate-500">
          Caja #{caja.id} · Abierta a las {horaApertura} · Fondo {dinero(caja.montoInicial)}
        </p>
        <button
          onClick={alSolicitarCierre}
          disabled={carrito.length > 0}
          title={carrito.length > 0 ? 'Termine o vacíe la venta actual antes de cerrar' : undefined}
          className="rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cerrar caja
        </button>
    </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Columna izquierda: escaneo y carrito */}
        <section className="rounded-xl bg-white p-6 shadow lg:col-span-2">
          <form onSubmit={agregarPorCodigo}>
            <label htmlFor="codigo" className="block text-sm font-medium text-slate-700">
              Código de barras
            </label>
            <input
              id="codigo"
              ref={campoCodigo}
              autoFocus
              autoComplete="off"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
              placeholder="Escanee o escriba el código y presione Enter"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            />
          </form>

          {mensaje && (
            <div role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {mensaje}
            </div>
          )}

          {carrito.length === 0 ? (
            <p className="py-16 text-center text-slate-400">El carrito está vacío</p>
          ) : (
            <table className="mt-6 w-full text-left text-sm">
              <thead className="border-b text-slate-500">
                <tr>
                  <th className="py-2 font-medium">Producto</th>
                  <th className="py-2 text-right font-medium">Precio</th>
                  <th className="py-2 text-center font-medium">Cantidad</th>
                  <th className="py-2 text-right font-medium">Subtotal</th>
                  <th className="py-2"></th>
                </tr>
              </thead>
              <tbody>
                {carrito.map((item) => (
                  <tr key={item.producto.id} className="border-b last:border-0">
                    <td className="py-3 font-medium text-slate-800">{item.producto.nombre}</td>
                    <td className="py-3 text-right">{dinero(item.producto.precio)}</td>
                    <td className="py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => cambiarCantidad(item.producto.id, -1)}
                          aria-label={`Quitar una unidad de ${item.producto.nombre}`}
                          className="h-7 w-7 rounded border border-slate-300 hover:bg-slate-50"
                        >
                          −
                        </button>
                        <span className="w-6 text-center font-semibold">{item.cantidad}</span>
                        <button
                          onClick={() => cambiarCantidad(item.producto.id, 1)}
                          aria-label={`Agregar una unidad de ${item.producto.nombre}`}
                          className="h-7 w-7 rounded border border-slate-300 hover:bg-slate-50"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="py-3 text-right font-semibold">
                      {formatearCentavos(aCentavos(item.producto.precio) * item.cantidad)}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => quitar(item.producto.id)}
                        className="text-sm text-red-600 hover:underline"
                      >
                        Quitar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        {/* Columna derecha: cobro */}
        <form onSubmit={cobrar} className="rounded-xl bg-white p-6 shadow">
          <dl className="space-y-1 text-sm text-slate-600">
            <div className="flex justify-between">
              <dt>Subtotal (sin IVA)</dt>
              <dd>{formatearCentavos(subtotalCentavos)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>IVA 13%</dt>
              <dd>{formatearCentavos(ivaCentavos)}</dd>
            </div>
          </dl>
          <div className="mt-3 flex items-end justify-between border-t pt-3">
            <span className="font-semibold text-slate-700">TOTAL</span>
            <span className="text-4xl font-bold text-slate-900">{formatearCentavos(totalCentavos)}</span>
          </div>

          <label htmlFor="efectivo" className="mt-6 block text-sm font-medium text-slate-700">
            Efectivo recibido ($)
          </label>
          <input
            id="efectivo"
            type="number"
            min="0"
            step="0.01"
            value={efectivo}
            onChange={(e) => setEfectivo(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          />

          <div className="mt-2 grid grid-cols-5 gap-2">
            <button
              type="button"
              onClick={() => setEfectivo((totalCentavos / 100).toFixed(2))}
              disabled={carrito.length === 0}
              className="rounded border border-slate-300 py-1 text-xs font-medium hover:bg-slate-50 disabled:opacity-50"
            >
              Exacto
            </button>
            {BILLETES.map((billete) => (
              <button
                key={billete}
                type="button"
                onClick={() => setEfectivo(String(billete))}
                className="rounded border border-slate-300 py-1 text-xs font-medium hover:bg-slate-50"
              >
                ${billete}
              </button>
            ))}
          </div>

          <div className="mt-6 flex items-end justify-between">
            <span className="font-semibold text-slate-700">Cambio</span>
            <span className={`text-2xl font-bold ${cambioCentavos < 0 ? 'text-red-600' : 'text-green-600'}`}>
              {efectivoValido && carrito.length > 0 ? formatearCentavos(cambioCentavos) : '—'}
            </span>
          </div>

          <button
            type="submit"
            disabled={!puedeCobrar}
            className="mt-6 w-full rounded-lg bg-green-600 py-3 text-lg font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cobrando ? 'Cobrando...' : 'Cobrar'}
          </button>
        </form>
      </div>
    </div>
  )
}