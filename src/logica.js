export function sumar(gastos) {
  return gastos.reduce((suma, g) => suma + g.monto, 0);
}
export function mesAnterior(fecha) {
  return new Date(fecha.getFullYear(), fecha.getMonth() - 1, 1);
}

export function esDelMes(gasto, referencia) {
  const d = new Date(gasto.fecha);
  return (
    d.getFullYear() === referencia.getFullYear() &&
    d.getMonth() === referencia.getMonth()
  );
}

export function porcentajeCambio(actual, anterior) {
  if (anterior === 0) return null;
  return Math.round((Math.abs(actual - anterior) / anterior) * 100);
}

export function aCSV(filas) {
  return filas
    .map((fila) =>
      fila.map((celda) => `"${String(celda).replaceAll('"', '""')}"`).join(","),
    )
    .join("\r\n");
}

export function nombreArchivoCSV(fecha) {
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  return `gastos-${fecha.getFullYear()}-${mes}.csv`;
}

export function estadoLimite(gastado, limite) {
  const gastadoCentavos = Math.round(gastado * 100);
  const limiteCentavos = Math.round(limite * 100);
  return {
    restante: (limiteCentavos - gastadoCentavos) / 100,
    porcentaje: Math.floor((gastadoCentavos * 100) / limiteCentavos),
    excedido: gastadoCentavos > limiteCentavos,
  };
}
