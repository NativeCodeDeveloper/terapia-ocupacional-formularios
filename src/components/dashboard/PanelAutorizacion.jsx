"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { CLAVE_ALMACEN_USUARIOS, USUARIOS_DEMO } from "@/lib/usuarios-demo";
import { IconoBusqueda } from "./iconos";

/* Estilo de cada etiqueta de estado. */
const ETIQUETAS_ESTADO = {
  pendiente: "bg-amber-50 text-amber-700 ring-amber-200",
  autorizado: "bg-marca-50 text-marca-700 ring-marca-200",
  bloqueado: "bg-red-50 text-red-700 ring-red-200",
};

const TEXTO_ESTADO = {
  pendiente: "Pendiente",
  autorizado: "Autorizado",
  bloqueado: "Bloqueado",
};

const FILTROS = [
  { id: "todos", label: "Todos" },
  { id: "pendiente", label: "Pendientes" },
  { id: "autorizado", label: "Autorizados" },
  { id: "bloqueado", label: "Bloqueados" },
];

/* Id único mientras no haya usuarios reales: cualquier fila abre
   la misma vista de permisos. */
const ID_USUARIO_TEMPORAL = "u1";

/* Almacén externo respaldado en localStorage: useSyncExternalStore
   mantiene la lista sincronizada sin estados duplicados y sin
   desajustes de hidratación (el servidor siempre parte de los
   usuarios de ejemplo). */
let instantanea = null;
let oyentes = [];

function leerAlmacen() {
  try {
    const guardado = window.localStorage.getItem(CLAVE_ALMACEN_USUARIOS);
    return guardado ? JSON.parse(guardado) : USUARIOS_DEMO;
  } catch {
    /* Almacenamiento no disponible: se quedan los de ejemplo. */
    return USUARIOS_DEMO;
  }
}

function obtenerInstantanea() {
  if (!instantanea) instantanea = leerAlmacen();
  return instantanea;
}

function obtenerInstantaneaServidor() {
  return USUARIOS_DEMO;
}

function suscribir(oyente) {
  oyentes.push(oyente);
  /* Otra pestaña escribió: se descarta la copia y se relee. */
  const alCambiarOtraPestana = () => {
    instantanea = null;
    oyente();
  };
  window.addEventListener("storage", alCambiarOtraPestana);
  return () => {
    oyentes = oyentes.filter((o) => o !== oyente);
    window.removeEventListener("storage", alCambiarOtraPestana);
  };
}

function guardarUsuarios(siguiente) {
  instantanea = siguiente;
  try {
    window.localStorage.setItem(CLAVE_ALMACEN_USUARIOS, JSON.stringify(siguiente));
  } catch {
    /* Sin almacenamiento: los cambios viven solo en la sesión. */
  }
  oyentes.forEach((o) => o());
}

function normalizar(texto) {
  return texto.toLowerCase().trim();
}

/* Autorización de usuarios: mientras no exista servidor, la lista
   parte de los usuarios de ejemplo y los cambios se conservan en
   este navegador (localStorage). */
