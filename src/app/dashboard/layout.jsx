import SidebarVidrio from "@/components/dashboard/SidebarVidrio";

/* Diseño del panel de administración: panel flotante de cristal fijo a
   la izquierda (se contrae a riel de iconos, ver SidebarVidrio) y
   contenido a la derecha. El contenido se separa con --ancho-panel,
   que SidebarVidrio ajusta al expandir o contraer. En móvil el panel
   arranca contraído y flota sobre el contenido. */
export const metadata = {
  title: "Panel de administración · Teraocupame.cl",
  description:
    "Panel privado de TeraOcupame: autorización de usuarios, material disponible y formularios de evaluación.",
};

export default function DashboardLayout({ children }) {
  return (
    <div
      id="panel-admin"
      style={{ "--ancho-panel": "calc(260px + 52px)" }}
      className="relative isolate min-h-screen bg-marca-50/60 font-[family-name:var(--font-geist-sans)]"
    >
      {/* Fondo decorativo con la paleta de marca: da material detrás
          del cristal para que la refracción y los brillos se lean. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(1100px_700px_at_115%_-10%,#d3eff4_0%,transparent_62%),radial-gradient(900px_620px_at_-15%_115%,#a9e0ea_0%,transparent_58%)]" />
        <div className="absolute -top-28 -left-20 h-96 w-96 rounded-full bg-marca-300/50 blur-3xl" />
        <div className="absolute top-1/4 -left-28 h-80 w-80 rounded-full bg-marca-400/30 blur-3xl" />
        <div className="absolute -bottom-32 left-16 h-72 w-72 rounded-full bg-marca-200/70 blur-3xl" />
      </div>
      <SidebarVidrio />
      <div className="relative transition-[padding] duration-500 motion-reduce:transition-none pl-24 lg:pl-[var(--ancho-panel)]">
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
