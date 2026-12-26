// En JavaScript 0.1 + 0.2 = 0.30000000000000004, igual que double en Java.
// Por eso las cuentas se hacen en centavos (números enteros).
export function aCentavos(monto: number): number {
  return Math.round(monto * 100)
}

export function formatearCentavos(centavos: number): string {
  const signo = centavos < 0 ? '-' : ''
  return `${signo}$${(Math.abs(centavos) / 100).toFixed(2)}`
}

export function dinero(monto: number): string {
  return formatearCentavos(aCentavos(monto))
}