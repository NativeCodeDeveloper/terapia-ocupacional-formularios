"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  IconoFormularios,
  IconoInicio,
  IconoMaterial,
  IconoSalir,
  IconoUsuarios,
} from "./iconos";

/* Menú lateral del panel de administración. En escritorio queda
   fijo a la izquierda; en móvil se convierte en un cajón que se
   abre desde la barra superior. */
const MENU = [
  { label: "Inicio", href: "/dashboard", icono: IconoInicio, exacto: true },
  {
    label: "Autorización de usuarios",
    href: "/dashboard/autorizacion",
    icono: IconoUsuarios,
  },
  {
    label: "Material disponible",
    href: "/dashboard/material",
    icono: IconoMaterial,
  },
  { label: "Formularios", href: "/dashboard/formularios", icono: IconoFormularios },
];

function LogoPanel({ oscuro }) {
  return (
    <span
      className={cn(
        "flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl p-1",
        oscuro ? "bg-white shadow-sm" : "bg-marca-600",
      )}
    >
      <Image
        src="/images/logo-teraocupame-superheroe.png"
        alt=""
        width={1234}
        height={1244}
        className="h-full w-full object-contain"
      />
    </span>
  );
}

/* Marca y navegación del panel, compartidas entre el aside fijo y
   el cajón móvil. */
function ContenidoPanel({ alNavegar, alSalir }) {
  const ruta = usePathname();

  return (
    <div className="flex h-full flex-col bg-marca-900">
      <div className="p-5">
        <div className="flex items-center gap-3">
          <LogoPanel oscuro />
          <div>
            <p className="text-[15px] font-bold leading-4 tracking-tight text-white">
              TeraOcupame
            </p>
            <p className="mt-0.5 text-[11px] leading-4 text-white/60">
              Panel de administración
            </p>
          </div>
        </div>
      </div>

      <nav aria-label="Panel de administración" className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {MENU.map((item) => {
          const activo = item.exacto
            ? ruta === item.href
            : ruta.startsWith(item.href);
          const Icono = item.icono;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={alNavegar}
              aria-current={activo ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition-colors",
                activo
                  ? "bg-white/10 text-white"
                  : "text-white/70 hover:bg-white/5 hover:text-white",
              )}
            >
              <Icono className="h-[18px] w-[18px] shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Cuenta conectada y salida, siempre al fondo del panel.
          Pendiente: conectar con autenticación cuando exista. */}
      <div className="border-t border-white/10 p-4">
        <div className="mb-3 flex items-center gap-3 px-1">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-marca-400/25 text-[13px] font-bold text-marca-200">
            A
          </span>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold leading-4 text-white">
              Administrador
            </p>
            <p className="mt-0.5 truncate text-[11px] leading-4 text-white/55">
              admin@teraocupame.cl
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={alSalir}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-white/70 transition-colors hover:bg-red-500/15 hover:text-red-200"
        >
          <IconoSalir className="h-[18px] w-[18px] shrink-0" />
          Cerrar sesión
        </button>
      </div>
    </div>
  );
}

export default function Sidebar() {
  const [abierto, setAbierto] = useState(false);
  const router = useRouter();

  /* Pendiente: conectar con autenticación cuando exista; por ahora
     cerrar sesión vuelve al sitio público. */
  const cerrarSesion = () => {
    setAbierto(false);
    router.push("/");
  };

  return (
    <>
      {/* Barra superior móvil con acceso al cajón */}
      <div className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-marca-100 bg-white px-4 lg:hidden">
        <Link href="/dashboard" className="flex items-center gap-3">
          <LogoPanel />
          <span>
            <span className="block text-[15px] font-bold leading-4 tracking-tight text-marca-900">
              TeraOcupame
            </span>
            <span className="mt-0.5 block text-[11px] leading-4 text-neutral-500">
              Panel de administración
            </span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setAbierto((v) => !v)}
          aria-expanded={abierto}
          aria-controls="panel-lateral"
          aria-label={abierto ? "Cerrar menú del panel" : "Abrir menú del panel"}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-marca-800 transition-colors hover:bg-marca-50"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="h-5 w-5"
            aria-hidden="true"
          >
            {abierto ? <path d="M18 6 6 18M6 6l12 12" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {/* Fondo oscurecido tras el cajón móvil */}
      {abierto && (
        <div
          aria-hidden="true"
          onClick={() => setAbierto(false)}
          className="fixed inset-0 z-40 bg-marca-950/45 lg:hidden"
        />
      )}

      {/* Panel lateral: cajón en móvil, fijo en escritorio */}
      <aside
        id="panel-lateral"
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-72 transition-transform duration-300 lg:w-64 lg:translate-x-0",
          abierto ? "translate-x-0 shadow-2xl" : "-translate-x-full",
        )}
      >
        <ContenidoPanel alNavegar={() => setAbierto(false)} alSalir={cerrarSesion} />
      </aside>
    </>
  );
}
