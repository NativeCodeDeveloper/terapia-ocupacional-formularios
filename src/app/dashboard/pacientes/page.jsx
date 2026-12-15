import PanelAccesosPacientes from "@/components/dashboard/PanelAccesosPacientes";

export const metadata = {
  title: "Usuarios · Panel Teraocupame.cl",
  description:
    "Genera links firmados para que los usuarios respondan los formularios sin crear cuenta.",
};

/* Sección «Usuarios» del panel: accesos firmados por formulario.
   (La ruta sigue siendo /dashboard/pacientes.) */
export default function PacientesPage() {
  return (
    <div>
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-marca-600">
          Administración
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-marca-800 sm:text-3xl">
          Usuarios
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-7 text-neutral-600">
          Genera un enlace por formulario y envíalo al usuario. Al terminar,
          el usuario pulsa «Enviar» y sus respuestas van directamente a tu
          correo, sin que vea puntajes ni resultados.
        </p>
      </header>
      <div className="mt-6">
        <PanelAccesosPacientes />
      </div>
    </div>
  );
}
