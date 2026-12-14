import Link from "next/link";
import PanelFormularios from "@/components/dashboard/PanelFormularios";
import { FORMULARIOS } from "@/lib/formularios";

export const metadata = {
  title: "Formularios disponibles · Panel Teraocupame.cl",
  description:
    "Consulta los formularios de evaluación publicados en el sitio desde el panel de administración.",
};

/* Sección «Formularios» del panel: listado de solo lectura de los
   formularios publicados, con enlace para abrir cada uno. */
export default function FormulariosPanel() {
  return (
    <div className="-mx-1 w-[calc(100%+0.5rem)] sm:-mx-3 sm:w-[calc(100%+1.5rem)] lg:-mx-5 lg:w-[calc(100%+2.5rem)]">
      <header>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-marca-600">
              Evaluaciones
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-marca-800 sm:text-3xl">
              Formularios disponibles
            </h1>
            <p className="mt-3 max-w-2xl text-[15px] leading-7 text-neutral-600">
              Los {FORMULARIOS.length} formularios publicados en el sitio, con
              su puntuación automática e informe descargable. Esta vista es de
              solo consulta para el administrador.
            </p>
          </div>
          <Link
            href="/formularios"
            className="inline-flex h-10 items-center rounded-xl border border-marca-200 bg-white px-4 text-[13px] font-semibold text-marca-700 transition-colors hover:bg-marca-50"
          >
            Ver página pública ↗
          </Link>
        </div>
      </header>

      <PanelFormularios />
    </div>
  );
}