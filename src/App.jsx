import { useEffect, useState } from "react";
import Login from "./Login";
import { supabase } from "./supabase";
import Registro from "./Registro";

const PRESUPUESTO = 6500;
const CATEGORIAS = [
  "Comida",
  "Transporte",
  "Servicios",
  "Entretenimiento",
  "Cerveza",
  "Arbitraje",
  "Otros",
];
function App() {
  const [gastos, setGastos] = useState(
    JSON.parse(localStorage.getItem("gastos") || "[]"),
  );
  const [monto, setMonto] = useState("");
  const [categoria, setCategoria] = useState("Comida");
  const [sesion, setSesion] = useState(null);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_evento, nuevaSesion) => {
      setSesion(nuevaSesion);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  const mes = new Date().toISOString().slice(0, 7);
  const delMes = gastos.filter((g) => g.fecha.startsWith(mes));
  const total = delMes.reduce((suma, g) => suma + g.monto, 0);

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
  if (!sesion) {
    return (
      <>
        <h1>Gastos de Generales</h1>
        <h2>Entrar</h2>
        <Login />
        <h2>¿No tienes cuenta? Regístrate</h2>
        <Registro />
      </>
    );
  }
  return (
    <>
      <h1>Gastos de Generales</h1>
      <button onClick={() => supabase.auth.signOut()}>Cerrar sesión</button>
      <p>Te queda este mes:</p>
      <p className="queda">Q{PRESUPUESTO - total}</p>
      {total >= PRESUPUESTO * 0.8 && (
        <p>⚠️ Cuidado: ya consumiste el 80% de tu presupuesto</p>
      )}
      <form onSubmit={agregar}>
        <input
          type="number"
          min="0.01"
          step="0.01"
          value={monto}
          onChange={(e) => setMonto(e.target.value)}
          placeholder="Q"
        />
        <select
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
        >
          {CATEGORIAS.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <button>Anotar</button>
      </form>
      <h2>Gastos por categoría</h2>
      <ul>
        {CATEGORIAS.map((c) => (
          <li key={c}>
            {c}: Q
            {delMes
              .filter((g) => g.categoria === c)
              .reduce((suma, g) => suma + g.monto, 0)}
          </li>
        ))}
      </ul>
      <h2>Mis gastos</h2>
      <ul>
        {delMes.map((g) => (
          <li key={g.id}>
            {g.categoria}: Q{g.monto}
          </li>
        ))}
      </ul>
    </>
  );
}

export default App;
