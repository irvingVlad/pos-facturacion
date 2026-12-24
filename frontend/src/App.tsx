import { useEffect, useState } from 'react'

function App() {
  const [estado, setEstado] = useState('Comprobando conexión con el backend...')

  useEffect(() => {
    // Sin token, el backend debe responder 401: eso confirma que el proxy llega a Spring
    fetch('/api/productos')
      .then((respuesta) =>
        setEstado(
          respuesta.status === 401
            ? '✅ Backend conectado (responde 401: requiere iniciar sesión)'
            : `⚠️ Respuesta inesperada: ${respuesta.status}`,
        ),
      )
      .catch(() => setEstado('❌ No se pudo conectar con el backend'))
  }, [])

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100">
      <div className="rounded-xl bg-white p-8 text-center shadow">
        <h1 className="text-2xl font-bold text-slate-800">POS Facturación</h1>
        <p className="mt-4 text-slate-600">{estado}</p>
      </div>
    </main>
  )
}

export default App