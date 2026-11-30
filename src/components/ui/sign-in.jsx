"use client";

import { useState } from "react";
import Image from "next/image";
import { Eye, EyeOff } from "lucide-react";

/* Formulario de acceso estilo shadcn, adaptado al proyecto (JSX,
   paleta de marca en lugar de violeta y textos en español). La
   lógica de autenticación no vive aquí: llega por props (onSignIn,
   onSolicitarAcceso, onResetPassword). */

/**
 * Testimonio opcional para el panel derecho.
 *
 * @typedef {Object} Testimonial
 * @property {string} avatarSrc Ruta o URL del avatar.
 * @property {string} name      Nombre de la persona.
 * @property {string} handle    Usuario o cargo.
 * @property {string} text      Texto del testimonio.
 */

// --- SUBCOMPONENTES ---

const EntradaCristal = ({ children }) => (
  <div className="rounded-2xl border border-border bg-foreground/5 backdrop-blur-sm transition-colors focus-within:border-marca-400/70 focus-within:bg-marca-500/10">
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

// --- COMPONENTE PRINCIPAL ---

export const SignInPage = ({
  title = <span className="font-light tracking-tighter text-foreground">Bienvenido</span>,
  description = "Accede a tu cuenta y continúa donde te habías quedado",
  heroImageSrc,
  testimonials = [],
  onSignIn,
  onSolicitarAcceso,
  onResetPassword,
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
                <label htmlFor="acceso-correo" className="text-sm font-medium text-muted-foreground">
                  Correo electrónico
                </label>
                <EntradaCristal>
                  <input
                    id="acceso-correo"
                    name="email"
                    type="email"
                    placeholder="Ingresa tu correo electrónico"
                    className="w-full rounded-2xl bg-transparent p-4 text-sm focus:outline-none"
                  />
                </EntradaCristal>
              </div>

              <div className="animate-element animate-delay-400">
                <label htmlFor="acceso-password" className="text-sm font-medium text-muted-foreground">
                  Contraseña
                </label>
                <EntradaCristal>
                  <div className="relative">
                    <input
                      id="acceso-password"
                      name="password"
                      type={verPassword ? "text" : "password"}
                      placeholder="Ingresa tu contraseña"
                      className="w-full rounded-2xl bg-transparent p-4 pr-12 text-sm focus:outline-none"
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
                  className="text-marca-600 transition-colors hover:underline"
                >
                  Recuperar contraseña
                </a>
              </div>

              <button
                type="submit"
                className="animate-element animate-delay-600 w-full rounded-2xl bg-primary py-4 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Ingresar
              </button>
            </form>

            <div className="animate-element animate-delay-700 relative flex items-center justify-center">
              <span className="w-full border-t border-border"></span>
              <span className="absolute bg-background px-4 text-sm text-muted-foreground">
                O
              </span>
            </div>

            <button
              onClick={onSolicitarAcceso}
              className="animate-element animate-delay-800 flex w-full items-center justify-center rounded-2xl border border-border py-4 transition-colors hover:bg-secondary"
            >
              Solicitar acceso
            </button>
          </div>
        </div>
      </section>

      {/* Columna derecha: logo de la marca sobre panel degradado */}
      {heroImageSrc && (
        <section className="relative hidden flex-1 p-4 md:block">
          <div className="animate-slide-right animate-delay-300 absolute inset-4 overflow-hidden rounded-3xl border border-marca-100 bg-gradient-to-br from-marca-50 via-white to-marca-100">
            <Image
              src={heroImageSrc}
              alt="Logo de TeraOcupame"
              fill
              priority
              sizes="(min-width: 768px) 50vw"
              className="object-contain p-10 lg:p-16"
            />
          </div>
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
        </section>
      )}
    </div>
  );
};
