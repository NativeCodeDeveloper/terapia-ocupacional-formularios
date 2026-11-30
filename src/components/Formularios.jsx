import Link from "next/link";
import { FORMULARIOS } from "@/lib/formularios";

/* Apartado de formularios: banda celeste con el mismo patrón de
   colores del hero (navy + verde agua sobre panel #d9eaf6). El
   catálogo vive en src/lib/formularios.js, compartido con el panel
   de administración. */
export default function Formularios() {
  return (
    <section
      id="formularios"
      aria-labelledby="titulo-formularios"
      className="bg-[#d9eaf6] pt-32 pb-16 sm:pt-48 sm:pb-24"
    >
      <div className="mx-auto max-w-6xl px-5 lg:px-0">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-700">
            Evaluaciones
          </p>
          <h2
            id="titulo-formularios"
            className="mt-3 text-3xl font-extrabold uppercase tracking-tight text-indigo-950 sm:text-4xl"
          >
            Formularios <span className="text-teal-700">disponibles</span>
          </h2>
          <p className="mt-4 text-[15px] leading-7 text-neutral-700">
            Selecciona el formulario que necesitas completar. Al terminar podrás revisar un
            resumen y descargar el informe con la puntuación interpretada.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {FORMULARIOS.map((f) => (
            <Link
              key={f.href}
              href={f.href}
              className="group flex flex-col rounded-2xl bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.06)] transition-all hover:-translate-y-1 hover:shadow-[0_28px_60px_-28px_rgba(13,148,136,0.45)]"
            >
              <span className="w-fit rounded-full bg-teal-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-teal-800">
                {f.instrumento}
              </span>
              <span className="mt-3 text-[15px] font-bold tracking-tight text-indigo-950">
                {f.titulo}
              </span>
              <span className="mt-1 pb-4 text-[13px] leading-5 text-neutral-600">
                {f.descripcion}
              </span>
              <span className="mt-auto flex items-center justify-between gap-3 border-t border-neutral-100 pt-3 text-xs text-neutral-400">
                <span>{f.preguntas} preguntas · Informe {f.informes}</span>
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-700 transition-colors group-hover:bg-teal-600 group-hover:text-white"
                >
                  →
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
