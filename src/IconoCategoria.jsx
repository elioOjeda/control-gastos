import {
  IconBeer,
  IconBolt,
  IconCar,
  IconMovie,
  IconPackage,
  IconScale,
  IconToolsKitchen2,
} from "@tabler/icons-react";

const ICONOS = {
  Comida: IconToolsKitchen2,
  Transporte: IconCar,
  Servicios: IconBolt,
  Entretenimiento: IconMovie,
  Cerveza: IconBeer,
  Arbitraje: IconScale,
  Otros: IconPackage,
};

function IconoCategoria({ nombre }) {
  const Icono = ICONOS[nombre];
  if (!nombre) return <IconPackage size={18} />;
  if (!Icono) {
    return <span className="inicial">{nombre.charAt(0).toUpperCase()}</span>;
  }
  return <Icono size={18} />;
}

export default IconoCategoria;
