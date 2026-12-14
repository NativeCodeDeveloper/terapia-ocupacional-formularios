import { auth, clerkClient } from "@clerk/nextjs/server";
import { esRolAdmin } from "@/lib/roles";

/* Guarda compartida de administración para los route handlers de
   /api/usuarios*: exige sesión iniciada (401) y rol admin (403).
   Devuelve { error: Response } si no pasa la guarda, o
   { client, yo } para operar con la Backend API de Clerk. */
export async function clienteAdmin() {
  const { userId } = await auth();
  if (!userId) {
    return {
      error: Response.json({ error: "No autorizado" }, { status: 401 }),
    };
  }

  const client = await clerkClient();
  let yo;
  try {
    yo = await client.users.getUser(userId);
  } catch {
    return Response.json({ error: "No se pudo verificar tu cuenta." }, { status: 502 });
  }
  if (!esRolAdmin(yo?.publicMetadata)) {
    return {
      error: Response.json(
        { error: "Solo el administrador puede gestionar usuarios." },
        { status: 403 },
      ),
    };
  }
  return { client, yo };
}
