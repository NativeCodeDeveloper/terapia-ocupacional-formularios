import { clerkMiddleware } from "@clerk/nextjs/server";

/* Rutas que exigen sesión iniciada: el panel de administración y
   los formularios de evaluación (el índice /formularios y las
   rutas /formulario1..19; el prefijo cubre también los
   formularios nuevos que se agreguen). El resto del sitio
   —portada, material y módulo público— queda abierto. Sin sesión,
   Clerk redirige a /sign-in con ?redirect_url para volver a la
   página pedida.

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

export default clerkMiddleware(async (auth, req) => {
  if (esRutaProtegida(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};