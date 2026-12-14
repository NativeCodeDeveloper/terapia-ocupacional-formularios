import { clerkMiddleware, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { esRolAdmin, puedeAccederFormulario } from "@/lib/roles";

/* Rutas que exigen sesión iniciada: el panel de administración y
   los formularios de evaluación (el índice /formularios y las
   rutas /formulario1..19; el prefijo cubre también los formularios
   nuevos que se agreguen). El resto del sitio —portada, material y
   módulo público— queda abierto. Sin sesión, Clerk redirige a
   /sign-in con ?redirect_url para volver a la página pedida.

   Encima del login hay dos controles de autorización, ambos con el
   rol y los permisos guardados en el publicMetadata de Clerk:
   · Rutas solo del administrador: /dashboard/usuarios*,
     /dashboard/permisos* y /dashboard/autorizacion (el resto del
     panel —formularios, pacientes, material— es común).
   · Formularios numerados: quien no es admin solo entra a los
     hrefs de su lista metadata.formularios; el índice /formularios
     queda abierto y muestra su catálogo filtrado.

   Nota: createRouteMatcher está deprecado en Clerk v7, y su
   alternativa recomendada (auth.protect() dentro de cada página)
   obligaría a repetir el guardia en los 20 archivos de formularios;
   un chequeo directo de la ruta mantiene la protección en un solo
   lugar para este proyecto de rutas planas. */
const esRutaProtegida = (req) => {
  const ruta = req.nextUrl.pathname;
  return (
    ruta === "/dashboard" ||
    ruta.startsWith("/dashboard/") ||
    ruta.startsWith("/formulario")
  );
};

const esRutaSoloAdmin = (ruta) =>
  ruta === "/dashboard/usuarios" ||
  ruta.startsWith("/dashboard/usuarios/") ||
  ruta === "/dashboard/permisos" ||
  ruta.startsWith("/dashboard/permisos/") ||
  ruta === "/dashboard/autorizacion";

/* Los numerados individualmente (/formulario1…19). No matchea el
   índice /formularios ni subrutas. */
const esFormularioNumerado = (ruta) => /^\/formulario\d+$/.test(ruta);

export default clerkMiddleware(async (auth, req) => {
  if (!esRutaProtegida(req)) return;
  const { userId } = await auth.protect();

  const ruta = req.nextUrl.pathname;
  /* Rutas comunes del panel: con la sesión basta, sin consulta a
     la Backend API. */
  if (!esRutaSoloAdmin(ruta) && !esFormularioNumerado(ruta)) return;

  /* publicMetadata no viene en los claims de sesión: para decidir
     rol y permisos hay que leer el usuario desde la Backend API
     (solo en las rutas que lo exigen). Si Clerk no responde, se
     bloquea el paso: mejor no cruzar ante un fallo del proveedor. */
  const client = await clerkClient();
  let usuario;
  try {
    usuario = await client.users.getUser(userId);
  } catch {
    return NextResponse.redirect(new URL("/dashboard", req.nextUrl));
  }
  const metadata = usuario?.publicMetadata;

  if (esRutaSoloAdmin(ruta)) {
    if (!esRolAdmin(metadata)) {
      return NextResponse.redirect(new URL("/dashboard", req.nextUrl));
    }
    return;
  }
  if (!puedeAccederFormulario(metadata, ruta)) {
    return NextResponse.redirect(new URL("/formularios", req.nextUrl));
  }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
