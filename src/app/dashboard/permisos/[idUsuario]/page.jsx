import { Suspense } from "react";
import PanelPermisosUsuario from "@/components/dashboard/PanelPermisosUsuario";

export const metadata = {
  title: "Permisos de formularios · Panel Teraocupame.cl",
  description:
    "Marca los formularios de evaluación a los que un usuario tendrá acceso.",
};

/* Contenido que lee params: con cacheComponents el dato de ruta se
   resuelve en runtime, así que va dentro de un boundary Suspense. */
async function ContenidoPermisos({ params }) {
  const { idUsuario } = await params;
  return <PanelPermisosUsuario idUsuario={idUsuario} />;
}

/* Vista visual de permisos por usuario. El componente solo pinta
   casillas; el guardado real se conectará después. */
export default function PermisosUsuarioPage({ params }) {
  return (
    <Suspense fallback={null}>
      <ContenidoPermisos params={params} />
    </Suspense>
  );
}
