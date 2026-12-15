"use client";

import { Suspense, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useClerk, useUser } from "@clerk/nextjs";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ClipboardList,
  House,
  Layers,
  Link2,
  LogOut,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import LiquidGlassExpandableSidebar from "@/components/ui/liquid-glass-expandable-sidebar";
import { esRolAdmin } from "@/lib/roles";

/* Menú del panel con el diseño de cristal líquido
   (src/components/ui/liquid-glass-expandable-sidebar.jsx). Sustituye al
   Sidebar anterior: queda fijo a la izquierda como panel flotante de
   cristal y se puede contraer a un riel de iconos. En móvil arranca
   contraído y, al expandirse, flota sobre el contenido.
   Los grupos con soloAdmin los ve únicamente el administrador
   (rol en publicMetadata de Clerk). */
const GRUPOS = [
  {
    label: "Panel",
    items: [
      { id: "inicio", href: "/dashboard", label: "Inicio", icon: <House /> },
      { id: "pacientes", href: "/dashboard/pacientes", label: "Pacientes", icon: <Link2 /> },
      { id: "material", href: "/dashboard/material", label: "Material TO", icon: <Layers /> },
    ],
  },
  {
    label: "Evaluación",
    items: [
      { id: "formularios", href: "/dashboard/formularios", label: "Formularios", icon: <ClipboardList /> },
    ],
  },
  {
    label: "Administración",
    soloAdmin: true,
    items: [
      { id: "usuarios", href: "/dashboard/usuarios", label: "Crear usuarios", icon: <UserPlus /> },
      { id: "permisos", href: "/dashboard/permisos", label: "Permisos", icon: <ShieldCheck /> },
    ],
  },
];

/* La ruta actual mapeada al id del enlace activo; ver un formulario
   embebido (?formulario=slug) también marca Formularios, como hacía
   el menú anterior. */
function useIdActivo() {
  const ruta = usePathname();
  const slugFormulario = useSearchParams().get("formulario");
  return useMemo(() => {
    if (ruta === "/dashboard") return slugFormulario ? "formularios" : "inicio";
    if (ruta.startsWith("/dashboard/formularios")) return "formularios";
    if (ruta.startsWith("/dashboard/pacientes")) return "pacientes";
    if (ruta.startsWith("/dashboard/material")) return "material";
    if (ruta.startsWith("/dashboard/usuarios")) return "usuarios";
    if (ruta.startsWith("/dashboard/permisos")) return "permisos";
    return undefined;
  }, [ruta, slugFormulario]);
}

/* Logotipo de marca para el encabezado del panel de cristal.
   El wordmark ancho sustituye al cuadro de marca del componente y al
   nombre repetido en el texto (ver estilos-logo-panel). */
function LogoPanel() {
  return (
    <Image
      src="/images/logo-side-bar.png"
      alt=""
      width={1908}
      height={824}
      priority
      className="logo-panel"
    />
  );
}

/* El logo entra por brandIcon, dentro del cuadro .gn-sidebar-mark:
   estas reglas le quitan el recuadro al contener el wordmark, lo
   dimensionan (ancho expandido / riel contraído), lo centran en la
   fila de cabecera (el botón de contraer pasa a absoluto a la
   derecha para no desplazarlo) y ocultan el nombre duplicado. */
const estilosLogoPanel = `
.gn-sidebar-brand:has(.logo-panel) { position: relative; }
.gn-sidebar-mark:has(.logo-panel) { inline-size: 100%; block-size: auto; background: none; box-shadow: none; }
.gn-sidebar .logo-panel { inline-size: 106px; block-size: auto; object-fit: contain; }
.gn-sidebar[data-expanded="false"] .logo-panel { inline-size: 46px; }
.gn-sidebar[data-expanded="true"] .gn-sidebar-brand:has(.logo-panel) > button { position: absolute; inset-inline-end: 0; top: calc(50% - 6px); margin: 0; transform: translateY(-50%); }
.gn-sidebar-brand:has(.logo-panel) .gn-sidebar-brand-copy strong { display: none; }
`;

