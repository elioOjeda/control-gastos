import { describe, it, expect } from "vitest";
import {
  aCSV,
  esDelMes,
  estadoLimite,
  mesAnterior,
  nombreArchivoCSV,
  porcentajeCambio,
  sumar,
} from "./logica";

describe("sumar", () => {
  it("suma los montos de los gastos", () => {
    const gastos = [{ monto: 10.5 }, { monto: 20 }];
    expect(sumar(gastos)).toBe(30.5);
  });

  it("da 0 si no hay gastos", () => {
    expect(sumar([])).toBe(0);
  });
});

describe("mesAnterior", () => {
  it("en diciembre da noviembre del mismo año", () => {
    const resultado = mesAnterior(new Date(2026, 11, 15));
    expect(resultado.getFullYear()).toBe(2026);
    expect(resultado.getMonth()).toBe(10);
  });

  it("en enero da diciembre del año anterior", () => {
    const resultado = mesAnterior(new Date(2027, 0, 10));
    expect(resultado.getFullYear()).toBe(2026);
    expect(resultado.getMonth()).toBe(11);
  });

  it("el 31 de marzo da febrero, no marzo", () => {
    const resultado = mesAnterior(new Date(2027, 2, 31));
    expect(resultado.getMonth()).toBe(1);
  });
});

describe("esDelMes", () => {
  const diciembre = new Date(2026, 11, 1);

  it("un gasto del mismo mes cuenta", () => {
    expect(esDelMes({ fecha: "2026-12-15T18:00:00Z" }, diciembre)).toBe(true);
  });

  it("usa la hora de Guatemala, no UTC", () => {
    // 31 dic a las 11 p.m. en Guatemala = 1 ene a las 05:00 en UTC
    expect(esDelMes({ fecha: "2027-01-01T05:00:00Z" }, diciembre)).toBe(true);
  });

  it("el mismo mes de otro año no cuenta", () => {
    expect(esDelMes({ fecha: "2025-12-15T18:00:00Z" }, diciembre)).toBe(false);
  });
});

describe("porcentajeCambio", () => {
  it("calcula cuánto gasté de más", () => {
    expect(porcentajeCambio(1150, 1000)).toBe(15);
  });

  it("calcula cuánto gasté de menos", () => {
    expect(porcentajeCambio(800, 1000)).toBe(20);
  });

  it("da null si el mes anterior es 0, porque no se puede dividir", () => {
    expect(porcentajeCambio(500, 0)).toBeNull();
  });
});

describe("aCSV", () => {
  it("separa las celdas con comas y las filas con saltos de línea", () => {
    expect(
      aCSV([
        ["a", "b"],
        ["c", "d"],
      ]),
    ).toBe('"a","b"\r\n"c","d"');
  });

  it("una coma dentro de la celda no la parte", () => {
    expect(aCSV([["30/12/2026, 11:06 p. m."]])).toBe(
      '"30/12/2026, 11:06 p. m."',
    );
  });

  it("duplica las comillas de adentro", () => {
    expect(aCSV([['Gym "Pro"']])).toBe('"Gym ""Pro"""');
  });
});

describe("nombreArchivoCSV", () => {
  it("usa el mes con dos dígitos", () => {
    expect(nombreArchivoCSV(new Date(2026, 8, 5))).toBe("gastos-2026-09.csv");
  });
});

describe("estadoLimite", () => {
  it("dentro del límite: cuánto queda y qué porcentaje lleva", () => {
    expect(estadoLimite(300, 500)).toEqual({
      restante: 200,
      porcentaje: 60,
      excedido: false,
    });
  });

  it("pasado del límite: restante negativo y excedido", () => {
    expect(estadoLimite(650, 500)).toEqual({
      restante: -150,
      porcentaje: 130,
      excedido: true,
    });
  });

  it("justo en el límite no cuenta como excedido", () => {
    expect(estadoLimite(500, 500)).toEqual({
      restante: 0,
      porcentaje: 100,
      excedido: false,
    });
  });

  it("suma con decimales exacta al límite no cuenta como excedido", () => {
    const gastado = sumar([
      { monto: 44.38 },
      { monto: 107.67 },
      { monto: 24.24 },
      { monto: 11.56 },
    ]);
    expect(estadoLimite(gastado, 187.85)).toEqual({
      restante: 0,
      porcentaje: 100,
      excedido: false,
    });
  });

  it("el porcentaje no llega a 100 antes del límite", () => {
    expect(estadoLimite(498, 500).porcentaje).toBe(99);
  });
});
