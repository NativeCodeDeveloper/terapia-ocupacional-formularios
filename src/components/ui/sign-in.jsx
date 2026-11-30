"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  BarChart3,
  ClipboardList,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Users,
} from "lucide-react";

/* Formulario de acceso estilo shadcn, adaptado al proyecto (JSX,
   paleta de marca y textos en español), según el diseño de
   referencia del cliente. La lógica de autenticación no vive aquí:
   llega por props (onSignIn, onGoogleSignIn, onResetPassword,
   onCreateAccount). */

/**
 * Testimonio opcional para el panel derecho.
 *
 * @typedef {Object} Testimonial
 * @property {string} avatarSrc Ruta o URL del avatar.
 * @property {string} name      Nombre de la persona.
 * @property {string} handle    Usuario o cargo.
 * @property {string} text      Texto del testimonio.
 */

// --- ÍCONOS AUXILIARES ---

const IconoGoogle = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 48 48">
    <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s12-5.373 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-2.641-.21-5.236-.611-7.743z" />
    <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
    <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
    <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C42.022 35.026 44 30.038 44 24c0-2.641-.21-5.236-.611-7.743z" />
  </svg>
);

// --- BENEFICIOS DEL PANEL DERECHO ---

const BENEFICIOS = [
  { Icono: ClipboardList, titulo: "Evalúa", detalle: "Registra avances" },
  { Icono: BarChart3, titulo: "Gestiona", detalle: "Seguimientos" },
  { Icono: Users, titulo: "Acompaña", detalle: "a tus pacientes" },
];

// --- SUBCOMPONENTES ---

const EntradaCristal = ({ children }) => (
  <div className="relative rounded-2xl border border-border bg-foreground/5 backdrop-blur-sm transition-colors focus-within:border-marca-400/70 focus-within:bg-marca-500/10">
    {children}
  </div>
);

