import Link from "next/link";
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
    <div>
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

      <div className="mt-8 overflow-hidden rounded-2xl border border-marca-100 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.06)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-marca-50/70 text-[11px] uppercase tracking-wider text-marca-800/60">
              <tr>
                <th scope="col" className="px-5 py-3.5 font-bold">Instrumento</th>
                <th scope="col" className="px-5 py-3.5 font-bold">Formulario</th>
                <th scope="col" className="px-5 py-3.5 font-bold">Preguntas</th>
                <th scope="col" className="px-5 py-3.5 font-bold">Informe</th>
                <th scope="col" className="px-5 py-3.5 text-right font-bold">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-marca-50">
              {FORMULARIOS.map((f) => (
                <tr key={f.href} className="transition-colors hover:bg-marca-50/50">
                  <td className="px-5 py-4">
                    <span className="inline-flex w-fit rounded-full bg-marca-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-marca-700">
                      {f.instrumento}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-marca-900">{f.titulo}</p>
                    <p className="mt-0.5 text-xs leading-5 text-neutral-500">
                      {f.descripcion}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-neutral-600">{f.preguntas}</td>
                  <td className="px-5 py-4 text-neutral-600">{f.informes}</td>
                  <td className="px-5 py-4 text-right">
                    <Link
                      href={f.href}
                      className="inline-flex h-8 items-center rounded-lg border border-marca-200 px-3 text-xs font-semibold text-marca-700 transition-colors hover:bg-marca-50"
                    >
                      Abrir →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
