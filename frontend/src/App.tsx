import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthProvider } from './auth/AuthProvider'
import { RutaProtegida } from './auth/RutaProtegida'
import { CajaPagina } from './paginas/CajaPagina'
import { InicioPagina } from './paginas/InicioPagina'
import { LoginPagina } from './paginas/LoginPagina'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPagina />} />

          {/* Todo lo que esté dentro requiere sesión */}
          <Route element={<RutaProtegida />}>
            <Route path="/" element={<InicioPagina />} />
            <Route path="/caja" element={<CajaPagina />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App