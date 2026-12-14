import { Suspense } from "react";
import PantallaAcceso from "../pantalla";

export const metadata = {
  title: "Ingresar · Teraocupame.cl",
  description: "Accede con tu cuenta al panel de TeraOcupame.",
};

function CargandoAcceso() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <p className="text-sm text-neutral-600">Cargando ingreso…</p>
    </div>
  );
}

export default function SignInRoute() {
  return (
    <Suspense fallback={<CargandoAcceso />}>
      <PantallaAcceso />
    </Suspense>
  );
}