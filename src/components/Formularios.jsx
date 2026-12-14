"use client";

import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { FORMULARIOS } from "@/lib/formularios";
import { puedeAccederFormulario } from "@/lib/roles";

/* Apartado de formularios: banda celeste con el mismo patrón de
   colores del hero (navy + verde agua sobre panel #d9eaf6). El
   catálogo vive en src/lib/formularios.js, compartido con el panel
   de administración. Se muestra filtrado por usuario: el admin ve
   todo; el resto, solo los hrefs asignados por el administrador en
   su publicMetadata (es client para leer useUser sin bailouts de
   Suspense con cacheComponents activo). */
export default function Formularios() {
  const { isLoaded, user } = useUser();
  const metadata = user?.publicMetadata;

  const visibles = FORMULARIOS.filter((f) => puedeAccederFormulario(metadata, f.href));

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

        {isLoaded && visibles.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-teal-700/30 bg-white px-5 py-10 text-center text-sm text-neutral-600">
            No tienes formularios asignados todavía. Solicita acceso al
            administrador de la plataforma.
          </p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {visibles.map((f) => (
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
        )}
      </div>
    </section>
  );
}
