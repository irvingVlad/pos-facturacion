export interface Producto {
  id: number
  codigoBarras: string
  nombre: string
  precio: number
  stock: number
  activo: boolean
}

export interface Caja {
  id: number
  cajero: string
  estado: 'ABIERTA' | 'CERRADA'
  fechaApertura: string
  fechaCierre: string | null
  montoInicial: number
  cantidadVentas: number
  totalVentas: number
  efectivoEsperado: number
  efectivoContado: number | null
  diferencia: number | null
  resultado: 'CUADRA' | 'SOBRANTE' | 'FALTANTE' | null
  observacion: string | null
}

export interface DetalleVenta {
  producto: string
  precioUnitario: number
  cantidad: number
  subtotal: number
}

export interface Venta {
  id: number
  numero: string
  fecha: string
  cajero: string
  detalles: DetalleVenta[]
  subtotal: number
  iva: number
  total: number
  efectivoRecibido: number
  cambio: number
}

export interface VentaDia {
  fecha: string
  cantidadVentas: number
  total: number
  iva: number
}

export interface VentaCajero {
  cajero: string
  cantidadVentas: number
  total: number
}

export interface ResumenVentas {
  desde: string
  hasta: string
  cantidadVentas: number
  totalVendido: number
  totalIva: number
  ticketPromedio: number
  porDia: VentaDia[]
  porCajero: VentaCajero[]
}