import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api, ApiError } from '../api/cliente'
import { ProductoFormulario } from '../componentes/ProductoFormulario'
import type { Producto } from '../tipos'
import { dinero } from '../util/dinero'

const STOCK_BAJO = 10

export function ProductosPagina() {
  const [productos, setProductos] = useState<Producto[]>([])
  const [busqueda, setBusqueda] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  // undefined = formulario cerrado, null = producto nuevo, Producto = edición
  const [editando, setEditando] = useState<Producto | null | undefined>(undefined)
  const [recarga, setRecarga] = useState(0)

  useEffect(() => {
    let vigente = true
    // Espera 300 ms después de la última tecla antes de consultar (debounce)
    const temporizador = setTimeout(() => {
      const texto = busqueda.trim()
      api<Producto[]>(`/productos${texto ? `?nombre=${encodeURIComponent(texto)}` : ''}`)
        .then((lista) => {
          if (!vigente) return // llegó la respuesta de una búsqueda vieja: se ignora
          setProductos(lista)
          setError(null)
        })
        .catch((err) => {
          if (vigente) setError(err instanceof ApiError ? err.message : 'Ocurrió un error inesperado')
        })
        .finally(() => {
          if (vigente) setCargando(false)
        })
    }, 300)

    return () => {
      vigente = false
      clearTimeout(temporizador)
    }
  }, [busqueda, recarga])

  function alGuardar() {
    setAviso(editando ? 'Producto actualizado' : 'Producto creado')
    setEditando(undefined)
    setRecarga((r) => r + 1)
  }

  async function desactivar(producto: Producto) {
    if (!window.confirm(`¿Desactivar "${producto.nombre}"? Ya no se podrá vender en caja.`)) return
    setAviso(null)
    try {
      await api<void>(`/productos/${producto.id}`, { method: 'DELETE' })
      setAviso(`"${producto.nombre}" fue desactivado`)
      setRecarga((r) => r + 1)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Ocurrió un error inesperado')
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6">
      <header className="mx-auto mb-6 flex max-w-6xl items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/" className="text-sm font-medium text-blue-600 hover:underline">
            ← Inicio
          </Link>
          <h1 className="text-2xl font-bold text-slate-800">Productos</h1>
        </div>
        <button
          onClick={() => {
            setAviso(null)
            setEditando(null)
          }}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          + Nuevo producto
        </button>
      </header>

      <section className="mx-auto max-w-6xl rounded-xl bg-white p-6 shadow">
        <label htmlFor="busqueda" className="sr-only">
          Buscar por nombre
        </label>
        <input
          id="busqueda"
          type="search"
          placeholder="Buscar por nombre..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:max-w-sm"
        />

        {aviso && (
          <div role="status" className="mt-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
            {aviso}
          </div>
        )}
        {error && (
          <div role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {cargando ? (
          <p className="py-12 text-center text-slate-400">Cargando productos...</p>
        ) : productos.length === 0 ? (
          <p className="py-12 text-center text-slate-400">
            {busqueda.trim() ? 'Ningún producto coincide con la búsqueda' : 'Todavía no hay productos'}
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b text-slate-500">
                <tr>
                  <th className="py-2 font-medium">Código</th>
                  <th className="py-2 font-medium">Nombre</th>
                  <th className="py-2 text-right font-medium">Precio</th>
                  <th className="py-2 text-right font-medium">Stock</th>
                  <th className="py-2 text-right font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {productos.map((p) => (
                  <tr key={p.id} className="border-b last:border-0">
                    <td className="py-3 font-mono text-slate-600">{p.codigoBarras}</td>
                    <td className="py-3 font-medium text-slate-800">{p.nombre}</td>
                    <td className="py-3 text-right">{dinero(p.precio)}</td>
                    <td className="py-3 text-right">
                      {p.stock <= STOCK_BAJO ? (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                          {p.stock} · Stock bajo
                        </span>
                      ) : (
                        p.stock
                      )}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => {
                          setAviso(null)
                          setEditando(p)
                        }}
                        className="font-medium text-blue-600 hover:underline"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => desactivar(p)}
                        className="ml-4 font-medium text-red-600 hover:underline"
                      >
                        Desactivar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {editando !== undefined && (
        <ProductoFormulario
          producto={editando}
          alGuardar={alGuardar}
          alCancelar={() => setEditando(undefined)}
        />
      )}
    </main>
  )
}