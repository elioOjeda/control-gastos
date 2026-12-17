import { useState } from "react";
import Login from "./Login";
import Registro from "./Registro";

function Acceso() {
  const [entrando, setEntrando] = useState(true);

  return (
    <div className="tarjeta">
      <h2>{entrando ? "Iniciar sesión" : "Crear una cuenta"}</h2>
      {entrando ? <Login /> : <Registro />}
      <p className="separador">
        {entrando ? "¿No tienes cuenta?" : "¿Ya tienes una cuenta?"}
      </p>
      <button
        type="button"
        className="enlace"
        onClick={() => setEntrando(!entrando)}
      >
        {entrando ? "Crear una cuenta" : "Iniciar sesión"}
      </button>
    </div>
  );
}

export default Acceso;
