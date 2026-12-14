import PanelPermisosLista from "@/components/dashboard/PanelPermisosLista";

export const metadata = {
  title: "Permisos de formularios · Panel Teraocupame.cl",
  description:
    "Marca los formularios de evaluación a los que cada usuario tendrá acceso.",
};

/* Sección «Permisos» del panel: listado de cuentas y acceso al
   editor de formularios permitidos por usuario. */
export default function PermisosPage() {
  return (
    <div>
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-marca-600">
          Administración
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-marca-800 sm:text-3xl">
          Permisos de formularios
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-7 text-neutral-600">
          Elige cada usuario y marca los instrumentos a los que tendrá
          acceso. Quien no tenga formularios asignados no puede abrir
          ninguna evaluación.
        </p>
      </header>
      <div className="mt-6">
        <PanelPermisosLista />
      </div>
    </div>
  );
}
