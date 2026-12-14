"use client";

import { useState } from "react";
import {
  calcularPuntuacionInfante,
  CUADRANTES,
} from "@/lib/informe-infantil";

/* ============================================================
   CUESTIONARIO PERFIL SENSORIAL 2 · COMPONENTE
   Interfaz común de los cuestionarios del Perfil Sensorial 2
   (Infant 0-6 meses, Toddler 7-35 meses, Breve y Niño 3:0-14:11,
   Escolar 3:0-14:11 para el profesor y Adolescentes y Adultos).
   A diferencia del SPM-2, la escala es de frecuencia
   (Casi siempre = 5 … Casi nunca = 1, con No aplicable = 0
   solo en Infant) y el resultado se clasifica en la curva o
   tabla de corte, no en puntaje T. Cada página entrega sus
   opciones, secciones (ítems con cuadrante), datos, textos y
   la función de cálculo e informe PDF. El prop `factores`
   (opcional) añade la tabla de factores escolares por sección
   (cuestionario Escolar).
   ============================================================ */

const OPCIONES_INFANTE = [
  {
    valor: "casiSiempre",
    etiqueta: "CASI SIEMPRE",
    descripcion: "Responde de esta manera casi siempre (90% o más del tiempo).",
    puntaje: 5,
  },
  {
    valor: "frecuentemente",
    etiqueta: "FRECUENTEMENTE",
    descripcion: "Responde de esta manera frecuentemente (75% del tiempo).",
    puntaje: 4,
  },
  {
    valor: "laMitad",
    etiqueta: "LA MITAD DEL TIEMPO",
    descripcion: "Responde de esta manera la mitad del tiempo (50% del tiempo).",
    puntaje: 3,
  },
  {
    valor: "ocasionalmente",
    etiqueta: "OCASIONALMENTE",
    descripcion: "Responde de esta manera ocasionalmente (25% del tiempo).",
    puntaje: 2,
  },
  {
    valor: "casiNunca",
    etiqueta: "CASI NUNCA",
    descripcion: "Responde de esta manera casi nunca (10% o menos del tiempo).",
    puntaje: 1,
  },
  {
    valor: "noAplicable",
    etiqueta: "NO APLICABLE",
    descripcion:
      "No puede contestar porque no ha observado ese comportamiento o no es aplicable a su bebé. Puntúa 0.",
    puntaje: 0,
  },
];

const TARJETA = "rounded-2xl border border-neutral-200 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.06)]";
const TITULO_SECCION = "text-xs font-semibold uppercase tracking-[0.14em] text-neutral-500";
const CONTROL_BASE =
  "w-full rounded-xl border bg-white px-3.5 py-2.5 text-[15px] text-neutral-900 placeholder:text-neutral-400 outline-none transition-colors focus:ring-4";
const CONTROL_OK = "border-neutral-300 hover:border-neutral-400 focus:border-indigo-500 focus:ring-indigo-500/10";
const CONTROL_ERROR = "border-red-400 focus:border-red-500 focus:ring-red-500/10";
/* Campo precargado y no editable (solo modo paciente). */
const CONTROL_BLOQUEADO =
  "w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-[15px] text-neutral-500 cursor-not-allowed";

const TINTE_CLASIFICACION = {
  // Infant: "…los demás" · Toddler: "…otros" · Adolescentes/Adultos: "…la mayoría de las personas"
  "Mucho menos que los demás": "bg-emerald-50 text-emerald-900 border-emerald-200",
  "Mucho menos que otros": "bg-emerald-50 text-emerald-900 border-emerald-200",
  "Mucho menos que la mayoría de las personas": "bg-emerald-50 text-emerald-900 border-emerald-200",
  "Menos que los demás": "bg-lime-50 text-lime-900 border-lime-200",
  "Menos que otros": "bg-lime-50 text-lime-900 border-lime-200",
  "Menos que la mayoría de las personas": "bg-lime-50 text-lime-900 border-lime-200",
  "Como los demás": "bg-indigo-50 text-indigo-900 border-indigo-200",
  "Como la mayoría de los demás": "bg-indigo-50 text-indigo-900 border-indigo-200",
  "Como la mayoría": "bg-indigo-50 text-indigo-900 border-indigo-200",
  "Similar a la mayoría de las personas": "bg-indigo-50 text-indigo-900 border-indigo-200",
  "Más que los demás": "bg-amber-50 text-amber-900 border-amber-200",
  "Más que otros": "bg-amber-50 text-amber-900 border-amber-200",
  "Más que la mayoría de las personas": "bg-amber-50 text-amber-900 border-amber-200",
  "Mucho más que los demás": "bg-red-50 text-red-900 border-red-200",
  "Mucho más que otros": "bg-red-50 text-red-900 border-red-200",
  "Mucho más que la mayoría de las personas": "bg-red-50 text-red-900 border-red-200",
};

