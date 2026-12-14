"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useClerk, useUser } from "@clerk/nextjs";
import { usePathname, useSearchParams } from "next/navigation";
import {
  ChevronDown,
  ChevronsLeft,
  ClipboardList,
  Layers,
  Link2,
  Power,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { esRolAdmin } from "@/lib/roles";

/* Menú lateral del panel. En escritorio queda fijo a la izquierda
   y se puede contraer; en móvil es un cajón desde la barra superior.
   Las entradas con soloAdmin las ve únicamente el administrador
   (rol en publicMetadata de Clerk). */
const FONDO =
  "bg-[radial-gradient(ellipse_at_top,#2ec4bc_0%,#12807e_42%,#0b6366_100%)] text-white";

const MENU = [
  { label: "Crear usuarios", href: "/dashboard/usuarios", icono: UserPlus, prefijo: "/dashboard/usuarios", soloAdmin: true },
  {
    label: "Formularios",
    href: "/dashboard/formularios",
    icono: ClipboardList,
    prefijo: "/dashboard/formularios",
    tambienFormulario: true,
  },
  { label: "Pacientes", href: "/dashboard/pacientes", icono: Link2, prefijo: "/dashboard/pacientes" },
  { label: "Permisos", href: "/dashboard/permisos", icono: ShieldCheck, prefijo: "/dashboard/permisos", soloAdmin: true },
  { label: "Material TO", href: "/dashboard/material", icono: Layers, prefijo: "/dashboard/material" },
];

function LogoPanel({ className }) {
  return (
    <Image
      src="/images/ss.png"
      alt="TeraOcupame"
      width={1780}
      height={884}
      priority
      className={cn("object-contain", className)}
    />
  );
}

/* Marca y navegación del panel, compartidas entre el aside fijo y
   el cajón móvil. */
function ContenidoPanel({ alNavegar, alSalir, alColapsar, colapsado, usuario }) {
  const ruta = usePathname();
  const parametros = useSearchParams();
  const slugActivo = parametros.get("formulario");
  const nombre = usuario?.nombre ?? "Usuario";
  const inicial = usuario?.inicial ?? "U";
  const esAdmin = Boolean(usuario?.esAdmin);
  const menuVisible = MENU.filter((item) => !item.soloAdmin || esAdmin);
  const [menuUsuario, setMenuUsuario] = useState(false);

  return (
    <div className={cn("relative flex h-full flex-col overflow-hidden", FONDO)}>
      <svg
        aria-hidden="true"
        viewBox="0 0 320 180"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 w-full"
      >
        <path
          d="M0 92c48-28 92 36 150 18 46-14 78-46 170-18v88H0Z"
          fill="#1ecfc6"
          opacity="0.45"
        />
        <path d="M0 128c62-46 118 34 176 8 40-18 86-8 144 20v24H0Z" fill="#67f6ee" opacity="0.9" />
      </svg>

      <div className="relative z-10 px-4 pb-2 pt-4">
        <button
          type="button"
          onClick={alColapsar}
          aria-label={colapsado ? "Expandir menú lateral" : "Contraer menú lateral"}
          className="absolute top-3 right-3 hidden h-9 w-9 items-center justify-center rounded-xl border border-white/35 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:flex"
        >
          <ChevronsLeft
            className={cn(
              "h-4 w-4 transition-transform duration-300 motion-reduce:transition-none",
              colapsado && "rotate-180",
            )}
            aria-hidden="true"
          />
        </button>
        <LogoPanel
          className={cn("mx-auto mt-7 h-[4.75rem] w-[72%]", colapsado && "lg:mt-12 lg:h-10 lg:w-12")}
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 140 16"
          className={cn("mx-auto -mt-1 h-3 w-28", colapsado && "lg:hidden")}
        >
          <path
            d="M6 11c28-9 58-9 86 1 14 5 28 3 42-5"
            fill="none"
            stroke="#67f6ee"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <nav aria-label="Panel de administración" className="relative z-10 flex-1 space-y-1 overflow-y-auto px-4 pt-6 pb-4">
        {menuVisible.map((item) => {
          const activo =
            ruta === item.href ||
            ruta.startsWith(`${item.prefijo}/`) ||
            (item.tambienFormulario && Boolean(slugActivo));
          const Icono = item.icono;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={alNavegar}
              aria-current={activo ? "page" : undefined}
              title={item.label}
              className={cn(
                "relative flex min-h-12 items-center gap-3 rounded-2xl px-4 text-[15px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
                colapsado && "lg:justify-center lg:px-0",
                activo
                  ? "bg-gradient-to-r from-[#5adcd4] to-[#149e97] font-semibold text-white"
                  : "text-white hover:bg-white/10",
              )}
            >
              {activo ? (
                <span className="absolute top-1/2 left-1.5 h-7 w-1.5 -translate-y-1/2 rounded-full bg-white" />
              ) : null}
              <Icono className={cn("h-5 w-5 shrink-0", activo && "ml-2")} aria-hidden="true" />
              <span className={cn("min-w-0 flex-1 truncate", colapsado && "lg:hidden")}>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="relative z-10 p-3">
        <button
          type="button"
          onClick={() => setMenuUsuario((valor) => !valor)}
          aria-expanded={menuUsuario}
          className={cn(
            "flex min-h-12 w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
            colapsado && "lg:justify-center lg:px-0",
          )}
        >
          <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0c5c5a] text-sm font-bold text-white">
            {inicial}
            <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#12807e]" />
          </span>
          <span className={cn("min-w-0 flex-1", colapsado && "lg:hidden")}>
            <span className="block truncate text-sm font-semibold leading-5 text-white">{nombre}</span>
            <span className="block truncate text-xs leading-4 text-white/75">
              {esAdmin ? "Administrador" : "Evaluador"}
            </span>
          </span>
          <ChevronDown
            className={cn(
              "h-4 w-4 shrink-0 text-white/80 transition-transform motion-reduce:transition-none",
              menuUsuario && "rotate-180",
              colapsado && "lg:hidden",
            )}
            aria-hidden="true"
          />
        </button>
        {menuUsuario ? (
          <button
            type="button"
            onClick={alSalir}
            title="Cerrar sesión"
            className={cn(
              "mt-1 flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-[13px] font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
              colapsado && "lg:justify-center lg:px-0",
            )}
          >
            <Power className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            <span className={cn(colapsado && "lg:hidden")}>Cerrar sesión</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}

export default function Sidebar() {
  const [abierto, setAbierto] = useState(false);
  const [colapsado, setColapsado] = useState(false);
  const { signOut } = useClerk();
  const { user, isLoaded } = useUser();

  const usuario = isLoaded
    ? {
        nombre:
          user?.fullName ||
          [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
          "Usuario",
        email: user?.primaryEmailAddress?.emailAddress ?? "",
        inicial: (
          user?.firstName?.[0] ||
          user?.primaryEmailAddress?.emailAddress?.[0] ||
          "U"
        ).toUpperCase(),
        esAdmin: esRolAdmin(user?.publicMetadata),
      }
    : null;

  useEffect(() => {
    const panel = document.getElementById("panel-admin");
    if (!panel) return;
    const ancho = window.matchMedia("(min-width: 1024px)").matches && colapsado ? "4.75rem" : "19rem";
    panel.style.setProperty("--ancho-panel", ancho);
  }, [colapsado]);

  const cerrarSesion = async () => {
    setAbierto(false);
    await signOut({ redirectUrl: "/sign-in" });
  };

  return (
    <>
      {/* Barra superior móvil con acceso al cajón */}
      <div className={cn("sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-white/15 px-4 lg:hidden", FONDO)}>
        <Link href="/dashboard" className="flex min-w-0 flex-1 items-center">
          <LogoPanel className="h-10" />
        </Link>
        <button
          type="button"
          onClick={() => setAbierto((valor) => !valor)}
          aria-expanded={abierto}
          aria-controls="panel-lateral"
          aria-label={abierto ? "Cerrar menú del panel" : "Abrir menú del panel"}
          className="flex h-11 w-11 items-center justify-center rounded-xl text-white transition-colors hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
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
      {abierto ? (
        <div
          aria-hidden="true"
          onClick={() => setAbierto(false)}
          className="fixed inset-0 z-40 bg-[#041816]/55 lg:hidden"
        />
      ) : null}

      {/* Panel lateral: cajón en móvil, fijo en escritorio */}
      <aside
        id="panel-lateral"
        data-colapsado={colapsado ? "true" : "false"}
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-[19rem] border-r border-white/5 transition-[width,transform] duration-300 motion-reduce:transition-none lg:translate-x-0",
          colapsado && "lg:w-[4.75rem]",
          abierto ? "translate-x-0 shadow-2xl" : "-translate-x-full",
        )}
      >
        <Suspense fallback={<div className={cn("h-full", FONDO)} />}>
          <ContenidoPanel
            alNavegar={() => setAbierto(false)}
            alSalir={cerrarSesion}
            alColapsar={() => setColapsado((valor) => !valor)}
            colapsado={colapsado}
            usuario={usuario}
          />
        </Suspense>
      </aside>
    </>
  );
}
