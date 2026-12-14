import { formulariosPermitidos } from "@/lib/roles";

/* Objeto con los datos del usuario tal como se acordó con el
   cliente: nombre, apellido, rut, correo y clerkUserId, listo para
   guardar en el backend de Spring. Se suma rol y formularios
   derivados del publicMetadata de Clerk, que usan las pantallas de
   permisos (a los consumidores existentes les da igual). */
export function objetoUsuario(usuario) {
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
    rol: usuario.publicMetadata?.rol ?? null,
    formularios: formulariosPermitidos(usuario.publicMetadata),
  };
}
