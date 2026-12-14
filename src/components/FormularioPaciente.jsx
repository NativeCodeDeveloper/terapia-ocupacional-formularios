"use client";

import Image from "next/image";
import CuestionarioSPM2 from "@/components/CuestionarioSPM2";
import CuestionarioPerfilSensorial from "@/components/CuestionarioPerfilSensorial";
import CuestionarioEvaluacionInicial from "@/components/CuestionarioEvaluacionInicial";
import { DEFINICIONES } from "@/lib/definiciones/registro";

/* Vista de un formulario abierto por un paciente con link firmado:
   encabezado sencillo y el cuestionario de la familia que corresponda
   con `enviarRespuestas`, que manda el payload a la API. El paciente
   nunca ve puntajes ni descarga informes. */

export default function FormularioPaciente({ formulario, token, nombreProfesional, paciente }) {
  const definicion = DEFINICIONES[formulario];

  if (!definicion) {
    return (
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <p className="max-w-md text-center text-sm text-neutral-500">
          Este formulario ya no está disponible. Comunícate con tu terapeuta.
        </p>
      </main>
    );
  }

  const { familia, props } = definicion;

  /* El campo del profesional viene precargado con quien generó el
     enlace y queda indeditable: los catálogos usan «profesional»
     (SPM-2) o «examinador» (Perfil Sensorial 2); si el formulario no
     tiene tal campo, el valor extra se ignora. */
  const preCargados = nombreProfesional
    ? { profesional: nombreProfesional, examinador: nombreProfesional }
    : {};
  const camposBloqueados = nombreProfesional ? ["profesional", "examinador"] : [];

  async function enviarRespuestas(payload) {
    const respuesta = await fetch("/api/enviar-respuesta", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, ...payload }),
    });
    if (!respuesta.ok) {
      throw new Error("No se pudo enviar la respuesta.");
    }
  }

  const cuestionario =
    familia === "spm2" ? (
      <CuestionarioSPM2
        {...props}
        preCargados={preCargados}
        camposBloqueados={camposBloqueados}
        enviarRespuestas={enviarRespuestas}
      />
    ) : familia === "ps2" ? (
      <CuestionarioPerfilSensorial
        {...props}
        preCargados={preCargados}
        camposBloqueados={camposBloqueados}
        enviarRespuestas={enviarRespuestas}
      />
    ) : (
      <CuestionarioEvaluacionInicial {...props} enviarRespuestas={enviarRespuestas} />
    );

  return (
    <>
      <header className="border-b border-neutral-200/80 bg-marca-50/60">
        <div className="mx-auto flex max-w-3xl flex-col gap-3 px-4 py-6">
          <Image
            src="/images/ss.png"
            alt="TeraOcupame"
            width={1780}
            height={884}
            priority
            className="h-12 w-auto"
          />
          <p className="text-sm leading-6 text-neutral-700">
            {nombreProfesional
              ? `Tu terapeuta ${nombreProfesional} te compartió este formulario.`
              : "Tu terapeuta te compartió este formulario."}{" "}
            Respóndelo con calma y pulsa «Enviar» al terminar; tus respuestas
            llegan solo a su correo.
            {paciente && (
              <>
                {" "}
                Registrado para: <strong className="font-semibold">{paciente}</strong>.
              </>
            )}
          </p>
        </div>
      </header>
      {cuestionario}
    </>
  );
}
