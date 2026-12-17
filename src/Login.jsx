import { useState } from "react";
import { supabase } from "./supabase";
import CampoClave from "./CampoClave";
import { IconLock, IconMail } from "@tabler/icons-react";

function Login() {
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(false);

  async function entrar(e) {
    e.preventDefault();
    setCargando(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: correo,
      password: clave,
    });
    setCargando(false);
    if (error) {
      setMensaje("❌ Correo o contraseña incorrectos");
    }
  }

  return (
    <form onSubmit={entrar} className="form-acceso">
      <label htmlFor="correo">
        <IconMail size={18} /> Correo
      </label>
      <input
        id="correo"
        type="email"
        value={correo}
        onChange={(e) => setCorreo(e.target.value)}
        placeholder="ejemplo@correo.com"
        autoComplete="email"
        required
      />
      <label htmlFor="clave">
        <IconLock size={18} /> Contraseña
      </label>
      <CampoClave
        id="clave"
        value={clave}
        onChange={(e) => setClave(e.target.value)}
        placeholder="Tu contraseña"
        autoComplete="current-password"
      />
      <button className="primario" disabled={cargando}>
        {cargando ? "Espera..." : "Entrar"}
      </button>
      {mensaje && <p>{mensaje}</p>}
    </form>
  );
}

export default Login;
