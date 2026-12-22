import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import Acceso from "./Acceso";
import IconoCategoria from "./IconoCategoria";
import BarraInferior from "./BarraInferior";
import {
  IconAlertTriangle,
  IconDeviceFloppy,
  IconLogout,
  IconPencil,
  IconPlus,
  IconTrash,
  IconWallet,
  IconX,
} from "@tabler/icons-react";

const CATEGORIAS = [
  "Comida",
  "Transporte",
  "Servicios",
  "Entretenimiento",
  "Cerveza",
  "Arbitraje",
  "Otros",
];
function soloNumeros(e) {
  if (["e", "E", "+", "-"].includes(e.key)) e.preventDefault();
}
const dinero = new Intl.NumberFormat("es-GT", {
  style: "currency",
  currency: "GTQ",
});
function fechaCorta(fecha) {
  const d = new Date(fecha);
  const hoy = new Date();
  const ayer = new Date();
  ayer.setDate(hoy.getDate() - 1);
  if (d.toDateString() === hoy.toDateString()) return "Hoy";
  if (d.toDateString() === ayer.toDateString()) return "Ayer";
  return d.toLocaleDateString("es-GT", { day: "2-digit", month: "2-digit" });
}
function App() {
  const [gastos, setGastos] = useState([]);
  const [monto, setMonto] = useState("");
  const [categoria, setCategoria] = useState("Comida");
  const [sesion, setSesion] = useState(null);
  const [presupuesto, setPresupuesto] = useState(6500);
  const [nuevoPresupuesto, setNuevoPresupuesto] = useState("");
  const [editando, setEditando] = useState(null);
  const [editMonto, setEditMonto] = useState("");
  const [editCategoria, setEditCategoria] = useState("");
  const [errorCarga, setErrorCarga] = useState(false);
  const [cambiando, setCambiando] = useState(false);
  const [pagina, setPagina] = useState("inicio");

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_evento, nuevaSesion) => {
      setSesion(nuevaSesion);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!sesion) return;
    supabase
      .from("gastos")
      .select("*")
      .order("fecha")
      .then(({ data, error }) => {
        setErrorCarga(Boolean(error));
        setGastos(data || []);
      });
    supabase
      .from("perfiles")
      .select("presupuesto")
      .maybeSingle()
      .then(({ data }) => {
        if (data) setPresupuesto(data.presupuesto);
      });
  }, [sesion]);
  const hoy = new Date();
  const delMes = gastos.filter((g) => {
    const d = new Date(g.fecha);
    return (
      d.getFullYear() === hoy.getFullYear() && d.getMonth() === hoy.getMonth()
    );
  });
  const total = delMes.reduce((suma, g) => suma + g.monto, 0);
  const recientes = [...delMes].reverse();

  async function agregar(e) {
    e.preventDefault();
    if (Number(monto) <= 0) return;
    const { data, error } = await supabase
      .from("gastos")
      .insert({ categoria, monto: Number(monto) })
      .select()
      .single();
    if (error) {
      alert("❌ No se pudo guardar el gasto");
      return;
    }
    setGastos([...gastos, data]);
    setMonto("");
    setPagina("inicio");
  }
  async function salir() {
    await supabase.auth.signOut();
    setGastos([]);
    setPresupuesto(6500);
  }
  async function borrar(id) {
    if (!confirm("¿Borrar este gasto?")) return;
    const { error } = await supabase.from("gastos").delete().eq("id", id);
    if (error) {
      alert("❌ No se pudo borrar el gasto");
      return;
    }
    setGastos(gastos.filter((g) => g.id !== id));
  }
  function empezarEdicion(g) {
    setEditando(g.id);
    setEditMonto(String(g.monto));
    setEditCategoria(g.categoria);
  }
  async function guardarEdicion(e) {
    e.preventDefault();
    if (Number(editMonto) <= 0) return;
    const { data, error } = await supabase
      .from("gastos")
      .update({ categoria: editCategoria, monto: Number(editMonto) })
      .eq("id", editando)
      .select()
      .single();
    if (error) {
      alert("❌ No se pudo editar el gasto");
      return;
    }
    setGastos(gastos.map((g) => (g.id === editando ? data : g)));
    setEditando(null);
  }
  async function cambiarPresupuesto(e) {
    e.preventDefault();
    const nuevo = Number(nuevoPresupuesto);
    if (nuevo <= 0) return;
    const { error } = await supabase
      .from("perfiles")
      .upsert({ user_id: sesion.user.id, presupuesto: nuevo });
    if (error) {
      alert("❌ No se pudo guardar el presupuesto");
      return;
    }
    setPresupuesto(nuevo);
    setNuevoPresupuesto("");
    setCambiando(false);
  }
  if (!sesion) {
    return <Acceso />;
  }
  return (
    <>
      <header className="barra-superior">
        <div className="logo">
          <IconWallet size={28} color="#f08a59" />
          <h1>Gastos Generales</h1>
        </div>
      </header>
      {errorCarga && (
        <p className="error">
          No se pudieron cargar tus gastos. Revisa tu conexión y recarga la
          página.
        </p>
      )}
      {pagina === "inicio" && (
        <section className="panel">
          <p className="detalle">Te queda este mes:</p>
          <p className="queda">{dinero.format(presupuesto - total)}</p>
          <p className="detalle">De un total de {dinero.format(presupuesto)}</p>
          <progress value={total} max={presupuesto} />
          <p className="detalle">
            {Math.round((total / presupuesto) * 100)}% consumido ·{" "}
            {dinero.format(total)} gastados
          </p>
          {total >= presupuesto * 0.8 && (
            <p className="aviso">
              <IconAlertTriangle size={18} /> Cuidado: ya consumiste el 80% de
              tu presupuesto
            </p>
          )}
        </section>
      )}
      {pagina === "anadir" && (
        <section className="panel">
          <h2>Anotar gasto</h2>
          <form onSubmit={agregar} className="form-anotar">
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={monto}
              onChange={(e) => setMonto(e.target.value)}
              onKeyDown={soloNumeros}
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
            <button>
              <IconPlus size={18} /> Anotar
            </button>
          </form>
          <div className="chips">
            {CATEGORIAS.map((c) => (
              <button
                key={c}
                type="button"
                className={c === categoria ? "chip activo" : "chip"}
                onClick={() => setCategoria(c)}
              >
                <IconoCategoria nombre={c} /> {c}
              </button>
            ))}
          </div>
        </section>
      )}
      {pagina === "reportes" && (
        <section className="panel">
          <h2>Gastos por categoría</h2>
          <ul className="lista">
            {CATEGORIAS.map((c) => {
              const suma = delMes
                .filter((g) => g.categoria === c)
                .reduce((s, g) => s + g.monto, 0);
              const porcentaje = total > 0 ? (suma / total) * 100 : 0;
              return (
                <li key={c} className="fila-categoria">
                  <span className="nombre">
                    <IconoCategoria nombre={c} /> {c}
                  </span>
                  <span>{dinero.format(suma)}</span>
                  <div className="barra">
                    <div
                      className="relleno"
                      style={{ width: `${porcentaje}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {pagina === "inicio" && (
        <section className="panel">
          <h2>Mis gastos</h2>
          <ul className="lista">
            {recientes.map((g) => (
              <li key={g.id} className="tarjeta-gasto">
                {editando === g.id ? (
                  <form onSubmit={guardarEdicion}>
                    <select
                      value={editCategoria}
                      onChange={(e) => setEditCategoria(e.target.value)}
                    >
                      {CATEGORIAS.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={editMonto}
                      onChange={(e) => setEditMonto(e.target.value)}
                      onKeyDown={soloNumeros}
                      required
                    />
                    <button aria-label="Guardar" title="Guardar">
                      <IconDeviceFloppy size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditando(null)}
                      aria-label="Cancelar"
                      title="Cancelar"
                    >
                      <IconX size={18} />
                    </button>
                  </form>
                ) : (
                  <>
                    <span className="info-gasto">
                      <IconoCategoria nombre={g.categoria} />
                      <span>
                        <strong>{g.categoria}</strong>
                        <small>
                          {dinero.format(g.monto)} · {fechaCorta(g.fecha)}
                        </small>
                      </span>
                    </span>
                    <span className="acciones">
                      <button
                        onClick={() => empezarEdicion(g)}
                        aria-label="Editar"
                        title="Editar"
                      >
                        <IconPencil size={18} />
                      </button>
                      <button
                        onClick={() => borrar(g.id)}
                        aria-label="Borrar"
                        title="Borrar"
                      >
                        <IconTrash size={18} />
                      </button>
                    </span>
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
      {pagina === "categorias" && (
        <section className="panel">
          <h2>Mis categorías</h2>
          <p className="detalle">
            Próximamente podrás crear y editar tus categorías.
          </p>
        </section>
      )}
      {pagina === "ajustes" && (
        <section className="panel">
          <h2>Ajustes</h2>
          <div className="panel-titulo">
            <h3>Presupuesto mensual</h3>
            <button
              type="button"
              className="enlace"
              onClick={() => setCambiando(!cambiando)}
            >
              <IconPencil size={18} /> {cambiando ? "Cerrar" : "Cambiar"}
            </button>
          </div>
          {cambiando && (
            <form onSubmit={cambiarPresupuesto}>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={nuevoPresupuesto}
                onChange={(e) => setNuevoPresupuesto(e.target.value)}
                onKeyDown={soloNumeros}
                placeholder="Nuevo presupuesto"
                required
              />
              <button>Guardar</button>
            </form>
          )}
          <button onClick={salir}>
            <IconLogout size={18} />
            Cerrar sesión
          </button>
        </section>
      )}
      <BarraInferior pagina={pagina} setPagina={setPagina} />
    </>
  );
}

export default App;