function ContenidoVidrio() {
  const router = useRouter();
  const clerk = useClerk();
  const { isLoaded, user } = useUser();
  const idActivo = useIdActivo();

  /* Suscripción al corte móvil/escritorio (lg): en servidor y en el
     primer render se asume contraído y useSyncExternalStore corrige
     tras hidratar sin desajuste. */
  const enEscritorio = useSyncExternalStore(
    (avisar) => {
      const media = window.matchMedia("(min-width: 1024px)");
      media.addEventListener("change", avisar);
      return () => media.removeEventListener("change", avisar);
    },
    () => window.matchMedia("(min-width: 1024px)").matches,
    () => false,
  );

  /* Elección del usuario (null = sin elegir): mientras no haya
     elección, el panel sigue al breakpoint. */
  const [eleccion, setEleccion] = useState(null);
  const expandido = eleccion ?? enEscritorio;
  const setExpandido = setEleccion;

  const esAdmin = isLoaded && esRolAdmin(user?.publicMetadata);
  const grupos = useMemo(
    () =>
      GRUPOS.filter((grupo) => !grupo.soloAdmin || esAdmin).map(({ label, items }) => ({
        label,
        items,
      })),
    [esAdmin],
  );

  const nombre =
    user?.fullName ||
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
    "Usuario";
  const inicial = (
    user?.firstName?.[0] ||
    user?.primaryEmailAddress?.emailAddress?.[0] ||
    "U"
  ).toUpperCase();

  /* El enlace de cuenta no lleva a una página del panel: abre la
     gestión del perfil de Clerk (desde ahí también se puede salir). */
  const cuenta = isLoaded
    ? {
        id: "cuenta",
        name: nombre,
        detail: esAdmin ? "Administrador" : "Evaluador",
        initials: inicial,
        href: "#perfil",
      }
    : undefined;

  const alNavegar = (item, event) => {
    event.preventDefault();
    if (item.id === "cuenta") {
      clerk.openUserProfile?.();
      return;
    }
    router.push(item.href);
  };

  const cerrarSesion = async () => {
    await clerk.signOut({ redirectUrl: "/sign-in" });
  };

  /* El desplazamiento del contenido acompaña al panel: ancho del
     panel + su margen + una separación de 36 px. */
  useEffect(() => {
    const panel = document.getElementById("panel-admin");
    if (!panel) return;
    panel.style.setProperty(
      "--ancho-panel",
      expandido ? "calc(260px + 52px)" : "calc(68px + 48px)",
    );
  }, [expandido]);

  return (
    <div className="fixed inset-y-0 left-0 z-50 flex flex-col items-start gap-3 p-4">
      <style>{estilosLogoPanel}</style>
      <LiquidGlassExpandableSidebar
        groups={grupos}
        activeId={idActivo}
        brand="TeraOcupame"
        brandIcon={<LogoPanel />}
        account={cuenta}
        expanded={expandido}
        onExpandedChange={setExpandido}
        onNavigate={alNavegar}
        glass={{ blur: 6, opacity: 0.14, distortion: 20 }}
        style={{ "--gn-sidebar-inset": "88px" }}
      />
      <button
        type="button"
        onClick={cerrarSesion}
        title="Cerrar sesión"
        className={
          "flex h-11 items-center gap-2 rounded-2xl border border-white/70 bg-white/50 text-[13px] font-semibold text-marca-800 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_10px_24px_-16px_rgba(38,50,56,0.5)] backdrop-blur-md transition-[width,background-color] duration-300 motion-reduce:transition-none hover:bg-white/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca-600 " +
          (expandido ? "w-[260px] justify-start px-3.5" : "w-[68px] justify-center")
        }
      >
        <LogOut className="h-[17px] w-[17px] shrink-0" aria-hidden="true" />
        {expandido && <span>Cerrar sesión</span>}
      </button>
    </div>
  );
}

/* Suspense por useSearchParams (obligatorio al prerenderizar). */
export default function SidebarVidrio() {
  return (
    <Suspense fallback={null}>
      <ContenidoVidrio />
    </Suspense>
  );
}