const TarjetaTestimonio = ({ testimonial, delay }) => (
  <div className={`animate-testimonial ${delay} flex w-64 items-start gap-3 rounded-3xl border border-white/10 bg-card/40 p-5 backdrop-blur-xl`}>
    {/* El avatar llega de un origen externo que no está en
        next.config; se usa <img> a propósito en este accesorio. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={testimonial.avatarSrc} className="h-10 w-10 rounded-2xl object-cover" alt="avatar" />
    <div className="text-sm leading-snug">
      <p className="flex items-center gap-1 font-medium">{testimonial.name}</p>
      <p className="text-muted-foreground">{testimonial.handle}</p>
      <p className="mt-1 text-foreground/80">{testimonial.text}</p>
    </div>
  </div>
);

/* Ondas decorativas del panel derecho, sobre el degradado verde
   petróleo. */
function Ondas() {
  return (
    <>
      <svg
        viewBox="0 0 600 200"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-44 w-full text-white/10"
      >
        <path fill="currentColor" d="M0 120c150-60 300 60 600-30v110H0Z" />
      </svg>
      <svg
        viewBox="0 0 600 200"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-32 w-full text-white/15"
      >
        <path fill="currentColor" d="M0 160c200-60 400 40 600-20v60H0Z" />
      </svg>
    </>
  );
}

// --- COMPONENTE PRINCIPAL ---

export const SignInPage = ({
  title = <span className="font-light tracking-tighter text-foreground">Bienvenido</span>,
  description = "Accede a tu cuenta y continúa donde te habías quedado",
  heroImageSrc,
  testimonials = [],
  onSignIn,
  onGoogleSignIn,
  onResetPassword,
  onCreateAccount,
}) => {
  const [verPassword, setVerPassword] = useState(false);

  return (
    <div className="flex h-[100dvh] w-[100dvw] flex-col font-sans md:flex-row">
      {/* Columna izquierda: formulario de acceso */}
      <section className="flex flex-1 items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="flex flex-col gap-6">
            <h1 className="animate-element animate-delay-100 text-4xl font-semibold leading-tight md:text-5xl">
              {title}
            </h1>
            <p className="animate-element animate-delay-200 text-muted-foreground">{description}</p>

            <form className="space-y-5" onSubmit={onSignIn}>
              <div className="animate-element animate-delay-300">
                <label htmlFor="acceso-correo" className="mb-1.5 block text-sm font-semibold text-foreground">
                  Correo electrónico
                </label>
                <EntradaCristal>
                  <Mail
                    aria-hidden="true"
                    className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-foreground/60"
                  />
                  <input
                    id="acceso-correo"
                    name="email"
                    type="email"
                    placeholder="Ingresa tu correo electrónico"
                    className="w-full rounded-2xl bg-transparent py-4 pl-12 pr-4 text-sm focus:outline-none"
                  />
                </EntradaCristal>
              </div>

              <div className="animate-element animate-delay-400">
                <label htmlFor="acceso-password" className="mb-1.5 block text-sm font-semibold text-foreground">
                  Contraseña
                </label>
                <EntradaCristal>
                  <LockKeyhole
                    aria-hidden="true"
                    className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-foreground/60"
                  />
                  <div className="relative">
                    <input
                      id="acceso-password"
                      name="password"
                      type={verPassword ? "text" : "password"}
                      placeholder="Ingresa tu contraseña"
                      className="w-full rounded-2xl bg-transparent py-4 pl-12 pr-12 text-sm focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setVerPassword(!verPassword)}
                      aria-label={verPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                      className="absolute inset-y-0 right-3 flex items-center"
                    >
                      {verPassword ? (
                        <EyeOff className="h-5 w-5 text-muted-foreground transition-colors hover:text-foreground" />
                      ) : (
                        <Eye className="h-5 w-5 text-muted-foreground transition-colors hover:text-foreground" />
                      )}
                    </button>
                  </div>
                </EntradaCristal>
              </div>

              <div className="animate-element animate-delay-500 flex items-center justify-between text-sm">
                <label className="flex cursor-pointer items-center gap-3">
                  <input type="checkbox" name="rememberMe" className="custom-checkbox" />
                  <span className="text-foreground/90">Mantener la sesión iniciada</span>
                </label>
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    onResetPassword?.();
                  }}
                  className="font-semibold text-marca-600 transition-colors hover:underline"
                >
                  Recuperar contraseña
                </a>
              </div>

              <button
                type="submit"
                className="animate-element animate-delay-600 flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-marca-700 via-marca-600 to-marca-400 py-4 font-semibold text-white shadow-lg shadow-marca-600/30 transition-[filter] hover:brightness-110"
              >
                Ingresar
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </form>

            <div className="animate-element animate-delay-700 relative flex items-center justify-center">
              <span className="w-full border-t border-border"></span>
              <span className="absolute bg-background px-4 text-sm text-muted-foreground">
                O continúa con
              </span>
            </div>

            <button
              onClick={onGoogleSignIn}
              className="animate-element animate-delay-800 flex w-full items-center justify-center gap-3 rounded-2xl border border-border py-4 font-medium transition-colors hover:bg-secondary"
            >
              <IconoGoogle />
              Continuar con Google
            </button>

            <p className="animate-element animate-delay-900 text-center text-sm text-muted-foreground">
              ¿Aún no tienes cuenta?{" "}
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  onCreateAccount?.();
                }}
                className="font-semibold text-marca-600 transition-colors hover:underline"
              >
                Crear cuenta
              </a>
            </p>
          </div>
        </div>
      </section>

      {/* Columna derecha: panel degradado con el superhéroe y los
          beneficios de la plataforma */}
      {heroImageSrc && (
        <section className="relative hidden flex-1 p-4 md:block">
          <div className="animate-slide-right animate-delay-300 absolute inset-4 overflow-hidden rounded-3xl bg-gradient-to-br from-marca-700 via-marca-600 to-marca-400">
            <Ondas />

            {/* Superhéroe de la marca (PNG con transparencia) */}
            <Image
              src={heroImageSrc}
              alt="Logo de TeraOcupame"
              width={1234}
              height={1244}
              priority
              className="absolute inset-x-0 bottom-0 mx-auto h-[88%] w-auto max-w-full object-contain object-bottom drop-shadow-xl"
            />

            {/* Beneficios en píldoras de cristal */}
            <ul className="absolute right-6 top-14 hidden flex-col gap-4 xl:flex">
              {BENEFICIOS.map(({ Icono, titulo, detalle }) => (
                <li
                  key={titulo}
                  className="flex items-center gap-3 rounded-2xl border border-white/50 bg-white/80 py-2.5 pl-3 pr-6 shadow-lg backdrop-blur-md"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-marca-600 text-white">
                    <Icono className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-sm font-bold leading-4 text-marca-900">{titulo}</span>
                    <span className="mt-0.5 block text-xs leading-4 text-marca-900/60">{detalle}</span>
                  </span>
                </li>
              ))}
            </ul>

            {/* Testimonios opcionales sobre el panel */}
            {testimonials.length > 0 && (
              <div className="absolute bottom-8 left-1/2 flex w-full -translate-x-1/2 justify-center gap-4 px-8">
                <TarjetaTestimonio testimonial={testimonials[0]} delay="animate-delay-1000" />
                {testimonials[1] && (
                  <div className="hidden xl:flex">
                    <TarjetaTestimonio testimonial={testimonials[1]} delay="animate-delay-1200" />
                  </div>
                )}
                {testimonials[2] && (
                  <div className="hidden 2xl:flex">
                    <TarjetaTestimonio testimonial={testimonials[2]} delay="animate-delay-1400" />
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
