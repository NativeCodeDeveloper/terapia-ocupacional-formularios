"use client";

import CuestionarioSPM2 from "@/components/CuestionarioSPM2";
import { definicion } from "@/lib/definiciones/formulario9";

/* La definición (secciones, datos e informes) vive en
   src/lib/definiciones/formulario9.js y también la usa la vista de
   pacientes con link firmado. */
export default function Pagina() {
  return <CuestionarioSPM2 {...definicion.props} />;
}
