import Image from "next/image";
import Link from "next/link";
import { MATERIALES, TIENDA_TO } from "@/lib/materiales";

/* Sección «Material disponible» del panel: el mismo catálogo de la
   página pública /material (portadas en /public/material). */

/* Dimensiones de las portadas convertidas (1200×920 px, WebP
   con transparencia). */
const PORTADA_ANCHO = 1200;
const PORTADA_ALTO = 920;

export const metadata = {
  title: "Material disponible · Panel Teraocupame.cl",
  description:
    "Catálogo de material de terapia ocupacional disponible, visto desde el panel de administración.",
};

export default function MaterialPanel() {
  return (
    <div>
      <header>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-marca-600">
              Material TO
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-marca-800 sm:text-3xl">
              Material disponible
            </h1>
            <p className="mt-3 max-w-2xl text-[15px] leading-7 text-neutral-600">
              Los {MATERIALES.length} materiales del catálogo de TeraOcupame.
              Cada recuadro enlaza a su producto en la tienda oficial.
            </p>
          </div>
          <Link
            href="/material"
            className="inline-flex h-10 items-center rounded-xl border border-marca-200 bg-white px-4 text-[13px] font-semibold text-marca-700 transition-colors hover:bg-marca-50"
          >
            Ver módulo público ↗
          </Link>
        </div>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MATERIALES.map(({ titulo, portada, tienda }) => (
          <a
            key={titulo}
            href={tienda ?? TIENDA_TO}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col rounded-2xl border border-marca-100 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.06)] transition-all hover:-translate-y-0.5 hover:border-marca-300 hover:shadow-[0_16px_40px_-20px_rgba(6,148,148,0.4)]"
          >
            {portada ? (
              /* Portada oficial del material */
              <div className="aspect-[4/3] overflow-hidden rounded-xl border border-marca-100 bg-marca-50/50">
                <Image
                  src={portada}
                  alt={`Portada del material ${titulo}`}
                  width={PORTADA_ANCHO}
                  height={PORTADA_ALTO}
                  sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw"
                  className="h-full w-full object-cover"
                />
              </div>
            ) : (
              /* Zona reservada para los materiales sin portada */
              <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-marca-200 bg-marca-50/50 text-center">
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-marca-600 shadow-sm"
                >
                  📄
                </span>
                <span className="px-4 text-[11px] font-medium uppercase tracking-wider text-marca-700/70">
                  Portada próximamente
                </span>
              </div>
            )}
            <h2 className="mt-3 text-[15px] font-bold leading-5 tracking-tight text-marca-900">
              {titulo}
            </h2>
            <span className="mt-3 flex items-center justify-between border-t border-marca-50 pt-3 text-xs text-marca-700">
              <span>Ver en la tienda de TeraOcupame</span>
              <span
                aria-hidden="true"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-marca-50 text-marca-600 transition-transform group-hover:translate-x-0.5"
              >
                ↗
              </span>
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
