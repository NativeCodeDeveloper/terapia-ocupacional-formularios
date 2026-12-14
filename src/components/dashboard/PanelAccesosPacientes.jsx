"use client";

import { useCallback, useMemo, useSyncExternalStore, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { cn } from "@/lib/utils";
import { FORMULARIOS } from "@/lib/formularios";
import { puedeAccederFormulario } from "@/lib/roles";

/* Creación de accesos de pacientes: el profesional elige formulario
   y (opcional) nombre del paciente; el servidor devuelve un link
   firmado con caducidad de 30 días. La lista de accesos generados se
   guarda solo en este navegador (localStorage) hasta que exista el
   backend que los persista.

   El catálogo se filtra por los permisos del usuario: solo puede
   generar accesos de los formularios que el administrador le asignó
   (el servidor valida lo mismo antes de firmar). */

const CLAVE_ALMACEN_ACCESOS = "panel-to-accesos-pacientes";

function agruparPorInstrumento(formularios) {
  const mapa = new Map();
  for (const f of formularios) {
    if (!mapa.has(f.instrumento)) mapa.set(f.instrumento, []);
    mapa.get(f.instrumento).push(f);
  }
  return Array.from(mapa, ([instrumento, items]) => ({ instrumento, items }));
}

/* Almacén externo respaldado en localStorage (mismo patrón que
   PanelAutorizacion): sincroniza entre pestañas y evita desajustes
   de hidratación con un snapshot vacío en el servidor. */
let instantanea = null;
let oyentes = [];

function leerAlmacen() {
  try {
    const guardado = window.localStorage.getItem(CLAVE_ALMACEN_ACCESOS);
    return guardado ? JSON.parse(guardado) : [];
  } catch {
    return [];
  }
}

function obtenerInstantanea() {
  if (!instantanea) instantanea = leerAlmacen();
  return instantanea;
}

function obtenerInstantaneaServidor() {
  return [];
}

function suscribir(oyente) {
  oyentes.push(oyente);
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

function guardarAccesos(siguiente) {
  instantanea = siguiente;
  try {
    window.localStorage.setItem(CLAVE_ALMACEN_ACCESOS, JSON.stringify(siguiente));
  } catch {
    /* Sin almacenamiento: los accesos viven solo en la sesión. */
  }
  oyentes.forEach((o) => o());
}

function fechaCorta(iso) {
  try {
    return new Date(iso).toLocaleDateString("es-CL", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

export default function PanelAccesosPacientes() {
  const accesos = useSyncExternalStore(suscribir, obtenerInstantanea, obtenerInstantaneaServidor);
  const { isLoaded, user } = useUser();
  const [formulario, setFormulario] = useState("");
  const [paciente, setPaciente] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [accesoNuevo, setAccesoNuevo] = useState(null);
  const [copiadoDe, setCopiadoDe] = useState(null);

  const visibles = useMemo(
    () => FORMULARIOS.filter((f) => puedeAccederFormulario(user?.publicMetadata, f.href)),
    [user],
  );
  const grupos = useMemo(() => agruparPorInstrumento(visibles), [visibles]);

  /* Si la elección quedó fuera del catálogo permitido (o Clerk aún
     carga la sesión), se usa el primero disponible. */
  const formularioElegido = visibles.some((f) => f.href === formulario)
    ? formulario
    : (visibles[0]?.href ?? "");

  const catalogo = useMemo(
    () => visibles.find((f) => f.href === formularioElegido) ?? null,
    [visibles, formularioElegido],
  );

  const alCrear = async (evento) => {
    evento.preventDefault();
    setEnviando(true);
    setError("");
    setCopiadoDe(null);
    try {
      const respuesta = await fetch("/api/accesos-pacientes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ formulario: formularioElegido, paciente }),
      });
      const datos = await respuesta.json().catch(() => ({}));
      if (!respuesta.ok) {
        setError(datos.error ?? "No se pudo crear el acceso. Intenta de nuevo.");
        return;
      }
      const registro = {
        url: datos.url,
        expira: datos.expira,
        formulario,
        instrumento: catalogo?.instrumento ?? formulario,
        titulo: catalogo?.titulo ?? "",
        paciente: paciente.trim() || null,
        creado: new Date().toISOString(),
      };
      guardarAccesos([registro, ...accesos].slice(0, 100));
      setAccesoNuevo(registro);
      setPaciente("");
    } catch {
      setError("No se pudo conectar con el servidor. Intenta de nuevo.");
    } finally {
      setEnviando(false);
    }
  };

  const alCopiar = useCallback(async (url, clave) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiadoDe(clave);
      window.setTimeout(() => setCopiadoDe(null), 2000);
    } catch {
      /* Portapapeles no disponible en este contexto. */
    }
  }, []);

  return (
    <div className="space-y-8">
      {/* Aviso mientras no exista persistencia de accesos */}
      <p className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] leading-5 text-amber-800">
        <span aria-hidden="true">⚠️</span>
        Los links quedan guardados solo en este navegador y caducan a los
        30 días sin poder renovarse individualmente. El paciente no necesita
        cuenta: al responder y pulsar «Enviar», sus respuestas llegarán a tu
        correo (envío disponible próximamente).
      </p>

      {/* Crear acceso */}
      <section className="rounded-2xl border border-marca-100 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.06)] sm:p-6">
        <h2 className="text-[15px] font-bold tracking-tight text-marca-900">
          Crear acceso para paciente
        </h2>
        <p className="mt-1 text-[13px] leading-5 text-neutral-600">
          Genera un enlace único del formulario para que el paciente lo
          responda sin crear cuenta.
        </p>

        {error && (
          <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] leading-5 text-red-700">
            {error}
          </p>
        )}

        {isLoaded && visibles.length === 0 ? (
          <p className="mt-5 rounded-xl border border-dashed border-marca-200 bg-marca-50/30 px-4 py-6 text-center text-[13px] leading-5 text-neutral-600">
            No tienes formularios asignados todavía, así que no puedes
            generar accesos para pacientes. Solicita acceso al
            administrador de la plataforma.
          </p>
        ) : (
          <form onSubmit={alCrear} className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-semibold text-marca-800">Formulario</span>
              <select
                value={formularioElegido}
                onChange={(evento) => setFormulario(evento.target.value)}
                disabled={!isLoaded || visibles.length === 0}
                className="h-10 w-full rounded-xl border border-marca-100 bg-white px-3 text-[13px] text-neutral-800 focus:border-marca-400 focus:outline-none focus:ring-2 focus:ring-marca-400/25 disabled:cursor-not-allowed disabled:bg-neutral-50"
              >
                {!isLoaded && <option value="">Cargando…</option>}
                {grupos.map((grupo) => (
                  <optgroup key={grupo.instrumento} label={grupo.instrumento}>
                    {grupo.items.map((f) => (
                      <option key={f.href} value={f.href}>
                        {f.instrumento} · {f.titulo}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-[13px] font-semibold text-marca-800">
                Nombre del paciente <span className="font-normal text-neutral-400">(opcional)</span>
              </span>
              <input
                type="text"
                value={paciente}
                onChange={(evento) => setPaciente(evento.target.value)}
                placeholder="Para identificar el acceso"
                maxLength={120}
                className="h-10 w-full rounded-xl border border-marca-100 bg-white px-3 text-[13px] text-neutral-800 placeholder:text-neutral-400 focus:border-marca-400 focus:outline-none focus:ring-2 focus:ring-marca-400/25"
              />
            </label>

            <div className="flex items-end sm:col-span-2">
              <button
                type="submit"
                disabled={enviando || !formularioElegido}
                className="inline-flex h-10 items-center justify-center rounded-xl bg-marca-600 px-6 text-[13px] font-semibold text-white shadow-sm shadow-marca-600/25 transition-colors hover:bg-marca-700 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {enviando ? "Creando…" : "Crear acceso"}
              </button>
            </div>
          </form>
        )}

        {/* Link resultante */}
        {accesoNuevo && (
          <div className="mt-6 rounded-2xl bg-neutral-900 p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-neutral-400">
                Link para {accesoNuevo.paciente ?? "el paciente"} · vence el{" "}
                {fechaCorta(accesoNuevo.expira)}
              </p>
              <button
                type="button"
                onClick={() => alCopiar(accesoNuevo.url, "nuevo")}
                className={cn(
                  "inline-flex h-8 items-center rounded-lg px-3 text-xs font-semibold transition-colors",
                  copiadoDe === "nuevo"
                    ? "bg-emerald-500/15 text-emerald-300"
                    : "bg-white/10 text-neutral-200 hover:bg-white/20",
                )}
              >
                {copiadoDe === "nuevo" ? "Copiado ✓" : "Copiar link"}
              </button>
            </div>
            <p className="break-all font-mono text-[12px] leading-5 text-emerald-200">
              {accesoNuevo.url}
            </p>
            <p className="mt-2 text-[11px] leading-4 text-neutral-400">
              Envíalo por WhatsApp o correo al paciente; él no necesita cuenta.
            </p>
          </div>
        )}
      </section>

      {/* Accesos generados en este navegador */}
      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-[15px] font-bold tracking-tight text-marca-900">
            Accesos generados
          </h2>
          <p className="text-[13px] text-neutral-500">
            {accesos.length === 0 ? "" : `${accesos.length} en este navegador`}
          </p>
        </div>

        {accesos.length > 0 ? (
          <div className="overflow-hidden rounded-2xl border border-marca-100 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.06)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-marca-50/70 text-[11px] uppercase tracking-wider text-marca-800/60">
                  <tr>
                    <th scope="col" className="px-5 py-3.5 font-bold">Formulario</th>
                    <th scope="col" className="px-5 py-3.5 font-bold">Paciente</th>
                    <th scope="col" className="px-5 py-3.5 font-bold">Creado</th>
                    <th scope="col" className="px-5 py-3.5 font-bold">Vence</th>
                    <th scope="col" className="px-5 py-3.5 text-right font-bold">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-marca-50">
                  {accesos.map((acceso) => (
                    <tr key={acceso.url} className="transition-colors hover:bg-marca-50/50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-marca-900">{acceso.instrumento}</p>
                        <p className="mt-0.5 text-xs text-neutral-500">{acceso.titulo}</p>
                      </td>
                      <td className="px-5 py-4 text-neutral-600">{acceso.paciente ?? "—"}</td>
                      <td className="px-5 py-4 text-neutral-600">{fechaCorta(acceso.creado)}</td>
                      <td className="px-5 py-4 text-neutral-600">{fechaCorta(acceso.expira)}</td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => alCopiar(acceso.url, acceso.url)}
                            className={cn(
                              "inline-flex h-8 items-center rounded-lg border px-3 text-xs font-semibold transition-colors",
                              copiadoDe === acceso.url
                                ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                                : "border-marca-200 text-marca-800 hover:bg-marca-50",
                            )}
                          >
                            {copiadoDe === acceso.url ? "Copiado ✓" : "Copiar link"}
                          </button>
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
            Todavía no has generado accesos en este navegador.
          </p>
        )}
      </section>
    </div>
  );
}
