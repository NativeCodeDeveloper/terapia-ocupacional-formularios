"use client";

import CuestionarioPerfilSensorial from "@/components/CuestionarioPerfilSensorial";
import { definicion } from "@/lib/definiciones/formulario12";

/* La definición (secciones, datos e informes) vive en
   src/lib/definiciones/formulario12.js y también la usa la vista de
   pacientes con link firmado. */
export default function Pagina() {
  return <CuestionarioPerfilSensorial {...definicion.props} />;
}
