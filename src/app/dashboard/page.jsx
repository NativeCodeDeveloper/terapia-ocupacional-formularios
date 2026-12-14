"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { FORMULARIOS, slugFormulario } from "@/lib/formularios";
import { MATERIALES } from "@/lib/materiales";
import { USUARIOS_DEMO } from "@/lib/usuarios-demo";
import { esRolAdmin, puedeAccederFormulario } from "@/lib/roles";
import VistaFormularioPanel from "@/components/dashboard/VistaFormularioPanel";
import {
  IconoFormularios,
  IconoMaterial,
  IconoUsuarios,
} from "@/components/dashboard/iconos";

/* Resumen de acceso del panel: tarjetas que llevan a las secciones
   del sidebar; la de autorización es solo del administrador. */
const TARJETAS = [
  {
    href: "/dashboard/autorizacion",
    titulo: "Autorización de usuarios",
    valor: `${USUARIOS_DEMO.filter((u) => u.estado === "pendiente").length} pendientes`,
    detalle: "Revisa las solicitudes de acceso y autoriza o bloquea cuentas.",
    Icono: IconoUsuarios,
    destacada: true,
    soloAdmin: true,
  },
  {
    href: "/dashboard/formularios",
    titulo: "Formularios",
    valor: `${FORMULARIOS.length} formularios`,
    detalle: "Instrumentos publicados con puntuación automática e informe descargable.",
    Icono: IconoFormularios,
  },
];

function InicioDashboard() {
  const parametros = useSearchParams();
  const { isLoaded, user } = useUser();
  const metadata = user?.publicMetadata;
  const esAdmin = isLoaded && esRolAdmin(metadata);

  const slug = parametros.get("formulario");
  const seleccionado = FORMULARIOS.find((f) => slugFormulario(f.href) === slug);

  /* La vista embebida no pasa por el middleware (el formulario se
     renderiza dentro de la página), así que el permiso se revisa
     aquí: los formularios no envían nada al servidor, pero igual no
     se muestra lo que el usuario no tiene asignado. */
  if (seleccionado) {
    /* Mientras Clerk carga el usuario no se decide el acceso: se
       evita el flash de «sin acceso» para quien en realidad puede. */
    if (!isLoaded) {
      return <p className="text-sm text-neutral-500">Cargando formulario…</p>;
    }
    if (!puedeAccederFormulario(metadata, seleccionado.href)) {
      return (
        <div>
          <header>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-marca-600">
              {seleccionado.instrumento}
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-marca-800 sm:text-3xl">
              {seleccionado.titulo}
            </h1>
            <p className="mt-3 max-w-2xl text-[15px] leading-7 text-neutral-600">
              No tienes acceso a este formulario. Solicítalo al administrador
              de la plataforma.
            </p>
          </header>
        </div>
      );
    }
    return (
      <div>
        <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-marca-600">
              {seleccionado.instrumento}
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-marca-800 sm:text-3xl">
              {seleccionado.titulo}
            </h1>
            <p className="mt-2 max-w-2xl text-[15px] leading-6 text-neutral-600">
              {seleccionado.descripcion}
            </p>
          </div>
          <Link
            href="/dashboard"
            className="inline-flex h-10 items-center rounded-xl border border-marca-200 bg-white px-4 text-[13px] font-semibold text-marca-700 transition-colors hover:bg-marca-50"
          >
            ← Volver al inicio
          </Link>
        </header>
        <VistaFormularioPanel href={seleccionado.href} />
      </div>
    );
  }

  return (
    <div>
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-marca-600">
          Panel de administración
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-marca-800 sm:text-3xl">
          Bienvenido al panel de TeraOcupame
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-7 text-neutral-600">
          Desde aquí gestionas la autorización de usuarios, el material
          disponible y los formularios de evaluación publicados en el sitio.
          Elige un instrumento en el menú para verlo en esta página.
        </p>
        <p className="mt-4 inline-flex max-w-2xl items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] leading-5 text-amber-800">
          <span aria-hidden="true">⚠️</span>
          Los datos de usuarios son de ejemplo: la autenticación y la
          autorización se conectarán al servidor más adelante.
        </p>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TARJETAS.filter((tarjeta) => !tarjeta.soloAdmin || esAdmin).map(({ href, titulo, valor, detalle, Icono, destacada }) => (
          <Link
            key={href}
            href={href}
            className="group flex flex-col rounded-2xl border border-marca-100 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.06)] transition-all hover:-translate-y-0.5 hover:border-marca-300 hover:shadow-[0_16px_40px_-20px_rgba(6,148,148,0.4)]"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-marca-50 text-marca-600">
                <Icono className="h-5 w-5" />
              </span>
              {destacada && (
                <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-700 ring-1 ring-inset ring-amber-200">
                  Requiere revisión
                </span>
              )}
            </div>
            <h2 className="mt-4 text-[15px] font-bold tracking-tight text-marca-900">
              {titulo}
            </h2>
            <p className="mt-1 text-xl font-bold text-marca-600">{valor}</p>
            <p className="mt-1 pb-3 text-[13px] leading-5 text-neutral-600">{detalle}</p>
            <span className="mt-auto flex items-center gap-1.5 border-t border-marca-50 pt-3 text-xs font-semibold text-marca-700">
              Ir a la sección
              <span
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-0.5"
              >
                →
              </span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function PanelInicio() {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-neutral-500">Cargando panel…</p>
      }
    >
      <InicioDashboard />
    </Suspense>
  );
}