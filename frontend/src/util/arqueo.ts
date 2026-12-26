export interface EstiloArqueo {
  etiqueta: string
  texto: string
  fondo: string
}

// Positivo = sobra dinero, negativo = falta dinero
export function estiloArqueo(diferenciaCentavos: number): EstiloArqueo {
  if (diferenciaCentavos === 0) {
    return { etiqueta: 'Cuadra', texto: 'text-green-700', fondo: 'bg-green-50' }
  }
  if (diferenciaCentavos > 0) {
    return { etiqueta: 'Sobrante', texto: 'text-amber-700', fondo: 'bg-amber-50' }
  }
  return { etiqueta: 'Faltante', texto: 'text-red-700', fondo: 'bg-red-50' }
}

export function fechaHora(texto: string): string {
  return new Date(texto).toLocaleString('es-SV', { dateStyle: 'short', timeStyle: 'short' })
}