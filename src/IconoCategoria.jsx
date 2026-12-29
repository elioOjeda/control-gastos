import { IconPackage } from "@tabler/icons-react";
import { ICONOS } from "./iconos";

function IconoCategoria({ categoria }) {
  if (!categoria) return <IconPackage size={18} />;
  const Icono = ICONOS[categoria.icono];
  if (!Icono) {
    return (
      <span className="inicial">
        {categoria.nombre.charAt(0).toUpperCase()}
      </span>
    );
  }
  return <Icono size={18} />;
}

export default IconoCategoria;
