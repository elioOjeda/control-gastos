import { useState } from "react";
import { supabase } from "./supabase";
import CampoClave from "./CampoClave";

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
    <form onSubmit={entrar}>
      <input
        type="email"
        value={correo}
        onChange={(e) => setCorreo(e.target.value)}
        placeholder="Correo"
        required
      />
      <CampoClave value={clave} onChange={(e) => setClave(e.target.value)} />
      <button disabled={cargando}>{cargando ? "Espera..." : "Entrar"}</button>
      {mensaje && <p>{mensaje}</p>}
    </form>
  );
}

export default Login;
