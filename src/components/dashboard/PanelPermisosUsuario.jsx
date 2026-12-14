"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { FORMULARIOS } from "@/lib/formularios";
import { IconoFormularios } from "./iconos";

/* Editor de permisos de un usuario: casillas por instrumento que
   se guardan en el publicMetadata de Clerk vía
   PUT /api/usuarios/[clerkUserId]/permisos. El admin tiene acceso
   implícito a todo el catálogo, así que su lista no se edita; el
   propio administrador tampoco puede editarse a sí mismo. */

const estiloInstrumento = (instrumento) => {
  if (instrumento.includes("EVALUACIÓN INICIAL")) {
    return "bg-sky-50 text-sky-900 ring-sky-200/90";
  }
  if (instrumento.includes("PERFIL SENSORIAL")) {
    return "bg-amber-50 text-amber-950 ring-amber-200/90";
  }
  if (instrumento.includes("ESCOLAR")) {
    return "bg-violet-50 text-violet-900 ring-violet-200/90";
  }
  if (instrumento.includes("AUTOINFORME")) {
    return "bg-neutral-100 text-neutral-800 ring-neutral-200/90";
  }
  return "bg-marca-50 text-marca-900 ring-marca-200/90";
};

const GRUPOS_FORMULARIOS = (() => {
  const mapa = new Map();
  for (const f of FORMULARIOS) {
    if (!mapa.has(f.instrumento)) mapa.set(f.instrumento, []);
    mapa.get(f.instrumento).push(f);
  }
  return Array.from(mapa, ([instrumento, items]) => ({ instrumento, items }));
})();

