"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import {
  ArrowRight,
  ClipboardList,
  FileText,
  Mail,
  Send,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { FORMULARIOS, rutaPanelFormulario } from "@/lib/formularios";
import { puedeAccederFormulario } from "@/lib/roles";

function correoValido(valor) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor.trim());
}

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

/* Tabla de formularios del panel con acciones y modal «Enviar a paciente». */
export default function PanelFormularios() {
  const { user, isLoaded } = useUser();
  const correoCuenta =
    user?.primaryEmailAddress?.emailAddress?.trim() || "el correo de tu cuenta";

  /* Catálogo filtrado: el admin ve todo; el resto, solo los
     formularios asignados por el administrador. */
  const visibles = FORMULARIOS.filter((f) =>
    puedeAccederFormulario(user?.publicMetadata, f.href),
  );

  const [formularioEnviar, setFormularioEnviar] = useState(null);
  const [correoPaciente, setCorreoPaciente] = useState("");
  const [errorCorreo, setErrorCorreo] = useState("");
  const [enviado, setEnviado] = useState(false);

  const cerrarModal = useCallback(() => {
    setFormularioEnviar(null);
    setCorreoPaciente("");
    setErrorCorreo("");
    setEnviado(false);
    /* Los setters de useState son estables; se listan para que el
       React Compiler preserve la memoización manual. */
  }, [setFormularioEnviar, setCorreoPaciente, setErrorCorreo, setEnviado]);

  const abrirEnviarPaciente = (formulario) => {
    setFormularioEnviar(formulario);
    setCorreoPaciente("");
    setErrorCorreo("");
    setEnviado(false);
  };

  useEffect(() => {
    if (!formularioEnviar) return undefined;

    const alPulsarEscape = (e) => {
      if (e.key === "Escape") cerrarModal();
    };
    document.addEventListener("keydown", alPulsarEscape);
    return () => document.removeEventListener("keydown", alPulsarEscape);
  }, [formularioEnviar, cerrarModal]);

  const manejarEnvio = (e) => {
    e.preventDefault();
    if (!correoValido(correoPaciente)) {
      setErrorCorreo("Ingresa un correo electrónico válido.");
      return;
    }
    setErrorCorreo("");
    setEnviado(true);
  };

  return (
    <>
      <section
        className="mt-8 w-full overflow-hidden rounded-2xl border border-marca-100/90 bg-white shadow-[0_1px_3px_rgba(16,24,40,0.06),0_12px_32px_-16px_rgba(6,148,148,0.22)]"
        aria-label="Listado de formularios"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-marca-100 bg-gradient-to-r from-marca-50/90 via-white to-white px-5 py-4 sm:px-7">
          <div>
            <h2 className="text-[15px] font-bold tracking-tight text-marca-900">
              Catálogo de evaluaciones
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500">
              {visibles.length} instrumentos publicados · puntuación e informe
              automáticos
            </p>
          </div>
          <span className="inline-flex items-center rounded-full bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-marca-700 ring-1 ring-marca-200/80">
            Panel clínico
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1024px] table-fixed border-collapse text-left text-sm">
            <colgroup>
              <col className="w-[13.5rem]" />
              <col className="w-auto" />
              <col className="w-[11rem]" />
              <col className="w-[19rem]" />
            </colgroup>
            <thead>
              <tr className="border-b border-marca-100 bg-white text-[10px] font-bold uppercase tracking-[0.16em] text-marca-800/55">
                <th scope="col" className="px-5 py-3.5 font-bold sm:px-7">
                  Instrumento
                </th>
                <th scope="col" className="px-5 py-3.5 font-bold sm:px-7">
                  Evaluación
                </th>
                <th scope="col" className="px-5 py-3.5 font-bold sm:px-7">
                  Especificaciones
                </th>
                <th scope="col" className="px-5 py-3.5 text-right font-bold sm:px-7">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {visibles.map((f, indice) => (
                <tr
                  key={f.href}
                  className="group relative transition-colors hover:bg-marca-50/35"
                >
                  <td className="relative align-top px-5 py-5 sm:px-7">
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-5 h-12 w-1 rounded-r-full bg-marca-500 opacity-0 transition-opacity group-hover:opacity-100"
                    />
                    <div className="flex flex-col gap-2">
                      <span
                        className={cn(
                          "block w-full rounded-lg px-2.5 py-2 text-center text-[9px] font-bold uppercase leading-snug tracking-wide ring-1 ring-inset [overflow-wrap:anywhere]",
                          estiloInstrumento(f.instrumento),
                        )}
                      >
                        {f.instrumento}
                      </span>
                      <span className="text-center text-[11px] font-medium tabular-nums text-neutral-400">
                        #{String(indice + 1).padStart(2, "0")}
                      </span>
                    </div>
                  </td>
                  <td className="align-top px-5 py-5 sm:px-7">
                    <div className="flex min-w-0 gap-3.5">
                      <span
                        aria-hidden="true"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-marca-50 to-white text-marca-600 shadow-sm ring-1 ring-marca-100/80 transition-transform group-hover:scale-[1.02]"
                      >
                        <ClipboardList className="h-4 w-4" strokeWidth={2} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[15px] font-bold leading-snug tracking-tight text-marca-900">
                          {f.titulo}
                        </p>
                        <p className="mt-1 text-xs leading-5 text-neutral-500">
                          {f.descripcion}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="align-top px-5 py-5 sm:px-7">
                    <div className="flex flex-col gap-2">
                      <span className="inline-flex w-fit items-center gap-2 rounded-lg bg-neutral-50 px-2.5 py-1.5 text-xs ring-1 ring-neutral-100">
                        <span className="font-bold tabular-nums text-marca-800">
                          {f.preguntas}
                        </span>
                        <span className="text-neutral-500">preguntas</span>
                      </span>
                      <span className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-marca-50/80 px-2.5 py-1.5 text-[11px] font-semibold text-marca-800 ring-1 ring-marca-100">
                        <FileText
                          className="h-3.5 w-3.5 text-marca-600"
                          aria-hidden="true"
                        />
                        {f.informes}
                      </span>
                    </div>
                  </td>
                  <td className="align-top px-5 py-5 sm:px-7">
                    <div className="flex flex-nowrap items-center justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => abrirEnviarPaciente(f)}
                        className="inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-marca-200 bg-white px-3 text-xs font-semibold text-marca-700 transition-all hover:border-marca-300 hover:bg-marca-50 active:scale-[0.98]"
                      >
                        <Mail
                          className="h-3.5 w-3.5 shrink-0 text-marca-500"
                          aria-hidden="true"
                        />
                        Enviar a paciente
                      </button>
                      <span
                        aria-hidden="true"
                        className="h-7 w-px shrink-0 bg-marca-100"
                      />
                      <Link
                        href={rutaPanelFormulario(f.href)}
                        className="group/link inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-marca-600 pl-3.5 pr-2 text-xs font-semibold text-white shadow-sm shadow-marca-600/20 transition-all hover:bg-marca-700 hover:shadow-md hover:shadow-marca-600/30 active:scale-[0.98]"
                      >
                        Abrir
                        <span
                          aria-hidden="true"
                          className="flex h-6 w-6 items-center justify-center rounded-lg bg-white/15 transition-all group-hover/link:translate-x-0.5 group-hover/link:bg-white/25"
                        >
                          <ArrowRight
                            className="h-3.5 w-3.5"
                            strokeWidth={2.5}
                          />
                        </span>
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {formularioEnviar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Cerrar"
            className="absolute inset-0 bg-marca-950/45"
            onClick={cerrarModal}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-enviar-paciente"
            className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-marca-100 bg-white shadow-[0_24px_64px_-12px_rgba(16,24,40,0.28)]"
          >
            <div className="flex items-start justify-between gap-3 border-b border-marca-50 px-5 py-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-marca-600">
                  Invitación al paciente
                </p>
                <h2
                  id="titulo-enviar-paciente"
                  className="mt-1 text-lg font-bold tracking-tight text-marca-900"
                >
                  Enviar formulario
                </h2>
              </div>
              <button
                type="button"
                onClick={cerrarModal}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-marca-700 transition-colors hover:bg-marca-50"
                aria-label="Cerrar ventana"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4 px-5 py-5">
              {enviado ? (
                <p className="rounded-xl border border-marca-200 bg-marca-50 px-4 py-3 text-sm leading-6 text-marca-800">
                  Solicitud registrada. El enlace de{" "}
                  <span className="font-semibold">{formularioEnviar.titulo}</span>{" "}
                  se enviará a{" "}
                  <span className="font-semibold">{correoPaciente.trim()}</span>
                  . Los resultados solo llegarán a{" "}
                  <span className="font-semibold">
                    {isLoaded ? correoCuenta : "tu correo de cuenta"}
                  </span>
                  .
                </p>
              ) : (
                <>
                  <p className="text-sm leading-6 text-neutral-600">
                    El formulario{" "}
                    <span className="font-semibold text-marca-900">
                      {formularioEnviar.titulo}
                    </span>{" "}
                    se enviará al paciente. Solo podrá enviar los resultados al
                    dueño de esta cuenta
                    {isLoaded && correoCuenta !== "el correo de tu cuenta" ? (
                      <>
                        {" "}
                        (
                        <span className="font-semibold text-marca-800">
                          {correoCuenta}
                        </span>
                        )
                      </>
                    ) : (
                      " (tu correo de cuenta)"
                    )}
                    .
                  </p>

                  <form onSubmit={manejarEnvio} className="space-y-3">
                    <label className="block">
                      <span className="text-xs font-semibold text-marca-800">
                        Correo del paciente
                      </span>
                      <input
                        type="email"
                        name="correoPaciente"
                        autoComplete="email"
                        value={correoPaciente}
                        onChange={(e) => {
                          setCorreoPaciente(e.target.value);
                          if (errorCorreo) setErrorCorreo("");
                        }}
                        placeholder="paciente@ejemplo.com"
                        className="mt-1.5 h-10 w-full rounded-xl border border-marca-100 bg-white px-3 text-[13px] text-neutral-800 placeholder:text-neutral-400 focus:border-marca-400 focus:outline-none focus:ring-2 focus:ring-marca-400/25"
                      />
                    </label>
                    {errorCorreo ? (
                      <p className="text-xs font-medium text-red-600" role="alert">
                        {errorCorreo}
                      </p>
                    ) : null}

                    <div className="flex flex-wrap justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={cerrarModal}
                        className="inline-flex h-10 items-center rounded-xl border border-marca-200 px-4 text-[13px] font-semibold text-marca-700 transition-colors hover:bg-marca-50"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="inline-flex h-10 items-center gap-2 rounded-xl bg-marca-600 px-4 text-[13px] font-semibold text-white shadow-sm shadow-marca-600/25 transition-colors hover:bg-marca-700"
                      >
                        <Send className="h-4 w-4" aria-hidden="true" />
                        Enviar invitación
                      </button>
                    </div>
                  </form>
                </>
              )}

              {enviado ? (
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={cerrarModal}
                    className="inline-flex h-10 items-center rounded-xl bg-marca-600 px-4 text-[13px] font-semibold text-white transition-colors hover:bg-marca-700"
                  >
                    Cerrar
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </>
  );
}