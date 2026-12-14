"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { FORMULARIOS } from "@/lib/formularios";
import { USUARIOS_DEMO } from "@/lib/usuarios-demo";
import { IconoFormularios } from "./iconos";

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

function estiloInstrumento(instrumento) {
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
}

const GRUPOS_FORMULARIOS = (() => {
  const mapa = new Map();
  for (const f of FORMULARIOS) {
    if (!mapa.has(f.instrumento)) mapa.set(f.instrumento, []);
    mapa.get(f.instrumento).push(f);
  }
  return Array.from(mapa, ([instrumento, items]) => ({ instrumento, items }));
})();

/* Permisos de ejemplo para pintar casillas marcadas. Se reemplazan
   cuando exista el backend. */
const mockPermisosIniciales = {
  u4: ["/formulario1", "/formulario2", "/formulario10", "/formulario16"],
  u5: ["/formulario9", "/formulario15"],
  u6: ["/formulario7", "/formulario9", "/formulario8"],
  u7: FORMULARIOS.map((f) => f.href),
};

const placeholderUsuario = {
  id: "",
  nombre: "Usuario no encontrado",
  correo: "Sin correo en el listado de ejemplo",
  rut: "—",
  rol: "—",
  estado: "pendiente",
};

function usuarioDemo(idUsuario) {
  return USUARIOS_DEMO.find((u) => u.id === idUsuario) ?? {
    ...placeholderUsuario,
    id: idUsuario,
  };
}

/* Asignación visual de formularios a un usuario: cada casilla
   representa acceso a un instrumento. Sin persistencia ni API. */
export default function PanelPermisosUsuario({ idUsuario }) {
  // ============================================================
  // ESTADOS
  // ============================================================
  const usuario = usuarioDemo(idUsuario);
  const [marcados, setMarcados] = useState(
    () => new Set(mockPermisosIniciales[idUsuario] ?? []),
  );

  const cantidad = marcados.size;

  const resumenGrupos = useMemo(() => {
    return GRUPOS_FORMULARIOS.map((grupo) => {
      const total = grupo.items.length;
      const activos = grupo.items.filter((f) => marcados.has(f.href)).length;
      return { ...grupo, total, activos };
    });
  }, [marcados]);

  // ============================================================
  // FUNCIONES
  // ============================================================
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

  const guardarPermisos = () => {
    /* Solo visual: aquí se conectará el guardado real. */
  };

  return (
    <div>
      {/* ============================================================
          ENCABEZADO
      ============================================================ */}
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-marca-600">
            Autorización
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-marca-800 sm:text-3xl">
            Permisos de formularios
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-7 text-neutral-600">
            Marca los instrumentos a los que este usuario podrá acceder.
            Las casillas son de presentación: el guardado se conectará después.
          </p>
        </div>
        <Link
          href="/dashboard/autorizacion"
          className="inline-flex h-10 items-center rounded-xl border border-marca-200 bg-white px-4 text-[13px] font-semibold text-marca-700 transition-colors hover:bg-marca-50"
        >
          ← Volver a autorización
        </Link>
      </header>

      {/* ============================================================
          FICHA DEL USUARIO
      ============================================================ */}
      <section className="mb-5 rounded-2xl border border-marca-100 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.06)]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-marca-50 text-sm font-bold text-marca-700">
              {usuario.nombre.charAt(0)}
            </span>
            <div className="min-w-0">
              <p className="font-semibold text-marca-900">{usuario.nombre}</p>
              <p className="mt-0.5 text-xs text-neutral-500">{usuario.correo}</p>
              <p className="mt-1 text-xs text-neutral-500">
                {usuario.rut} · {usuario.rol}
              </p>
            </div>
          </div>
          <span
            className={cn(
              "inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset",
              ETIQUETAS_ESTADO[usuario.estado] ?? ETIQUETAS_ESTADO.pendiente,
            )}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
            {TEXTO_ESTADO[usuario.estado] ?? "Pendiente"}
          </span>
        </div>
      </section>

      {/* ============================================================
          ACCIONES DE SELECCIÓN
      ============================================================ */}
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

      {/* ============================================================
          LISTADO POR INSTRUMENTO
      ============================================================ */}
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

      {/* ============================================================
          BARRA DE GUARDADO (SIN INTEGRACIÓN)
      ============================================================ */}
      <div className="sticky bottom-4 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-marca-100 bg-white/95 px-4 py-3 shadow-[0_8px_24px_-12px_rgba(16,24,40,0.25)] backdrop-blur sm:px-5">
        <p className="text-[13px] text-neutral-600">
          {cantidad === 0
            ? "Ningún formulario marcado"
            : `${cantidad} formulario${cantidad === 1 ? "" : "s"} con acceso`}
        </p>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard/autorizacion"
            className="inline-flex h-10 items-center rounded-xl border border-marca-200 px-4 text-[13px] font-semibold text-marca-700 transition-colors hover:bg-marca-50"
          >
            Cancelar
          </Link>
          <button
            type="button"
            onClick={guardarPermisos}
            className="inline-flex h-10 items-center rounded-xl bg-marca-600 px-4 text-[13px] font-semibold text-white shadow-sm shadow-marca-600/25 transition-colors hover:bg-marca-700"
          >
            Guardar permisos
          </button>
        </div>
      </div>
    </div>
  );
}
