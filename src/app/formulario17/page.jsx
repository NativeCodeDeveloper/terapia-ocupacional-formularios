"use client";

import CuestionarioEvaluacionInicial from "@/components/CuestionarioEvaluacionInicial";
import { definicion } from "@/lib/definiciones/formulario17";

/* La definición (secciones, datos e informes) vive en
   src/lib/definiciones/formulario17.js y también la usa la vista de
   pacientes con link firmado. */
export default function Pagina() {
  return <CuestionarioEvaluacionInicial {...definicion.props} />;
}
