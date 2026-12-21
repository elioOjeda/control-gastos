import {
  IconCategory,
  IconChartPie,
  IconHome,
  IconPlus,
  IconSettings,
} from "@tabler/icons-react";

const PESTANAS = [
  { id: "inicio", texto: "Inicio", Icono: IconHome },
  { id: "reportes", texto: "Reportes", Icono: IconChartPie },
  { id: "anadir", texto: "Añadir", Icono: IconPlus },
  { id: "categorias", texto: "Categorías", Icono: IconCategory },
  { id: "ajustes", texto: "Ajustes", Icono: IconSettings },
];

function BarraInferior({ pagina, setPagina }) {
  return (
    <nav className="barra-inferior" aria-label="Navegación principal">
      {PESTANAS.map(({ id, texto, Icono }) =>
        id === "anadir" ? (
          <button
            key={id}
            className="pestana pestana-anadir"
            aria-label={texto}
            onClick={() => setPagina(id)}
          >
            <Icono size={28} />
          </button>
        ) : (
          <button
            key={id}
            className="pestana"
            aria-current={pagina === id ? "page" : undefined}
            onClick={() => setPagina(id)}
          >
            <Icono size={22} />
            {texto}
          </button>
        ),
      )}
    </nav>
  );
}

export default BarraInferior;
