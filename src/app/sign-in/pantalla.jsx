"use client";

import Link from "next/link";
import { SignInPage } from "@/components/ui/sign-in";

/* Vista de acceso: por ahora sin lógica, los manejadores solo
   registran el intento en consola. Aquí se conectará la
   autenticación más adelante. */
export default function PantallaAcceso() {
  const alIngresar = (evento) => {
    evento.preventDefault();
    const datos = Object.fromEntries(new FormData(evento.currentTarget).entries());
    console.log("Ingreso enviado:", datos);
  };

  const alIngresarConGoogle = () => {
    console.log("Continuar con Google");
  };

  const alRecuperarContrasena = () => {
    console.log("Recuperar contraseña");
  };

  const alCrearCuenta = () => {
    console.log("Crear cuenta");
  };

  return (
    <div className="relative bg-background text-foreground">
      <Link
        href="/"
        className="absolute left-5 top-5 z-10 text-[13px] font-semibold text-marca-800 transition-colors hover:text-marca-600"
      >
        ← Volver al sitio
      </Link>
      <SignInPage
        title={
          <span className="tracking-tighter">
            <span className="font-light">Bienvenido a </span>
            <span className="text-marca-600">TeraOcupame</span>
          </span>
        }
        description="Ingresa con tu cuenta para continuar con tus evaluaciones."
        heroImageSrc="/images/logo-teraocupame-superheroe.png"
        onSignIn={alIngresar}
        onGoogleSignIn={alIngresarConGoogle}
        onResetPassword={alRecuperarContrasena}
        onCreateAccount={alCrearCuenta}
      />
    </div>
  );
}
