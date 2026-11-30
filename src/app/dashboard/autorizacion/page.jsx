import PanelAutorizacion from "@/components/dashboard/PanelAutorizacion";

export const metadata = {
  title: "Autorización de usuarios · Panel Teraocupame.cl",
  description:
    "Revisa las solicitudes de acceso y autoriza o bloquea cuentas desde el panel de administración.",
};

/* Sección «Autorización de usuarios» del panel. */
export default function AutorizacionPage() {
  return (
    <div>
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-marca-600">
          Administración
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-marca-800 sm:text-3xl">
          Autorización de usuarios
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-7 text-neutral-600">
          Revisa las solicitudes de acceso y decide quién puede usar las
          evaluaciones: autoriza, rechaza o bloquea cuentas según corresponda.
        </p>
      </header>
      <PanelAutorizacion />
    </div>
  );
}