export default function PanelAutorizacion() {
  const router = useRouter();
  const usuarios = useSyncExternalStore(
    suscribir,
    obtenerInstantanea,
    obtenerInstantaneaServidor,
  );
  const [filtro, setFiltro] = useState("todos");
  const [busqueda, setBusqueda] = useState("");

  const contar = (estado) => usuarios.filter((u) => u.estado === estado).length;

  const visibles = useMemo(() => {
    const consulta = normalizar(busqueda);
    return usuarios.filter((u) => {
      const coincideEstado = filtro === "todos" || u.estado === filtro;
      const coincideBusqueda =
        !consulta || normalizar(`${u.nombre} ${u.correo} ${u.rut}`).includes(consulta);
      return coincideEstado && coincideBusqueda;
    });
  }, [usuarios, filtro, busqueda]);

  const establecerEstado = (id, estado) => {
    guardarUsuarios(usuarios.map((u) => (u.id === id ? { ...u, estado } : u)));
  };

  const irAPermisos = () => {
    router.push(`/dashboard/permisos/${ID_USUARIO_TEMPORAL}`);
  };

  return (
    <section>


      {/* Filtros por estado y búsqueda */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {FILTROS.map((f) => {
            const activo = filtro === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFiltro(f.id)}
                aria-pressed={activo}
                className={cn(
                  "h-9 rounded-xl px-3.5 text-[13px] font-semibold transition-colors",
                  activo
                    ? "bg-marca-600 text-white shadow-sm shadow-marca-600/25"
                    : "border border-marca-100 bg-white text-marca-800 hover:border-marca-300",
                )}
              >
                {f.label}
                <span className={cn("ml-1.5", activo ? "text-white/70" : "text-neutral-400")}>
                  {f.id === "todos" ? usuarios.length : contar(f.id)}
                </span>
              </button>
            );
          })}
        </div>
        <label className="relative sm:w-72">
          <span className="sr-only">Buscar usuario</span>
          <IconoBusqueda className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="search"
            value={busqueda}
            onChange={(evento) => setBusqueda(evento.target.value)}
            placeholder="Buscar por nombre, RUT o correo"
            className="h-9 w-full rounded-xl border border-marca-100 bg-white pl-9 pr-3 text-[13px] text-neutral-800 placeholder:text-neutral-400 focus:border-marca-400 focus:outline-none focus:ring-2 focus:ring-marca-400/25"
          />
        </label>
      </div>

      {visibles.length > 0 ? (
        <div className="overflow-hidden rounded-2xl border border-marca-100 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.06)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[840px] text-left text-sm">
              <thead className="bg-marca-50/70 text-[11px] uppercase tracking-wider text-marca-800/60">
                <tr>
                  <th scope="col" className="px-5 py-3.5 font-bold">Usuario</th>
                  <th scope="col" className="px-5 py-3.5 font-bold">RUT</th>
                  <th scope="col" className="px-5 py-3.5 font-bold">Rol</th>
                  <th scope="col" className="px-5 py-3.5 font-bold">Solicitud</th>
                  <th scope="col" className="px-5 py-3.5 font-bold">Estado</th>
                  <th scope="col" className="px-5 py-3.5 text-right font-bold">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-marca-50">
                {visibles.map((u) => (
                  <tr
                    key={u.rut}
                    onClick={irAPermisos}
                    className="cursor-pointer transition-colors hover:bg-marca-50/50"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-marca-900">{u.nombre}</p>
                      <p className="mt-0.5 text-xs text-neutral-500">{u.correo}</p>
                    </td>
                    <td className="px-5 py-4 text-neutral-600">{u.rut}</td>
                    <td className="px-5 py-4 text-neutral-600">{u.rol}</td>
                    <td className="px-5 py-4 text-neutral-600">{u.solicitud}</td>
                    <td className="px-5 py-4">
                      <span
                        className={cn(
                          "inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset",
                          ETIQUETAS_ESTADO[u.estado],
                        )}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                        {TEXTO_ESTADO[u.estado]}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/dashboard/permisos/${ID_USUARIO_TEMPORAL}`}
                          onClick={(evento) => evento.stopPropagation()}
                          className="inline-flex h-8 items-center rounded-lg border border-marca-200 px-3 text-xs font-semibold text-marca-800 transition-colors hover:bg-marca-50"
                        >
                          Permisos
                        </Link>
                        {u.estado !== "autorizado" && (
                          <button
                            type="button"
                            onClick={(evento) => {
                              evento.stopPropagation();
                              establecerEstado(u.id, "autorizado");
                            }}
                            className="inline-flex h-8 items-center rounded-lg bg-marca-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-marca-700"
                          >
                            {u.estado === "bloqueado" ? "Reactivar" : "Autorizar"}
                          </button>
                        )}
                        {u.estado !== "bloqueado" && (
                          <button
                            type="button"
                            onClick={(evento) => {
                              evento.stopPropagation();
                              establecerEstado(u.id, "bloqueado");
                            }}
                            className="inline-flex h-8 items-center rounded-lg border border-red-200 px-3 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50"
                          >
                            {u.estado === "pendiente" ? "Rechazar" : "Bloquear"}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-marca-200 bg-white px-5 py-10 text-center text-sm text-neutral-500">
          No hay usuarios que coincidan con el filtro o la búsqueda.
        </p>
      )}
    </section>
  );
}
