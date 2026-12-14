import { Suspense } from "react";
import { clerkClient } from "@clerk/nextjs/server";
import { verificarToken } from "@/lib/accesos-pacientes";
import FormularioPaciente from "@/components/FormularioPaciente";

export const metadata = {
  title: "Formulario para pacientes · Teraocupame.cl",
  robots: { index: false, follow: false },
};

/* Pantalla pública del paciente: un link firmado abre el formulario
   sin necesidad de cuenta. Si el enlace no verifica (firma alterada,
   caducado o formulario desconocido) se muestra un mensaje genérico
   sin detalles técnicos. */

function PantallaEnlaceInvalido() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-8 text-center shadow-[0_1px_2px_rgba(16,24,40,0.06)]">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-2xl text-red-500">
          ✕
        </span>
        <h1 className="mt-4 text-xl font-bold tracking-tight sm:text-2xl">
          Este enlace no es válido o expiró
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-500">
          Los enlaces para pacientes tienen una vigencia limitada.
          Comunícate con tu terapeuta para que te envíe uno nuevo.
        </p>
      </div>
    </main>
  );
}

async function ContenidoPaciente({ params }) {
  const { token } = await params;
  const acceso = verificarToken(token);

  if (!acceso) {
    return <PantallaEnlaceInvalido />;
  }

  /* El nombre del profesional viaja dentro del token firmado (lo
     captura la API al crear el enlace). Para enlaces anteriores a
     ese cambio, se resuelve con la Backend API de Clerk; si tampoco
     responde, el encabezado cae a un texto genérico y el formulario
     funciona igual. */
  let nombreProfesional = acceso.profesional ?? null;
  if (!nombreProfesional) {
    try {
      const client = await clerkClient();
      const profesional = await client.users.getUser(acceso.profesionalId);
      nombreProfesional =
        profesional.fullName ??
        [profesional.firstName, profesional.lastName].filter(Boolean).join(" ") ??
        null;
    } catch {
      nombreProfesional = null;
    }
  }

  return (
    <FormularioPaciente
      formulario={acceso.formulario}
      token={token}
      nombreProfesional={nombreProfesional}
      paciente={acceso.paciente}
    />
  );
}

export default function PacientePage({ params }) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center px-4 py-16">
          <p className="text-sm text-neutral-500">Cargando formulario…</p>
        </main>
      }
    >
      <ContenidoPaciente params={params} />
    </Suspense>
  );
}
