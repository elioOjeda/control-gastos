import { useState } from "react";
import { supabase } from "./supabase";
import CampoClave from "./CampoClave";

function Registro() {
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(false);

  async function registrar(e) {
    e.preventDefault();
    setCargando(true);
    const { error } = await supabase.auth.signUp({
      email: correo,
      password: clave,
    });
    setCargando(false);
    if (error) {
      setMensaje(
        "❌ No se pudo crear la cuenta. ¿Ya tienes una con ese correo?",
      );
    } else {
      setMensaje("✅ ¡Cuenta creada!");
    }
  }

  return (
    <form onSubmit={registrar} className="form-acceso">
      <label htmlFor="correo">Correo</label>
      <input
        id="correo"
        type="email"
        value={correo}
        onChange={(e) => setCorreo(e.target.value)}
        placeholder="ejemplo@correo.com"
        autoComplete="email"
        required
      />
      <label htmlFor="clave">Contraseña</label>
      <CampoClave
        id="clave"
        value={clave}
        onChange={(e) => setClave(e.target.value)}
        placeholder="Mínimo 8 caracteres"
        minLength={8}
        autoComplete="new-password"
      />
      <button className="primario" disabled={cargando}>
        {cargando ? "Espera..." : "Registrarme"}
      </button>
      {mensaje && <p>{mensaje}</p>}
    </form>
  );
}

export default Registro;
