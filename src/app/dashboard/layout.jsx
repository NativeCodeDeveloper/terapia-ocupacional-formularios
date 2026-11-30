import Sidebar from "@/components/dashboard/Sidebar";

/* Diseño del panel de administración: barra lateral fija a la
   izquierda y contenido a la derecha; en móvil la barra pasa a ser
   un cajón (ver Sidebar). */
export const metadata = {
  title: "Panel de administración · Teraocupame.cl",
  description:
    "Panel privado de TeraOcupame: autorización de usuarios, material disponible y formularios de evaluación.",
};

export default function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen bg-marca-50/60 font-[family-name:var(--font-geist-sans)]">
      <Sidebar />
      <div className="lg:pl-64">
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
