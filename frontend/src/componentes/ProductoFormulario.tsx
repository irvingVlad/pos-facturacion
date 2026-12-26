import { useState, type FormEvent } from 'react'
import { api, ApiError } from '../api/cliente'
import type { Producto } from '../tipos'

interface Props {
  producto: Producto | null // null = producto nuevo
  alGuardar: () => void
  alCancelar: () => void
}

interface Valores {
  codigoBarras: string
  nombre: string
  precio: string
  stock: string
}

export function ProductoFormulario({ producto, alGuardar, alCancelar }: Props) {
  const [valores, setValores] = useState<Valores>({
    codigoBarras: producto?.codigoBarras ?? '',
    nombre: producto?.nombre ?? '',
    precio: producto ? producto.precio.toFixed(2) : '',
    stock: producto ? String(producto.stock) : '0',
  })
  const [errores, setErrores] = useState<Record<string, string>>({})
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null)
  const [guardando, setGuardando] = useState(false)

  function cambiar(campo: keyof Valores, valor: string) {
    setValores({ ...valores, [campo]: valor })
  }

  async function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setErrores({})
    setErrorGeneral(null)

    // Única validación local: el tipo de dato. Las reglas de negocio las valida el backend.
    if (valores.stock !== '' && !Number.isInteger(Number(valores.stock))) {
      setErrores({ stock: 'El stock debe ser un número entero' })
      return
    }

    setGuardando(true)
    try {
      await api<Producto>(producto ? `/productos/${producto.id}` : '/productos', {
        method: producto ? 'PUT' : 'POST',
        body: JSON.stringify({
          codigoBarras: valores.codigoBarras.trim(),
          nombre: valores.nombre.trim(),
          precio: valores.precio === '' ? null : Number(valores.precio),
          stock: valores.stock === '' ? null : Number(valores.stock),
        }),
      })
      alGuardar()
    } catch (err) {
      if (err instanceof ApiError && err.errores) {
        setErrores(err.errores) // 400: un mensaje por campo
      } else if (err instanceof ApiError && err.estado === 409) {
        setErrores({ codigoBarras: err.message }) // código de barras repetido
      } else {
        setErrorGeneral(err instanceof ApiError ? err.message : 'Ocurrió un error inesperado')
      }
      setGuardando(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-10 flex items-center justify-center bg-black/40 p-4"
      onKeyDown={(e) => e.key === 'Escape' && alCancelar()}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-producto"
        onSubmit={guardar}
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
      >
        <h2 id="titulo-producto" className="text-xl font-bold text-slate-800">
          {producto ? 'Editar producto' : 'Nuevo producto'}
        </h2>

        {errorGeneral && (
          <div role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorGeneral}
          </div>
        )}

        <Campo
          id="codigoBarras"
          etiqueta="Código de barras"
          valor={valores.codigoBarras}
          error={errores.codigoBarras}
          autoFocus
          alCambiar={(v) => cambiar('codigoBarras', v)}
        />
        <Campo
          id="nombre"
          etiqueta="Nombre"
          valor={valores.nombre}
          error={errores.nombre}
          alCambiar={(v) => cambiar('nombre', v)}
        />
        <div className="grid grid-cols-2 gap-4">
          <Campo
            id="precio"
            etiqueta="Precio con IVA ($)"
            tipo="number"
            paso="0.01"
            valor={valores.precio}
            error={errores.precio}
            alCambiar={(v) => cambiar('precio', v)}
          />
          <Campo
            id="stock"
            etiqueta="Stock"
            tipo="number"
            paso="1"
            valor={valores.stock}
            error={errores.stock}
            alCambiar={(v) => cambiar('stock', v)}
          />
        </div>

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
            disabled={guardando}
            className="flex-1 rounded-lg bg-blue-600 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {guardando ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </form>
    </div>
  )
}

interface CampoProps {
  id: string
  etiqueta: string
  valor: string
  error?: string
  tipo?: string
  paso?: string
  autoFocus?: boolean
  alCambiar: (valor: string) => void
}

function Campo({ id, etiqueta, valor, error, tipo = 'text', paso, autoFocus, alCambiar }: CampoProps) {
  return (
    <div className="mt-4">
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {etiqueta}
      </label>
      <input
        id={id}
        type={tipo}
        step={paso}
        autoFocus={autoFocus}
        autoComplete="off"
        value={valor}
        onChange={(e) => alCambiar(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`mt-1 w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 ${
          error
            ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
            : 'border-slate-300 focus:border-blue-500 focus:ring-blue-200'
        }`}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}