// OJO: new Date().toISOString() usa hora UTC. En El Salvador (UTC-6), después de las
// 6:00 p. m. devolvería la fecha de MAÑANA. Por eso la fecha se arma con la hora local.
export function fechaLocal(fecha: Date): string {
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')
  return `${anio}-${mes}-${dia}`
}

export function hoy(): string {
  return fechaLocal(new Date())
}

export function haceDias(dias: number): string {
  const fecha = new Date()
  fecha.setDate(fecha.getDate() - dias)
  return fechaLocal(fecha)
}

export function inicioDeMes(): string {
  const ahora = new Date()
  return fechaLocal(new Date(ahora.getFullYear(), ahora.getMonth(), 1))
}

// "2026-12-24" → "24/12/2026". Se hace con texto: new Date("2026-12-24")
// la interpreta como medianoche UTC y en El Salvador mostraría el 23.
export function formatearFecha(iso: string): string {
  const [anio, mes, dia] = iso.split('-')
  return `${dia}/${mes}/${anio}`
}