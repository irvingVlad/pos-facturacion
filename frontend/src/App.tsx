import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthProvider } from './auth/AuthProvider'
import { RutaProtegida } from './auth/RutaProtegida'
import { CajaPagina } from './paginas/CajaPagina'
import { InicioPagina } from './paginas/InicioPagina'
import { LoginPagina } from './paginas/LoginPagina'
import { ProductosPagina } from './paginas/ProductosPagina'
import { ReportesPagina } from './paginas/ReportesPagina'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPagina />} />

          {/* Requieren sesión (cualquier rol) */}
          <Route element={<RutaProtegida />}>
            <Route path="/" element={<InicioPagina />} />
            <Route path="/caja" element={<CajaPagina />} />
          </Route>

          {/* Solo administrador */}
          <Route element={<RutaProtegida roles={['ADMIN']} />}>
            <Route path="/productos" element={<ProductosPagina />} />
            <Route path="/reportes" element={<ReportesPagina />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App