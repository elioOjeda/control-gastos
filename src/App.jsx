import { useState } from "react";

const PRESUPUESTO = 6500;

function App() {
  const [gastos, setGastos] = useState(
    JSON.parse(localStorage.getItem("gastos") || "[]"),
  );
  const [monto, setMonto] = useState("");
  const [categoria, setCategoria] = useState("Comida");
  const total = gastos.reduce((suma, g) => suma + g.monto, 0);
  function agregar(e) {
    e.preventDefault();
    if (Number(monto) <= 0) return;
    const nuevos = [
      ...gastos,
      {
        id: Date.now(),
        categoria,
        monto: Number(monto),
        fecha: new Date().toISOString(),
      },
    ];
    setGastos(nuevos);
    localStorage.setItem("gastos", JSON.stringify(nuevos));
    setMonto("");
  }
  return (
    <>
      <h1>Gastos de Generales</h1>
      <p>Te queda este mes:</p>
      <p className="queda">Q{PRESUPUESTO - total}</p>
      {total >= PRESUPUESTO * 0.8 && (
        <p>⚠️ Cuidado: ya consumiste el 80% de tu presupuesto</p>
      )}

      <form onSubmit={agregar}>
        <input
          type="number"
          value={monto}
          onChange={(e) => setMonto(e.target.value)}
          placeholder="Q"
        />
        <select
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
        >
          <option>Comida</option>
          <option>Transporte</option>
          <option>Servicios</option>
          <option>Entretenimiento</option>
          <option>Otros</option>
        </select>
        <button>Anotar</button>
      </form>

      <h2>Mis gastos</h2>
      <ul>
        {gastos.map((g) => (
          <li key={g.id}>
            {g.categoria}: Q{g.monto}
          </li>
        ))}
      </ul>
    </>
  );
}

export default App;
