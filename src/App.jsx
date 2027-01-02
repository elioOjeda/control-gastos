import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import Acceso from "./Acceso";
import IconoCategoria from "./IconoCategoria";
import { GRUPOS, ICONOS } from "./iconos";
import {
  aCSV,
  esDelMes,
  estadoLimite,
  mesAnterior,
  nombreArchivoCSV,
  porcentajeCambio,
  sumar,
} from "./logica";
import BarraInferior from "./BarraInferior";
import {
  IconAlertTriangle,
  IconDeviceFloppy,
  IconDownload,
  IconLogout,
  IconPencil,
  IconPlus,
  IconTarget,
  IconTrash,
  IconTrendingDown,
  IconTrendingUp,
  IconWallet,
  IconX,
} from "@tabler/icons-react";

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
  const [categorias, setCategorias] = useState([]);
  const [monto, setMonto] = useState("");
  const [categoria, setCategoria] = useState("");
  const [sesion, setSesion] = useState(null);
  const [presupuesto, setPresupuesto] = useState(6500);
  const [nuevoPresupuesto, setNuevoPresupuesto] = useState("");
  const [editando, setEditando] = useState(null);
  const [editMonto, setEditMonto] = useState("");
  const [editCategoria, setEditCategoria] = useState("");
  const [errorCarga, setErrorCarga] = useState(false);
  const [cambiando, setCambiando] = useState(false);
  const [pagina, setPagina] = useState("inicio");
  const [creando, setCreando] = useState(false);
  const [nuevaCategoria, setNuevaCategoria] = useState("");
  const [nuevoIcono, setNuevoIcono] = useState(null);
  const [editandoCategoria, setEditandoCategoria] = useState(null);
  const [confirmandoBorrado, setConfirmandoBorrado] = useState(false);
  const [textoBorrar, setTextoBorrar] = useState("");
  const [limites, setLimites] = useState({});
  const [limiteDe, setLimiteDe] = useState(null);
  const [montoLimite, setMontoLimite] = useState("");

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
    supabase
      .from("categorias")
      .select("id, nombre, user_id, icono")
      .order("id")
      .then(({ data }) => {
        setCategorias(data || []);
        if (data?.length)
          setCategoria((actual) =>
            data.some((c) => c.id === actual) ? actual : data[0].id,
          );
      });
    supabase
      .from("limites_categoria")
      .select("categoria_id, monto")
      .then(({ data }) => {
        setLimites(
          Object.fromEntries(
            (data || []).map((l) => [l.categoria_id, l.monto]),
          ),
        );
      });
  }, [sesion]);
  const hoy = new Date();
  const mesPasado = mesAnterior(hoy);
  const delMes = gastos.filter((g) => esDelMes(g, hoy));
  const total = sumar(delMes);
  const totalMesPasado = sumar(gastos.filter((g) => esDelMes(g, mesPasado)));
  const diferencia = total - totalMesPasado;
  const recientes = [...delMes].reverse();
  const categoriaDe = (id) => categorias.find((c) => c.id === id);
  const nombreDe = (id) => categoriaDe(id)?.nombre ?? "";
  function descargarCSV() {
    const filas = [
      ["Fecha", "Categoría", "Monto (Q)"],
      ...delMes.map((g) => [
        new Date(g.fecha).toLocaleString("es-GT"),
        nombreDe(g.categoria_id),
        g.monto.toFixed(2),
      ]),
    ];
    const csv = aCSV(filas);
    const archivo = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(archivo);
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = nombreArchivoCSV(hoy);
    enlace.click();
    URL.revokeObjectURL(url);
  }
  async function agregar(e) {
    e.preventDefault();
    if (Number(monto) <= 0) return;
    const { data, error } = await supabase
      .from("gastos")
      .insert({
        categoria_id: categoria,
        monto: Number(monto),
      })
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
    setCategorias([]);
    setPresupuesto(6500);
    setLimites({});
    cancelarBorrado();
    cerrarFormCategoria();
    cerrarLimite();
    setPagina("inicio");
  }
  function cancelarBorrado() {
    setConfirmandoBorrado(false);
    setTextoBorrar("");
  }
  function irA(nuevaPagina) {
    cancelarBorrado();
    cerrarFormCategoria();
    cerrarLimite();
    setPagina(nuevaPagina);
  }
  async function borrarMisDatos() {
    const { error } = await supabase.rpc("borrar_mis_datos");
    if (error) {
      alert("❌ No se pudieron borrar tus datos. No se borró nada.");
      return;
    }
    const generales = categorias.filter((c) => !c.user_id);
    setGastos([]);
    setCategorias(generales);
    setCategoria(generales[0]?.id ?? "");
    setPresupuesto(6500);
    setLimites({});
    setEditando(null);
    cerrarFormCategoria();
    cerrarLimite();
    cancelarBorrado();
    setPagina("inicio");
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
    setEditCategoria(g.categoria_id);
  }
  async function guardarEdicion(e) {
    e.preventDefault();
    if (Number(editMonto) <= 0) return;
    const { data, error } = await supabase
      .from("gastos")
      .update({
        categoria_id: editCategoria,
        monto: Number(editMonto),
      })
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
  async function guardarCategoria(e) {
    e.preventDefault();
    const nombre = nuevaCategoria.trim();
    if (!nombre) return;
    const repetida = categorias.some(
      (c) =>
        c.id !== editandoCategoria &&
        c.nombre.toLowerCase() === nombre.toLowerCase(),
    );
    if (repetida) {
      alert("❌ Ya existe una categoría con ese nombre");
      return;
    }
    if (!editandoCategoria && !confirm(`¿Crear la categoría "${nombre}"?`))
      return;
    const cambios = { nombre, icono: nuevoIcono };
    const consulta = editandoCategoria
      ? supabase.from("categorias").update(cambios).eq("id", editandoCategoria)
      : supabase.from("categorias").insert(cambios);
    const { data, error } = await consulta
      .select("id, nombre, user_id, icono")
      .single();
    if (error) {
      alert(
        error.code === "23505"
          ? "❌ Ya existe una categoría con ese nombre"
          : "❌ No se pudo guardar la categoría",
      );
      return;
    }
    if (editandoCategoria) {
      setCategorias(categorias.map((c) => (c.id === data.id ? data : c)));
    } else {
      setCategorias([...categorias, data]);
      setCategoria(data.id);
    }
    cerrarFormCategoria();
  }
  function cerrarFormCategoria() {
    setNuevaCategoria("");
    setNuevoIcono(null);
    setEditandoCategoria(null);
    setCreando(false);
  }
  function abrirLimite(c) {
    setLimiteDe(c.id);
    setMontoLimite(limites[c.id] ?? "");
    cerrarFormCategoria();
  }
  function cerrarLimite() {
    setLimiteDe(null);
    setMontoLimite("");
  }
  async function guardarLimite(e) {
    e.preventDefault();
    const monto = Number(montoLimite);
    if (!(monto > 0)) return;
    const { error } = await supabase
      .from("limites_categoria")
      .upsert(
        { user_id: sesion.user.id, categoria_id: limiteDe, monto },
        { onConflict: "user_id,categoria_id" },
      );
    if (error) {
      alert("No se pudo guardar el límite. Intenta de nuevo.");
      return;
    }
    setLimites((actual) => ({ ...actual, [limiteDe]: monto }));
    cerrarLimite();
  }
  async function quitarLimite() {
    const { error } = await supabase
      .from("limites_categoria")
      .delete()
      .eq("categoria_id", limiteDe);
    if (error) {
      alert("No se pudo quitar el límite. Intenta de nuevo.");
      return;
    }
    setLimites((actual) => {
      const copia = { ...actual };
      delete copia[limiteDe];
      return copia;
    });
    cerrarLimite();
  }
  function editarCategoria(c) {
    cerrarLimite();
    setEditandoCategoria(c.id);
    setNuevaCategoria(c.nombre);
    setNuevoIcono(c.icono);
    setCreando(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function borrarCategoria(c) {
    const tieneGastos = gastos.some((g) => g.categoria_id === c.id);
    if (tieneGastos) {
      alert(
        `❌ "${c.nombre}" tiene gastos. Cámbialos a otra categoría antes de borrarla.`,
      );
      return;
    }
    if (!confirm(`¿Borrar la categoría "${c.nombre}"?`)) return;
    const { error } = await supabase.from("categorias").delete().eq("id", c.id);
    if (error) {
      alert(
        error.code === "23503"
          ? `❌ "${c.nombre}" tiene gastos. Cámbialos a otra categoría antes de borrarla.`
          : "❌ No se pudo borrar la categoría",
      );
      return;
    }
    setCategorias(categorias.filter((x) => x.id !== c.id));
    if (categoria === c.id) setCategoria(categorias[0].id);
    if (editCategoria === c.id) setEditando(null);
    if (editandoCategoria === c.id) cerrarFormCategoria();
  }
  if (!sesion) {
    return <Acceso />;
  }
  const formNuevaCategoria = creando && (
    <form onSubmit={guardarCategoria} className="form-categoria">
      <input
        type="text"
        value={nuevaCategoria}
        onChange={(e) => setNuevaCategoria(e.target.value)}
        placeholder="Nombre (Ej. Gimnasio)"
        maxLength={30}
        required
      />
      <div className="selector-iconos">
        {GRUPOS.map((grupo) => (
          <fieldset key={grupo.nombre}>
            <legend>{grupo.nombre}</legend>
            {grupo.iconos.map(([clave, etiqueta]) => {
              const Icono = ICONOS[clave];
              return (
                <button
                  type="button"
                  key={clave}
                  aria-label={etiqueta}
                  title={etiqueta}
                  aria-pressed={nuevoIcono === clave}
                  onClick={() =>
                    setNuevoIcono(nuevoIcono === clave ? null : clave)
                  }
                >
                  <Icono size={22} />
                </button>
              );
            })}
          </fieldset>
        ))}
      </div>
      <button>{editandoCategoria ? "Guardar" : "Crear"}</button>
    </form>
  );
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
          <div className="panel-titulo">
            <h2>Anotar gasto</h2>
            <button
              type="button"
              className="enlace"
              onClick={() =>
                creando ? cerrarFormCategoria() : setCreando(true)
              }
            >
              <IconPlus size={18} /> {creando ? "Cerrar" : "Nueva categoría"}
            </button>
          </div>
          {formNuevaCategoria}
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
              onChange={(e) => setCategoria(Number(e.target.value))}
            >
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
            <button disabled={categorias.length === 0}>
              <IconPlus size={18} /> Anotar
            </button>
          </form>
        </section>
      )}
      {pagina === "reportes" && (
        <section className="panel">
          <h2>Este mes vs. el anterior</h2>
          <div className="comparacion">
            <p>
              <small>Este mes</small>
              <strong>{dinero.format(total)}</strong>
            </p>
            <p>
              <small>Mes anterior</small>
              <strong>
                {totalMesPasado > 0 ? dinero.format(totalMesPasado) : "—"}
              </strong>
              {totalMesPasado === 0 && <small>Sin gastos registrados</small>}
            </p>
          </div>
          {totalMesPasado > 0 && (
            <p className={diferencia > 0 ? "mas" : "menos"}>
              {diferencia > 0 ? (
                <IconTrendingUp size={18} />
              ) : (
                <IconTrendingDown size={18} />
              )}
              {dinero.format(Math.abs(diferencia))} (
              {porcentajeCambio(total, totalMesPasado)}%){" "}
              {diferencia > 0 ? "más" : "menos"} que el mes pasado
            </p>
          )}
          <h2>Gastos por categoría</h2>
          <ul className="lista">
            {categorias.map((c) => {
              const suma = sumar(delMes.filter((g) => g.categoria_id === c.id));
              const porcentaje = total > 0 ? (suma / total) * 100 : 0;
              const limite = limites[c.id];
              const estado = limite ? estadoLimite(suma, limite) : null;
              return (
                <li key={c.id} className="fila-categoria">
                  <span className="nombre">
                    <IconoCategoria categoria={c} /> {c.nombre}
                  </span>
                  <span>{dinero.format(suma)}</span>
                  <div className="barra">
                    <div
                      className="relleno"
                      style={{ width: `${porcentaje}%` }}
                    />
                  </div>
                  {estado && (
                    <p
                      className={estado.excedido ? "limite excedido" : "limite"}
                    >
                      {estado.excedido ? (
                        <>
                          <IconAlertTriangle size={16} /> Te pasaste por{" "}
                          {dinero.format(-estado.restante)} de tu límite de{" "}
                          {dinero.format(limite)}
                        </>
                      ) : (
                        <>
                          Quedan {dinero.format(estado.restante)} de{" "}
                          {dinero.format(limite)} ({estado.porcentaje}% usado)
                        </>
                      )}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            className="primario"
            onClick={descargarCSV}
            disabled={delMes.length === 0}
          >
            <IconDownload size={18} /> Descargar CSV
          </button>
        </section>
      )}
      {pagina === "inicio" && (
        <section className="panel">
          <h2>Gastos recientes</h2>
          <ul className="lista">
            {recientes.map((g) => (
              <li key={g.id} className="tarjeta-gasto">
                {editando === g.id ? (
                  <form onSubmit={guardarEdicion}>
                    <select
                      value={editCategoria}
                      onChange={(e) => setEditCategoria(Number(e.target.value))}
                    >
                      {categorias.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nombre}
                        </option>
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
                      <IconoCategoria categoria={categoriaDe(g.categoria_id)} />
                      <span>
                        <strong>{nombreDe(g.categoria_id)}</strong>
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
          <div className="panel-titulo">
            <h2>Mis categorías</h2>
            <button
              type="button"
              className="enlace"
              onClick={() =>
                creando ? cerrarFormCategoria() : setCreando(true)
              }
            >
              <IconPlus size={18} /> {creando ? "Cerrar" : "Nueva"}
            </button>
          </div>
          {formNuevaCategoria}
          <ul className="lista">
            {categorias.map((c) => (
              <li key={c.id} className="tarjeta-gasto">
                {limiteDe === c.id ? (
                  <form onSubmit={guardarLimite}>
                    <IconoCategoria categoria={c} />
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={montoLimite}
                      onChange={(e) => setMontoLimite(e.target.value)}
                      onKeyDown={soloNumeros}
                      placeholder="Q"
                      aria-label={`Límite mensual de ${c.nombre}`}
                      autoFocus
                      required
                    />
                    <button aria-label="Guardar límite" title="Guardar">
                      <IconDeviceFloppy size={18} />
                    </button>
                    {limites[c.id] && (
                      <button
                        type="button"
                        onClick={quitarLimite}
                        aria-label="Quitar límite"
                        title="Quitar límite"
                      >
                        <IconTrash size={18} />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={cerrarLimite}
                      aria-label="Cancelar"
                      title="Cancelar"
                    >
                      <IconX size={18} />
                    </button>
                  </form>
                ) : (
                  <>
                    <span className="info-gasto">
                      <IconoCategoria categoria={c} />
                      <span>
                        <strong>{c.nombre}</strong>
                        <small>
                          {c.user_id ? "Personalizada" : "General"}
                          {limites[c.id] && (
                            <> · Límite {dinero.format(limites[c.id])}</>
                          )}
                        </small>
                      </span>
                    </span>
                    <span className="acciones">
                      <button
                        onClick={() => abrirLimite(c)}
                        aria-label={`Límite de ${c.nombre}`}
                        title="Límite mensual"
                      >
                        <IconTarget size={18} />
                      </button>
                      {c.user_id && (
                        <>
                          <button
                            onClick={() => editarCategoria(c)}
                            aria-label={`Editar ${c.nombre}`}
                            title="Editar"
                          >
                            <IconPencil size={18} />
                          </button>
                          <button
                            onClick={() => borrarCategoria(c)}
                            aria-label={`Borrar ${c.nombre}`}
                            title="Borrar"
                          >
                            <IconTrash size={18} />
                          </button>
                        </>
                      )}
                    </span>
                  </>
                )}
              </li>
            ))}
          </ul>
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
          <h3>Datos</h3>
          {confirmandoBorrado ? (
            <div className="confirmar-borrado">
              <p className="aviso">
                <IconAlertTriangle size={18} /> ¿Borrar todos tus datos?
              </p>
              <p>
                Se borrarán tus gastos, tus categorías y tu presupuesto. No se
                puede deshacer. Tu cuenta sigue existiendo y podrás volver a
                entrar.
              </p>
              <label>
                Escribe BORRAR para confirmar
                <input
                  type="text"
                  value={textoBorrar}
                  onChange={(e) => setTextoBorrar(e.target.value)}
                  autoComplete="off"
                  autoFocus
                />
              </label>
              <div className="acciones-borrado">
                <button
                  type="button"
                  className="secundario"
                  onClick={cancelarBorrado}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="peligro"
                  disabled={textoBorrar !== "BORRAR"}
                  onClick={borrarMisDatos}
                >
                  <IconTrash size={18} /> Borrar todo
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              className="peligro"
              onClick={() => setConfirmandoBorrado(true)}
            >
              <IconTrash size={18} /> Borrar todos mis datos
            </button>
          )}
        </section>
      )}
      <BarraInferior pagina={pagina} setPagina={irA} />
    </>
  );
}

export default App;
