import { verificarToken } from "@/lib/accesos-pacientes";

/* Recepción de respuestas enviadas por pacientes desde un link
   firmado. Hoy solo valida el enlace y registra el envío en el log
   del servidor: NO envía correo todavía.

   FASE CORREO (backend Java): aquí se resuelve el destinatario con
   clerkClient.users.getUser(profesionalId).primaryEmailAddress y se
   delega el envío (payload ya trae datos + respuestas del
   formulario; el correo acordado lleva PDF adjunto + resumen). */

export async function POST(request) {
  const cuerpo = await request.json().catch(() => null);
  const token = typeof cuerpo?.token === "string" ? cuerpo.token : "";
  const acceso = verificarToken(token);

  if (!acceso) {
    return Response.json(
      { error: "Este enlace no es válido o expiró." },
      { status: 404 },
    );
  }
  if (cuerpo?.formulario !== acceso.formulario) {
    return Response.json({ error: "El formulario no coincide con el enlace." }, { status: 400 });
  }

  /* Registro del envío mientras no exista el transporte de correo. */
  console.log(
    "[accesos-pacientes] Respuesta recibida:",
    JSON.stringify({
      formulario: acceso.formulario,
      profesionalId: acceso.profesionalId,
      paciente: acceso.paciente,
      datos: cuerpo.datos ?? cuerpo.valores ?? null,
      respuestas: cuerpo.respuestas ?? null,
    }),
  );

  return Response.json({ ok: true });
}
