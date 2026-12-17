import { useState } from "react";
import { IconEye, IconEyeOff } from "@tabler/icons-react";

function CampoClave(props) {
  const [ver, setVer] = useState(false);

  return (
    <div className="campo-clave">
      <input
        id={props.id}
        type={ver ? "text" : "password"}
        value={props.value}
        onChange={props.onChange}
        placeholder={props.placeholder}
        minLength={props.minLength}
        autoComplete={props.autoComplete}
        required
      />
      <button type="button" className="ver" onClick={() => setVer(!ver)}>
        {ver ? <IconEyeOff size={18} /> : <IconEye size={18} />}
        {ver ? "Ocultar" : "Ver"}
      </button>
    </div>
  );
}

export default CampoClave;
