/* Rol y permisos derivados del publicMetadata de Clerk. Archivo
   puro y sin dependencias: se importa igual desde el middleware
   (Edge), los route handlers (Node), los componentes cliente y los
   tests de node --test. */

export const ROL_ADMIN = "admin";

export function esRolAdmin(publicMetadata) {
  return publicMetadata?.rol === ROL_ADMIN;
}

/* Sanitiza la lista guardada en metadata: no-array → [], filtra
   valores que no sean hrefs (strings que empiezan por «/») y
   deduplica. Los hrefs que ya no existan en el catálogo no hacen
   daño (nunca matchean una ruta real) y desaparecen solos al
   filtrar contra FORMULARIOS. */
export function formulariosPermitidos(publicMetadata) {
  const lista = publicMetadata?.formularios;
  if (!Array.isArray(lista)) return [];
  return Array.from(
    new Set(lista.filter((href) => typeof href === "string" && href.startsWith("/"))),
  );
}

/* El admin tiene acceso implícito a todo el catálogo; el resto
   depende de su lista asignada. */
export function puedeAccederFormulario(publicMetadata, href) {
  if (esRolAdmin(publicMetadata)) return true;
  return formulariosPermitidos(publicMetadata).includes(href);
}
