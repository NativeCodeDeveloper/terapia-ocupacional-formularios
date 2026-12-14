import { auth, clerkClient } from "@clerk/nextjs/server";
import { FORMULARIOS } from "@/lib/formularios";
import { puedeAccederFormulario } from "@/lib/roles";
import { crearToken } from "@/lib/accesos-pacientes";

/* Creación de accesos de pacientes: el profesional con sesión pide
   un link firmado para un formulario y opcionalmente con el nombre
   del paciente. La URL resultante es pública.

   Solo se firman formularios a los que el profesional tiene acceso
   (rol admin = todos; el resto según su lista en publicMetadata). */

export async function POST(request) {
  const { userId } = await auth();
  if (!userId) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  const datos = await request.json().catch(() => null);
  const formulario = typeof datos?.formulario === "string" ? datos.formulario : "";
  const paciente =
    typeof datos?.paciente === "string" && datos.paciente.trim()
      ? datos.paciente.trim()
      : null;

  if (!FORMULARIOS.some((f) => f.href === formulario)) {
    return Response.json({ error: "Formulario desconocido." }, { status: 422 });
  }
  if (paciente && paciente.length > 120) {
    return Response.json({ error: "El nombre es demasiado largo." }, { status: 422 });
  }

  let usuario;
  try {
    const client = await clerkClient();
    usuario = await client.users.getUser(userId);
  } catch {
    return Response.json(
      { error: "No se pudo verificar tu cuenta. Intenta de nuevo." },
      { status: 502 },
    );
  }
  if (!puedeAccederFormulario(usuario?.publicMetadata, formulario)) {
    return Response.json(
      { error: "No tienes acceso a este formulario. Solicítalo al administrador." },
      { status: 403 },
    );
  }

  /* El nombre del profesional viaja dentro del token: el cuestionario
     del paciente abre el campo «profesional/examinador» precargado con
     quien generó el enlace. */
  const nombreProfesional =
    usuario.fullName ??
    [usuario.firstName, usuario.lastName].filter(Boolean).join(" ") ??
    null;

  let token;
  let expira;
  try {
    ({ token, expira } = crearToken({
      formulario,
      profesionalId: userId,
      paciente,
      profesional: nombreProfesional || null,
    }));
  } catch (error) {
    return Response.json(
      { error: "No se pudo firmar el acceso. Revisa la configuración del servidor." },
      { status: 500 },
    );
  }

  const origen = new URL(request.url).origin;
  return Response.json(
    { url: `${origen}/paciente/${token}`, expira: expira.toISOString() },
    { status: 201 },
  );
}
