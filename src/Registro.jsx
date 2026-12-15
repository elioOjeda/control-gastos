import { useState } from "react";
import { supabase } from "./supabase";

function Registro() {
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [mensaje, setMensaje] = useState("");

  async function registrar(e) {
    e.preventDefault();
    const { error } = await supabase.auth.signUp({
      email: correo,
      password: clave,
    });
    if (error) {
      setMensaje("❌ " + error.message);
    } else {
      setMensaje("✅ ¡Cuenta creada!");
    }
  }

  return (
    <form onSubmit={registrar}>
      <input
        type="email"
        value={correo}
        onChange={(e) => setCorreo(e.target.value)}
        placeholder="Correo"
        required
      />
      <input
        type="password"
        value={clave}
        onChange={(e) => setClave(e.target.value)}
        placeholder="Contraseña"
        minLength={8}
        required
      />
      <button>Registrarme</button>
      {mensaje && <p>{mensaje}</p>}
    </form>
  );
}

export default Registro;