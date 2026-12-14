"use client";

import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { FORMULARIOS } from "@/lib/formularios";
import { IconoFormularios } from "./iconos";

/* Casillas de formularios agrupadas por instrumento. Lo usan la
   creación de usuarios (qué podrá acceder la cuenta nueva) y el
   editor de permisos. `alCambiar` recibe un actualizador de Set
   (compatible con setState de useState): prev => nuevoSet. */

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

export default function SelectorPermisosFormularios({ marcados, alCambiar, prefijoId }) {
  const cantidad = marcados.size;

  const resumenGrupos = useMemo(() => {
    return GRUPOS_FORMULARIOS.map((grupo) => {
      const total = grupo.items.length;
      const activos = grupo.items.filter((f) => marcados.has(f.href)).length;
      return { ...grupo, total, activos };
    });
  }, [marcados]);

  const alternarFormulario = (href) => {
    alCambiar((prev) => {
      const siguiente = new Set(prev);
      if (siguiente.has(href)) siguiente.delete(href);
      else siguiente.add(href);
      return siguiente;
    });
  };

  const alternarGrupo = (items) => {
    const hrefs = items.map((f) => f.href);
    const todos = hrefs.every((href) => marcados.has(href));
    alCambiar((prev) => {
      const siguiente = new Set(prev);
      hrefs.forEach((href) => {
        if (todos) siguiente.delete(href);
        else siguiente.add(href);
      });
      return siguiente;
    });
  };

  const marcarTodos = () => {
    alCambiar(new Set(FORMULARIOS.map((f) => f.href)));
  };

  const quitarTodos = () => {
    alCambiar(new Set());
  };

  return (
    <div>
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
                  const idCasilla = `${prefijoId}-${f.href.replace("/", "")}`;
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
    </div>
  );
}
