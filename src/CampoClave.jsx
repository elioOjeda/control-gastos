import { useState } from "react";

function CampoClave(props) {
  const [ver, setVer] = useState(false);

  return (
    <>
      <input
        type={ver ? "text" : "password"}
        value={props.value}
        onChange={props.onChange}
        placeholder="Contraseña"
        minLength={props.minLength}
        required
      />
      <button type="button" onClick={() => setVer(!ver)}>
        {ver ? "🙈" : "👁️"}
      </button>
    </>
  );
}

export default CampoClave;
