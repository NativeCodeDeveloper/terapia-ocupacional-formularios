import PanelUsuarios from "@/components/dashboard/PanelUsuarios";

export const metadata = {
  title: "Crear usuarios · Panel Teraocupame.cl",
  description:
    "Crea usuarios en Clerk con su nombre, apellido, RUT y correo desde el panel de administración.",
};

/* Sección «Crear usuarios» del panel: alta en Clerk y listado de
   cuentas existentes. */
export default function UsuariosPage() {
  return (
    <div>
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-marca-600">
          Administración
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-marca-800 sm:text-3xl">
          Crear usuarios
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-7 text-neutral-600">
          Crea cuentas de acceso en Clerk con nombre, apellido, RUT y correo.
          Al crear cada usuario obtienes un objeto listo para guardar en el
          backend.
        </p>
      </header>
      <div className="mt-6">
        <PanelUsuarios />
      </div>
    </div>
  );
}
