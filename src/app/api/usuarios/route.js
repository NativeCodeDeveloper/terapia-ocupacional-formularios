import { auth, clerkClient } from "@clerk/nextjs/server";

/* Gestión de usuarios de Clerk desde el panel: listar y crear.
   Ambos métodos exigen sesión iniciada (cualquier usuario con
   acceso puede gestionar usuarios por ahora). */

/* Objeto con los datos del usuario tal como se acordó con el
   cliente: nada más que estos cinco campos, listo para guardar en
   el backend de Spring. */
function objetoUsuario(usuario) {
  const correo =
    usuario.primaryEmailAddress?.emailAddress ??
    usuario.emailAddresses?.find((e) => e.id === usuario.primaryEmailAddressId)
      ?.emailAddress ??
    usuario.emailAddresses?.[0]?.emailAddress ??
    null;
  return {
    nombre: usuario.firstName ?? null,
    apellido: usuario.lastName ?? null,
    rut: usuario.publicMetadata?.rut ?? null,
    correo,
    clerkUserId: usuario.id,
  };
}

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  const client = await clerkClient();
  const lista = await client.users.getUserList({ limit: 200, orderBy: "-created_at" });
  const usuarios = Array.isArray(lista) ? lista : lista.data;
  return Response.json({ usuarios: usuarios.map(objetoUsuario) });
}

export async function POST(request) {
  const { userId } = await auth();
  if (!userId) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  const datos = await request.json().catch(() => null);
  const nombre = String(datos?.nombre ?? "").trim();
  const apellido = String(datos?.apellido ?? "").trim();
  const rut = String(datos?.rut ?? "").trim();
  const correo = String(datos?.correo ?? "").trim().toLowerCase();
  const contrasena = String(datos?.contrasena ?? "");

  const errores = {};
  if (!nombre) errores.nombre = "Ingresa el nombre.";
  if (!apellido) errores.apellido = "Ingresa el apellido.";
  if (!rut) errores.rut = "Ingresa el RUT.";
  if (!correo) errores.correo = "Ingresa el correo electrónico.";
  if (!contrasena) {
    errores.contrasena = "Ingresa una contraseña.";
  } else if (contrasena.length < 15) {
    errores.contrasena =
      "La contraseña debe tener al menos 15 caracteres (política de Clerk de esta instancia).";
  }
  if (correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    errores.correo = "El correo no tiene un formato válido.";
  }
  if (Object.keys(errores).length > 0) {
    return Response.json({ errores }, { status: 422 });
  }

  const client = await clerkClient();
  try {
    const usuario = await client.users.createUser({
      firstName: nombre,
      lastName: apellido,
      emailAddress: [correo],
      password: contrasena,
      publicMetadata: { rut },
    });
    return Response.json({ usuario: objetoUsuario(usuario) }, { status: 201 });
  } catch (error) {
    /* Clerk responde 422 con errores por campo; se mapean a los
       nombres de campo del formulario. */
    const respuesta = {};
    for (const detalle of Array.isArray(error?.errors) ? error.errors : []) {
      const campo = detalle?.meta?.paramName ?? detalle?.meta?.param_name;
      const destino =
        campo === "email_address" || campo === "identifier"
          ? "correo"
          : campo === "password"
            ? "contrasena"
            : campo === "first_name"
              ? "nombre"
              : campo === "last_name"
                ? "apellido"
                : null;
      const mensaje = detalle?.longMessage || detalle?.message || "Dato rechazado por Clerk.";
      if (destino) {
        respuesta[destino] = mensaje;
      } else if (!respuesta.general) {
        respuesta.general = mensaje;
      }
    }
    return Response.json(
      {
        errores: Object.keys(respuesta).length
          ? respuesta
          : {
              general:
                error?.status === 422
                  ? "No se pudo crear el usuario. Revisa los datos e intenta de nuevo."
                  : "Clerk no respondió correctamente. Intenta de nuevo en unos segundos.",
            },
      },
      { status: 422 },
    );
  }
}
