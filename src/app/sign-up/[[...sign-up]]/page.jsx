import { SignUp } from "@clerk/nextjs";
import { Suspense } from "react";

export const metadata = {
  title: "Crear cuenta · Teraocupame.cl",
};

function CargandoRegistro() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <p className="text-sm text-neutral-600">Cargando registro…</p>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <Suspense fallback={<CargandoRegistro />}>
        <SignUp routing="path" path="/sign-up" signInUrl="/sign-in" />
      </Suspense>
    </div>
  );
}