/* Tabla común «agrupación por sección»: cada fila es una
   sección y cada columna una agrupación de ítems (cuadrantes
   o factores escolares); el mayor de la fila queda destacado. */
function TablaPorSeccion({ columnas, filas, totales }) {
  return (
    <table className="mt-3 w-full border-collapse overflow-hidden rounded-2xl text-sm">
      <thead>
        <tr className="bg-neutral-100 text-left text-[11px] uppercase tracking-wide text-neutral-500">
          <th className="px-4 py-2.5 font-semibold">Sección</th>
          {columnas.map((c) => (
            <th key={c.codigo} className="px-3 py-2.5 text-center font-semibold">
              {c.codigo}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-neutral-100">
        {filas.map((fila) => {
          const maximo = Math.max(...columnas.map((c) => fila.valores[c.codigo]));
          return (
            <tr key={fila.titulo}>
              <td className="px-4 py-2.5 font-medium">{fila.titulo}</td>
              {columnas.map((c) => (
                <td
                  key={c.codigo}
                  className={`px-3 py-2.5 text-center tabular-nums ${
                    maximo > 0 && fila.valores[c.codigo] === maximo
                      ? "font-bold text-indigo-600"
                      : "text-neutral-500"
                  }`}
                >
                  {fila.valores[c.codigo]}
                </td>
              ))}
            </tr>
          );
        })}
        <tr className="bg-neutral-50">
          <td className="px-4 py-3 font-bold">Total</td>
          {(() => {
            const maximo = Math.max(...columnas.map((c) => totales[c.codigo]));
            return columnas.map((c) => (
              <td
                key={c.codigo}
                className={`px-3 py-3 text-center tabular-nums ${
                  maximo > 0 && totales[c.codigo] === maximo
                    ? "font-bold text-indigo-600"
                    : "font-medium text-neutral-500"
                }`}
              >
                {totales[c.codigo]}
              </td>
            ));
          })()}
        </tr>
      </tbody>
    </table>
  );
}

/* Numeración oficial de los ítems: se acumula con el largo real
   de cada sección (las seis secciones tienen largos distintos). */
function iniciosDeSeccion(secciones) {
  const inicios = [];
  let contador = 0;
  for (const seccion of secciones) {
    inicios.push(contador + 1);
    contador += seccion.preguntas.length;
  }
  return inicios;
}

export default function CuestionarioPerfilSensorial({
  marca,
  rango,
  instrumento,
  nombreArchivo,
  secciones,
  datos,
  intro,
  opciones = OPCIONES_INFANTE,
  autor = "INFANT SENSORY PROFILE 2 · Winnie Dunn, PhD, OTR, FAOTA",
  fraseOpciones = "Cuando se le presenta la oportunidad, mi bebé…",
  calcular = calcularPuntuacionInfante,
  cuadrantes = CUADRANTES,
  factores = null,
  campoEdad = "edadMeses",
  unidadEdad = "meses",
  notaEscala = null,
  edadMin = null,
  edadMax = null,
  descargarPDF,
  confirmacion,
  enviarRespuestas,
  /* Valores iniciales de «Datos de identificación» (solo modo
     paciente: el nombre del profesional que generó el enlace). */
  preCargados = {},
  /* Campos que el paciente no puede editar (viene el nombre del
     profesional precargado e indeditable). */
  camposBloqueados = [],
}) {
  const [valores, setValores] = useState(() => ({
    ...Object.fromEntries(datos.map((d) => [d.campo, ""])),
    ...preCargados,
  }));
  const [respuestas, setRespuestas] = useState({});
  const [errores, setErrores] = useState(new Set());
  const [verResumen, setVerResumen] = useState(false);
  /* Modo paciente: con `enviarRespuestas` el envío va a la API y el
     paciente solo ve la confirmación, nunca puntajes. */
  const [estadoEnvio, setEstadoEnvio] = useState("inactivo");

  const totalPreguntas = secciones.reduce((n, s) => n + s.preguntas.length, 0);
  const inicios = iniciosDeSeccion(secciones);
  const respondidas = Object.keys(respuestas).length;
  const progreso = Math.round((respondidas / totalPreguntas) * 100);
  const tieneNoAplicable = opciones.some((o) => o.valor === "noAplicable");

  function actualizarDato(campo, valor) {
    setValores((prev) => ({ ...prev, [campo]: valor }));
    setErrores((prev) => {
      if (!prev.has(`dato-${campo}`)) return prev;
      const next = new Set(prev);
      next.delete(`dato-${campo}`);
      return next;
    });
  }

  function responder(numero, valor) {
    setRespuestas((prev) => ({ ...prev, [numero]: valor }));
    setErrores((prev) => {
      if (!prev.has(`q${numero}`)) return prev;
      const next = new Set(prev);
      next.delete(`q${numero}`);
      return next;
    });
  }

  async function alEnviar(e) {
    e.preventDefault();

    const nuevosErrores = new Set();
    for (const d of datos) {
      if (d.requerido === false) continue;
      if (!valores[d.campo].toString().trim()) nuevosErrores.add(d.id);
    }
    const edad = Number(valores[campoEdad]);
    if (edadMin != null && (!Number.isInteger(edad) || edad < edadMin || edad > edadMax)) {
      nuevosErrores.add(`dato-${campoEdad}`);
    }
    secciones.forEach((seccion, si) => {
      seccion.preguntas.forEach((_texto, i) => {
        const numero = inicios[si] + i;
        if (!respuestas[numero]) nuevosErrores.add(`q${numero}`);
      });
    });

    setErrores(nuevosErrores);

    if (nuevosErrores.size > 0) {
      const primero = document.getElementById(nuevosErrores.values().next().value);
      primero?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    /* Modo paciente: se envían las respuestas en vez de puntuar. */
    if (enviarRespuestas) {
      setEstadoEnvio("enviando");
      try {
        await enviarRespuestas({
          datos: datos.map((d) => ({ etiqueta: d.etiqueta, valor: valores[d.campo] })),
          secciones,
          respuestas,
          opciones,
        });
        setEstadoEnvio("enviado");
      } catch {
        setEstadoEnvio("error");
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setVerResumen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function reiniciar() {
    setValores(Object.fromEntries(datos.map((d) => [d.campo, ""])));
    setRespuestas({});
    setErrores(new Set());
    setVerResumen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* Pantalla final del paciente: confirmación simple, sin puntajes
     ni descargas. */
  if (enviarRespuestas && estadoEnvio === "enviado") {
    return (
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12">
        <div className={`p-8 sm:p-12 ${TARJETA}`}>
          <div className="flex flex-col items-center gap-4 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-2xl text-emerald-600">
              ✓
            </span>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              ¡Gracias, tus respuestas fueron enviadas!
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-neutral-500">
              Tu terapeuta las recibirá directamente en su correo. Puedes
              cerrar esta página con tranquilidad.
            </p>
          </div>
        </div>
      </main>
    );
  }

  if (verResumen) {
    const resultado = calcular({ secciones, respuestas, opciones, valores });
    const informe = {
      nombreArchivo,
      instrumento,
      intro,
      datos: datos.map((d) => ({ etiqueta: d.etiqueta, valor: valores[d.campo] })),
      secciones,
      respuestas,
      opciones,
    };
    const tinteClasificacion = resultado.clasificacion
      ? TINTE_CLASIFICACION[resultado.clasificacion.nombre]
      : "";

    return (
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12">
        <div className={`p-6 sm:p-10 ${TARJETA}`}>
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xl text-emerald-600">
              ✓
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Respuestas registradas</h1>
              <p className="mt-1 text-sm leading-relaxed text-neutral-500">{confirmacion}</p>
            </div>
          </div>

          <h2 className={`mt-8 ${TITULO_SECCION}`}>Datos de identificación</h2>
          <dl className="mt-3 grid gap-x-6 gap-y-4 rounded-2xl bg-neutral-50 p-5 sm:grid-cols-2">
            {datos.map((d) => (
              <div key={d.id} className="min-w-0">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
                  {d.etiqueta}
                </dt>
                <dd className="mt-0.5 truncate text-sm font-medium">{valores[d.campo] || "—"}</dd>
              </div>
            ))}
          </dl>

          <h2 className={`mt-8 ${TITULO_SECCION}`}>Resumen de puntuación</h2>
          <table className="mt-3 w-full border-collapse overflow-hidden rounded-2xl text-sm">
            <thead>
              <tr className="bg-neutral-100 text-left text-[11px] uppercase tracking-wide text-neutral-500">
                <th className="px-4 py-2.5 font-semibold">Sección</th>
                <th className="px-3 py-2.5 text-center font-semibold">Bruto</th>
                <th className="px-3 py-2.5 text-center font-semibold">Máximo</th>
                {tieneNoAplicable && (
                  <th className="px-3 py-2.5 text-center font-semibold">No aplica</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {resultado.secciones.map((s) => (
                <tr key={s.titulo}>
                  <td className="px-4 py-2.5 font-medium">{s.titulo}</td>
                  <td className="px-3 py-2.5 text-center tabular-nums font-semibold">{s.raw}</td>
                  <td className="px-3 py-2.5 text-center tabular-nums text-neutral-500">{s.maximo}</td>
                  {tieneNoAplicable && (
                    <td className="px-3 py-2.5 text-center tabular-nums text-neutral-500">{s.noAplicables}</td>
                  )}
                </tr>
              ))}
              <tr className="bg-neutral-50">
                <td className="px-4 py-3 font-bold">Puntaje total</td>
                <td className="px-3 py-3 text-center text-lg font-bold tabular-nums text-indigo-600">
                  {resultado.total}
                </td>
                <td className="px-3 py-3 text-center tabular-nums font-semibold text-neutral-500">
                  {resultado.totalMaximo}
                </td>
                {tieneNoAplicable && (
                  <td className="px-3 py-3 text-center tabular-nums text-neutral-500">
                    {resultado.totalNoAplicables}
                  </td>
                )}
              </tr>
            </tbody>
          </table>

          {resultado.clasificacion && (
            <div className={`mt-6 rounded-2xl border px-5 py-4 text-sm ${tinteClasificacion}`}>
              <span className="font-semibold">Clasificación en la curva: </span>
              {resultado.clasificacion.nombre} ({resultado.clasificacion.min}–
              {resultado.clasificacion.max} puntos).
            </div>
          )}

          {resultado.filasClasificacion && (
            <>
              <h2 className={`mt-8 ${TITULO_SECCION}`}>Clasificación por cuadrante y sección</h2>
              <table className="mt-3 w-full border-collapse overflow-hidden rounded-2xl text-sm">
                <thead>
                  <tr className="bg-neutral-100 text-left text-[11px] uppercase tracking-wide text-neutral-500">
                    <th className="px-4 py-2.5 font-semibold">Fila</th>
                    <th className="px-3 py-2.5 text-center font-semibold">Bruto</th>
                    <th className="px-3 py-2.5 text-center font-semibold">Máximo</th>
                    <th className="px-3 py-2.5 text-center font-semibold">Clasificación</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {resultado.filasClasificacion.map((fila) => (
                    <tr key={fila.nombre}>
                      <td className="px-4 py-2.5 font-medium">{fila.nombre}</td>
                      <td className="px-3 py-2.5 text-center tabular-nums font-semibold">{fila.bruto}</td>
                      <td className="px-3 py-2.5 text-center tabular-nums text-neutral-500">{fila.maximo}</td>
                      <td className="px-3 py-2.5 text-center">
                        {fila.clasificacion && (
                          <span
                            className={`inline-block rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                              TINTE_CLASIFICACION[fila.clasificacion.nombre] ?? ""
                            }`}
                          >
                            {fila.clasificacion.nombre}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          <h2 className={`mt-8 ${TITULO_SECCION}`}>Cuadrantes por sección</h2>
          <TablaPorSeccion
            columnas={cuadrantes}
            filas={resultado.secciones.map((s) => ({ titulo: s.titulo, valores: s.cuadrantes }))}
            totales={resultado.totalesCuadrante}
          />
          <p className="mt-2 text-xs text-neutral-500">
            {cuadrantes.map((c) => `${c.codigo} = ${c.nombre}`).join(" · ")}. El mayor de la fila
            queda destacado.
          </p>

          {factores && resultado.totalesFactor && (
            <>
              <h2 className={`mt-8 ${TITULO_SECCION}`}>Factores escolares por sección</h2>
              <TablaPorSeccion
                columnas={factores}
                filas={resultado.secciones.map((s) => ({ titulo: s.titulo, valores: s.factores }))}
                totales={resultado.totalesFactor}
              />
              <p className="mt-2 text-xs text-neutral-500">
                {factores.map((f) => `${f.codigo} = ${f.etiqueta ?? f.nombre}`).join(" · ")}. El
                mayor de la fila queda destacado.
              </p>
            </>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => descargarPDF(informe)}
              className="inline-flex h-11 items-center justify-center rounded-xl bg-indigo-600 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
            >
              Descargar informe PDF
            </button>
            <button
              type="button"
              onClick={() => setVerResumen(false)}
              className="inline-flex h-11 items-center justify-center rounded-xl border border-neutral-300 px-5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50"
            >
              Volver al formulario
            </button>
            <button
              type="button"
              onClick={reiniciar}
              className="inline-flex h-11 items-center justify-center rounded-xl border border-neutral-300 px-5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50"
            >
              Completar otro formulario
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-20">
      {/* Barra de progreso fija */}
      <div className="sticky top-0 z-20 -mx-4 mb-8 border-b border-neutral-200/80 bg-white/90 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
          <p className="min-w-0 flex-1 truncate text-[13px] font-semibold tracking-tight">
            {marca}
            <span className="font-normal text-neutral-400"> · {rango}</span>
          </p>
          <p className="shrink-0 text-xs tabular-nums text-neutral-500">
            {respondidas} de {totalPreguntas} respondidas
          </p>
        </div>
        <div className="mx-auto mt-2 h-1 max-w-3xl overflow-hidden rounded-full bg-neutral-100">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-300"
            style={{ width: `${progreso}%` }}
          />
        </div>
      </div>

      <header className="mb-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-600">
          {autor}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          {marca}
          <span className="text-neutral-300" aria-hidden="true">
            {" "}
            →{" "}
          </span>
          {rango}
        </h1>
      </header>

      {/* Instrucciones */}
      <section className={`mb-10 p-6 ${TARJETA}`}>
        <h2 className={TITULO_SECCION}>Instrucciones</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-neutral-700">{intro}</p>
        <p className="mt-3 text-[15px] leading-relaxed text-neutral-700">
          <span className="font-semibold">{fraseOpciones}</span>
        </p>
        <div className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {opciones.map((o) => (
            <div key={o.valor} className="rounded-xl border border-neutral-200 bg-neutral-50/70 px-4 py-3">
              <p className="text-xs font-bold tracking-wide text-neutral-900">
                {o.etiqueta} <span className="text-indigo-600">{o.puntaje}</span>
              </p>
              <p className="mt-1 text-xs leading-5 text-neutral-500">{o.descripcion}</p>
            </div>
          ))}
        </div>
        {notaEscala && <p className="mt-4 text-[13px] leading-relaxed text-neutral-500">{notaEscala}</p>}
        <p className="mt-4 text-xs text-neutral-400">* Indica que la pregunta es obligatoria.</p>
      </section>

      <form onSubmit={alEnviar} noValidate>
        {/* Datos de identificación */}
        <section className={`mb-10 p-6 ${TARJETA}`}>
          <h2 className={TITULO_SECCION}>Datos de identificación</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            {datos.map((d) => {
              const conError = errores.has(d.id);
              const esEdad = d.campo === campoEdad;
              const opcional = d.requerido === false;
              const bloqueado = camposBloqueados.includes(d.campo);
              const control = bloqueado
                ? CONTROL_BLOQUEADO
                : `${CONTROL_BASE} ${conError ? CONTROL_ERROR : CONTROL_OK}`;
              return (
                <div key={d.id} id={d.id}>
                  <label htmlFor={d.id} className="mb-1.5 block text-[13px] font-medium text-neutral-700">
                    {d.etiqueta}{" "}
                    {bloqueado ? (
                      <span className="text-neutral-400">(no editable)</span>
                    ) : opcional ? (
                      <span className="text-neutral-400">(opcional)</span>
                    ) : (
                      <span className="text-red-500">*</span>
                    )}
                  </label>
                  <input
                    id={d.id}
                    type={d.tipo}
                    value={valores[d.campo]}
                    onChange={(e) => actualizarDato(d.campo, e.target.value)}
                    min={esEdad && edadMin != null ? edadMin : undefined}
                    max={esEdad && edadMax != null ? edadMax : undefined}
                    step={esEdad ? 1 : undefined}
                    readOnly={bloqueado}
                    required={!opcional}
                    aria-invalid={conError}
                    className={control}
                  />
                  {conError && (
                    <p className="mt-1.5 text-xs text-red-600">
                      {esEdad && edadMin != null
                        ? `Ingresa una edad entera entre ${edadMin} y ${edadMax} ${unidadEdad}.`
                        : "Este campo es obligatorio."}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Secciones de preguntas */}
        {secciones.map((seccion, indice) => {
          const desde = inicios[indice];
          const hasta = desde + seccion.preguntas.length - 1;
          return (
            <section key={seccion.titulo} className="mb-10">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold tracking-tight">{seccion.titulo}</h2>
                <span className="shrink-0 rounded-full bg-neutral-100 px-3 py-1 text-[11px] font-medium text-neutral-500">
                  Preguntas {desde} a {hasta}
                </span>
              </div>
              <div className="space-y-3.5">
                {seccion.preguntas.map((pregunta, i) => {
                  const numero = desde + i;
                  const clave = `q${numero}`;
                  const conError = errores.has(clave);
                  return (
                    <div
                      key={numero}
                      id={clave}
                      className={`p-5 transition-colors ${TARJETA} ${
                        conError ? "border-red-300 ring-4 ring-red-500/5" : ""
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-700">
                          {numero}
                        </span>
                        <p className="text-[15px] font-medium leading-relaxed text-neutral-900">
                          {pregunta.texto} <span className="text-red-500">*</span>
                        </p>
                      </div>
                      <div
                        role="radiogroup"
                        aria-label={pregunta.texto}
                        className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3"
                      >
                        {opciones.map((o) => {
                          const seleccionado = respuestas[numero] === o.valor;
                          return (
                            <label
                              key={o.valor}
                              className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border px-2 py-2 text-center transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-indigo-500/25 ${
                                seleccionado
                                  ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                                  : "border-neutral-200 bg-white text-neutral-600 hover:border-indigo-300 hover:bg-indigo-50/50"
                              }`}
                            >
                              <input
                                type="radio"
                                name={clave}
                                value={o.valor}
                                checked={seleccionado}
                                onChange={() => responder(numero, o.valor)}
                                className="sr-only"
                              />
                              <span
                                aria-hidden="true"
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                                  seleccionado ? "bg-white text-indigo-600" : "bg-neutral-100 text-neutral-500"
                                }`}
                              >
                                {o.puntaje}
                              </span>
                              <span className="text-[10px] font-semibold uppercase tracking-wide sm:text-[11px]">
                                {o.etiqueta}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                      {conError && (
                        <p className="mt-3 text-xs text-red-600">
                          Seleccione una opción para continuar.
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}

        {/* Envío */}
        <section className={`p-6 ${TARJETA}`}>
          {errores.size > 0 && (
            <p className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              Faltan {errores.size} respuesta{errores.size === 1 ? "" : "s"} obligatoria
              {errores.size === 1 ? "" : "s"} por completar. Revise los campos marcados en rojo.
            </p>
          )}
          {enviarRespuestas && estadoEnvio === "error" && (
            <p className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              No se pudieron enviar las respuestas. Verifica tu conexión e
              inténtalo de nuevo; tus respuestas siguen aquí.
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={enviarRespuestas && estadoEnvio === "enviando"}
              className="inline-flex h-11 items-center justify-center rounded-xl bg-indigo-600 px-7 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {enviarRespuestas && estadoEnvio === "enviando"
                ? "Enviando…"
                : "Enviar respuestas"}
            </button>
            {!enviarRespuestas && (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("¿Seguro que desea borrar todas las respuestas?")) reiniciar();
                }}
                className="inline-flex h-11 items-center justify-center rounded-xl border border-neutral-300 px-5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50"
              >
                Borrar respuestas
              </button>
            )}
          </div>
        </section>
      </form>
    </main>
  );
}
