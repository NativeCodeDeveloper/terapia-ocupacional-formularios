import { objetoUsuario } from "@/lib/usuario-clerk";
import { clienteAdmin } from "@/lib/admin-servidor";

/* Un usuario de Clerk con sus datos y permisos actuales. Solo el
   administrador: es la carga inicial del panel de permisos. */
export async function GET(_request, { params }) {
  const { error, client } = await clienteAdmin();
  if (error) return error;

  const { clerkUserId } = await params;
  try {
    const usuario = await client.users.getUser(clerkUserId);
    return Response.json({ usuario: objetoUsuario(usuario) });
  } catch (e) {
    const noExiste =
      e?.status === 404 ||
      Array.isArray(e?.errors) &&
        e.errors.some((detalle) => detalle?.code === "user_not_found");
    return Response.json(
      { error: noExiste ? "Usuario no encontrado." : "Clerk no respondió correctamente." },
      { status: noExiste ? 404 : 502 },
    );
  }
}
