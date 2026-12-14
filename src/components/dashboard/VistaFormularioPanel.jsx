"use client";

import { lazy, Suspense } from "react";
import { slugFormulario } from "@/lib/formularios";

const VISTAS = {
  formulario1: lazy(() => import("@/app/formulario1/page")),
  formulario2: lazy(() => import("@/app/formulario2/page")),
  formulario3: lazy(() => import("@/app/formulario3/page")),
  formulario4: lazy(() => import("@/app/formulario4/page")),
  formulario5: lazy(() => import("@/app/formulario5/page")),
  formulario6: lazy(() => import("@/app/formulario6/page")),
  formulario7: lazy(() => import("@/app/formulario7/page")),
  formulario8: lazy(() => import("@/app/formulario8/page")),
  formulario9: lazy(() => import("@/app/formulario9/page")),
  formulario10: lazy(() => import("@/app/formulario10/page")),
  formulario11: lazy(() => import("@/app/formulario11/page")),
  formulario12: lazy(() => import("@/app/formulario12/page")),
  formulario13: lazy(() => import("@/app/formulario13/page")),
  formulario14: lazy(() => import("@/app/formulario14/page")),
  formulario15: lazy(() => import("@/app/formulario15/page")),
  formulario16: lazy(() => import("@/app/formulario16/page")),
  formulario17: lazy(() => import("@/app/formulario17/page")),
  formulario18: lazy(() => import("@/app/formulario18/page")),
  formulario19: lazy(() => import("@/app/formulario19/page")),
};

export default function VistaFormularioPanel({ href }) {
  const slug = slugFormulario(href);
  const Vista = VISTAS[slug];

  if (!Vista) {
    return (
      <p className="rounded-2xl border border-dashed border-marca-200 bg-white px-5 py-10 text-center text-sm text-neutral-500">
        No encontramos ese formulario.
      </p>
    );
  }

  return (
    <Suspense
      fallback={
        <p className="rounded-2xl border border-marca-100 bg-white px-5 py-16 text-center text-sm text-neutral-500">
          Cargando formulario…
        </p>
      }
    >
      <Vista />
    </Suspense>
  );
}