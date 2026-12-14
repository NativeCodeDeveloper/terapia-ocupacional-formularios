import { FORMULARIOS } from "@/lib/formularios";
import { objetoUsuario } from "@/lib/usuario-clerk";
import { clienteAdmin } from "@/lib/admin-servidor";

/* Guarda el listado de formularios a los que un usuario tendrá
   acceso (publicMetadata.formularios de Clerk). Solo el
   administrador; nunca se toca el rol.

   Se usa updateUserMetadata (PATCH /users/{id}/metadata): Clerk
   hace el deep-merge en su servidor, así que el rut guardado en el
   mismo metadata queda intacto y no hay carrera de
   leer-modificar-escribir. updateUser con publicMetadata está
   deprecado y REEMPLAZA el objeto completo (borraría el rut). */
async function guardar(request, { params }) {
  const { error, client, yo } = await clienteAdmin();
  if (error) return error;

  const { clerkUserId } = await params;
  if (clerkUserId === yo.id) {
    return Response.json(
      { error: "Como administrador ya tienes acceso a todos los formularios." },
      { status: 400 },
    );
  }

  const datos = await request.json().catch(() => null);
  if (!Array.isArray(datos?.formularios)) {
    return Response.json(
      { error: "formularios debe ser un array de rutas." },
      { status: 422 },
    );
  }

  /* Whitelist contra el catálogo: hrefs desconocidos o duplicados
     se descartan en silencio. */
  const validos = new Set(FORMULARIOS.map((f) => f.href));
  const formularios = Array.from(
    new Set(datos.formularios.filter((href) => validos.has(href))),
  );

  try {
    const usuario = await client.users.updateUserMetadata(clerkUserId, {
      publicMetadata: { formularios },
    });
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

export { guardar as PUT, guardar as POST };
