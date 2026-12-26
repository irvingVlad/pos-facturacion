import { Link } from 'react-router'
import { useAuth } from '../auth/useAuth'

export function InicioPagina() {
  const { sesion, cerrarSesion } = useAuth()
  if (!sesion) return null

  const esAdmin = sesion.rol === 'ADMIN'

  return (
    <main className="min-h-screen bg-slate-100 p-6">
      <header className="mx-auto flex max-w-4xl items-center justify-between rounded-xl bg-white px-6 py-4 shadow">
        <div>
          <p className="text-lg font-semibold text-slate-800">Hola, {sesion.nombre}</p>
          <span className="mt-1 inline-block rounded-full bg-blue-100 px-3 py-0.5 text-xs font-semibold text-blue-700">
            {esAdmin ? 'Administrador' : 'Cajero'}
          </span>
        </div>
        <button
          onClick={cerrarSesion}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cerrar sesión
        </button>
      </header>

      <section className="mx-auto mt-6 grid max-w-4xl gap-4 sm:grid-cols-3">
        <Tarjeta titulo="Caja" descripcion="Vender y cerrar caja" ruta="/caja" />
        {esAdmin && <Tarjeta titulo="Productos" descripcion="Catálogo e inventario" ruta="/productos" />}
        {esAdmin && <Tarjeta titulo="Reportes" descripcion="Ventas y arqueos" ruta="/reportes" />}
      </section>
    </main>
  )
}

function Tarjeta({ titulo, descripcion, ruta }: { titulo: string; descripcion: string; ruta?: string }) {
  const contenido = (
    <>
      <h2 className="font-semibold text-slate-800">{titulo}</h2>
      <p className="mt-1 text-sm text-slate-500">{descripcion}</p>
      {!ruta && <p className="mt-4 text-xs font-medium text-slate-400">Próximamente</p>}
    </>
  )

  if (!ruta) return <div className="rounded-xl bg-white p-6 shadow">{contenido}</div>

  return (
    <Link to={ruta} className="rounded-xl bg-white p-6 shadow transition hover:-translate-y-0.5 hover:shadow-md">
      {contenido}
    </Link>
  )
}