export default function PanelPermisosUsuario({ idUsuario }) {
  const { user } = useUser();

  const [usuario, setUsuario] = useState(null);
  const [marcados, setMarcados] = useState(() => new Set());
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [exito, setExito] = useState(false);
  const [errorGuardar, setErrorGuardar] = useState("");

  const esAdminObjetivo = usuario?.rol === "admin";
  const esYo = Boolean(user?.id) && user.id === idUsuario;
  const bloqueado = esAdminObjetivo || esYo;

  /* La carga vive solo en los callbacks de la promesa: nada de
     setState síncrono al montar (regla react-hooks/set-state-in-effect).
     El estado inicial de cargando ya es true. */
  const cargarUsuario = useCallback(() => {
    return fetch(`/api/usuarios/${idUsuario}`)
      .then(async (respuesta) => {
        const datos = await respuesta.json().catch(() => ({}));
        if (!respuesta.ok) {
          throw new Error(datos.error ?? "No se pudo cargar el usuario.");
        }
        return datos;
      })
      .then((datos) => {
        const cargado = datos.usuario;
        setUsuario(cargado);
        setMarcados(new Set(cargado.formularios ?? []));
        setErrorCarga("");
      })
      .catch((e) => {
        setErrorCarga(e.message || "No se pudo cargar el usuario.");
      })
      .finally(() => {
        setCargando(false);
      });
  }, [idUsuario]);

  /* Reintento desde un evento de usuario: aquí sí puede haber
     setState síncrono. */
  const reintentar = () => {
    setCargando(true);
    setErrorCarga("");
    cargarUsuario();
  };

  useEffect(() => {
    cargarUsuario();
  }, [cargarUsuario]);

  const cantidad = marcados.size;

  const resumenGrupos = useMemo(() => {
    return GRUPOS_FORMULARIOS.map((grupo) => {
      const total = grupo.items.length;
      const activos = grupo.items.filter((f) => marcados.has(f.href)).length;
      return { ...grupo, total, activos };
    });
  }, [marcados]);

  const alternarFormulario = (href) => {
    setMarcados((prev) => {
      const siguiente = new Set(prev);
      if (siguiente.has(href)) siguiente.delete(href);
      else siguiente.add(href);
      return siguiente;
    });
  };

  const alternarGrupo = (items) => {
    const hrefs = items.map((f) => f.href);
    const todos = hrefs.every((href) => marcados.has(href));
    setMarcados((prev) => {
      const siguiente = new Set(prev);
      hrefs.forEach((href) => {
        if (todos) siguiente.delete(href);
        else siguiente.add(href);
      });
      return siguiente;
    });
  };

  const marcarTodos = () => {
    setMarcados(new Set(FORMULARIOS.map((f) => f.href)));
  };

  const quitarTodos = () => {
    setMarcados(new Set());
  };

  const guardarPermisos = async () => {
    setGuardando(true);
    setErrorGuardar("");
    setExito(false);
    try {
      const respuesta = await fetch(`/api/usuarios/${idUsuario}/permisos`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ formularios: Array.from(marcados) }),
      });
      const datos = await respuesta.json().catch(() => ({}));
      if (!respuesta.ok) {
        setErrorGuardar(datos.error ?? "No se pudo guardar los permisos.");
      } else {
        setExito(true);
        window.setTimeout(() => setExito(false), 2500);
      }
    } catch {
      setErrorGuardar("No se pudo conectar con el servidor. Intenta de nuevo.");
    } finally {
      setGuardando(false);
    }
  };

  const nombreUsuario =
    [usuario?.nombre, usuario?.apellido].filter(Boolean).join(" ") || "Usuario";

  return (
    <div>
      {/* ENCABEZADO */}
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-marca-600">
            Administración
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-marca-800 sm:text-3xl">
            Permisos de formularios
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-7 text-neutral-600">
            Marca los instrumentos a los que este usuario podrá acceder.
            El cambio se aplica de inmediato en su próxima visita.
          </p>
        </div>
        <Link
          href="/dashboard/permisos"
          className="inline-flex h-10 items-center rounded-xl border border-marca-200 bg-white px-4 text-[13px] font-semibold text-marca-700 transition-colors hover:bg-marca-50"
        >
          ← Volver a permisos
        </Link>
      </header>

      {cargando ? (
        <p className="rounded-2xl border border-marca-100 bg-white px-5 py-10 text-center text-sm text-neutral-500">
          Cargando usuario…
        </p>
      ) : errorCarga ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-6 text-center">
          <p role="alert" className="text-sm text-red-700">{errorCarga}</p>
          <button
            type="button"
            onClick={reintentar}
            className="mt-3 inline-flex h-9 items-center rounded-xl border border-red-200 bg-white px-3.5 text-[13px] font-semibold text-red-700 transition-colors hover:bg-red-50"
          >
            Reintentar
          </button>
        </div>
      ) : (
        <>
          {/* FICHA DEL USUARIO */}
          <section className="mb-5 rounded-2xl border border-marca-100 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.06)]">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex min-w-0 items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-marca-50 text-sm font-bold text-marca-700">
                  {(usuario?.nombre || "U").charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-marca-900">{nombreUsuario}</p>
                  <p className="mt-0.5 text-xs text-neutral-500">{usuario?.correo ?? "Sin correo"}</p>
                  <p className="mt-1 text-xs text-neutral-500">RUT {usuario?.rut ?? "—"}</p>
                </div>
              </div>
              {esAdminObjetivo && (
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800 ring-1 ring-inset ring-amber-200">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Administrador · acceso total
                </span>
              )}
            </div>
          </section>

          {bloqueado ? (
            <p className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-6 text-[13px] leading-6 text-amber-800">
              {esYo
                ? "Este eres tú: como administrador ya tienes acceso a todos los formularios, así que tu lista no se edita."
                : "Este usuario es administrador: tiene acceso a todos los formularios y su lista no se edita."}
            </p>
          ) : (
            <>
              {/* ACCIONES DE SELECCIÓN */}
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[13px] text-neutral-600">
                  <span className="font-semibold text-marca-800">{cantidad}</span>
                  {" "}de {FORMULARIOS.length} formularios seleccionados
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={marcarTodos}
                    className="inline-flex h-9 items-center rounded-xl border border-marca-100 bg-white px-3.5 text-[13px] font-semibold text-marca-800 transition-colors hover:border-marca-300"
                  >
                    Marcar todos
                  </button>
                  <button
                    type="button"
                    onClick={quitarTodos}
                    className="inline-flex h-9 items-center rounded-xl border border-marca-100 bg-white px-3.5 text-[13px] font-semibold text-marca-800 transition-colors hover:border-marca-300"
                  >
                    Quitar todos
                  </button>
                </div>
              </div>

              {/* LISTADO POR INSTRUMENTO */}
              <div className="space-y-4">
                {resumenGrupos.map((grupo) => {
                  const todosGrupo = grupo.activos === grupo.total && grupo.total > 0;
                  return (
                    <section
                      key={grupo.instrumento}
                      className="overflow-hidden rounded-2xl border border-marca-100 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.06)]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-marca-50 bg-marca-50/50 px-4 py-3 sm:px-5">
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className={cn(
                              "inline-flex rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ring-1 ring-inset",
                              estiloInstrumento(grupo.instrumento),
                            )}
                          >
                            {grupo.instrumento}
                          </span>
                          <span className="text-xs text-neutral-500">
                            {grupo.activos}/{grupo.total}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => alternarGrupo(grupo.items)}
                          className="inline-flex min-h-11 items-center rounded-xl px-3 text-[12px] font-semibold text-marca-700 transition-colors hover:bg-white"
                        >
                          {todosGrupo ? "Quitar grupo" : "Marcar grupo"}
                        </button>
                      </div>

                      <ul className="divide-y divide-marca-50">
                        {grupo.items.map((f) => {
                          const activo = marcados.has(f.href);
                          const idCasilla = `permiso-${idUsuario}-${f.href.replace("/", "")}`;
                          return (
                            <li key={f.href}>
                              <label
                                htmlFor={idCasilla}
                                className={cn(
                                  "flex cursor-pointer items-start gap-3 px-4 py-3.5 transition-colors sm:px-5",
                                  activo ? "bg-marca-50/40" : "hover:bg-marca-50/50",
                                )}
                              >
                                <span className="flex min-h-11 min-w-11 items-center justify-center">
                                  <input
                                    id={idCasilla}
                                    type="checkbox"
                                    checked={activo}
                                    onChange={() => alternarFormulario(f.href)}
                                    className="h-4 w-4 rounded border-marca-300 text-marca-600 focus:ring-2 focus:ring-marca-400/30"
                                  />
                                </span>
                                <span className="flex min-w-0 flex-1 items-start gap-3 pt-1">
                                  <span className="mt-0.5 hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-marca-50 text-marca-600 sm:flex">
                                    <IconoFormularios className="h-4 w-4" />
                                  </span>
                                  <span className="min-w-0">
                                    <span className="block text-[15px] font-semibold leading-snug text-marca-900">
                                      {f.titulo}
                                    </span>
                                    <span className="mt-0.5 block text-xs leading-5 text-neutral-500">
                                      {f.descripcion}
                                    </span>
                                  </span>
                                </span>
                              </label>
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  );
                })}
              </div>

              {/* BARRA DE GUARDADO */}
              <div className="sticky bottom-4 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-marca-100 bg-white/95 px-4 py-3 shadow-[0_8px_24px_-12px_rgba(16,24,40,0.25)] backdrop-blur sm:px-5">
                <p className="text-[13px] text-neutral-600">
                  {cantidad === 0
                    ? "Ningún formulario marcado: el usuario no podrá abrir evaluaciones"
                    : `${cantidad} formulario${cantidad === 1 ? "" : "s"} con acceso`}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {errorGuardar && (
                    <p role="alert" className="text-[13px] font-medium text-red-600">
                      {errorGuardar}
                    </p>
                  )}
                  {exito && (
                    <p className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      Permisos guardados
                    </p>
                  )}
                  <Link
                    href="/dashboard/permisos"
                    className="inline-flex h-10 items-center rounded-xl border border-marca-200 px-4 text-[13px] font-semibold text-marca-700 transition-colors hover:bg-marca-50"
                  >
                    Cancelar
                  </Link>
                  <button
                    type="button"
                    onClick={guardarPermisos}
                    disabled={guardando}
                    className="inline-flex h-10 items-center rounded-xl bg-marca-600 px-4 text-[13px] font-semibold text-white shadow-sm shadow-marca-600/25 transition-colors hover:bg-marca-700 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {guardando ? "Guardando…" : "Guardar permisos"}
                  </button>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
