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
  User,
  Users,
} from "lucide-react";

/* Formulario de acceso estilo shadcn, adaptado al proyecto (JSX,
   paleta de marca y textos en español), según el diseño de
   referencia del cliente. La lógica de autenticación no vive aquí:
   llega por props (onSignIn, onResetPassword, onCreateAccount),
   junto con el estado de carga y el error del intento actual. */

/**
 * Testimonio opcional para el panel derecho.
 *
 * @typedef {Object} Testimonial
 * @property {string} avatarSrc Ruta o URL del avatar.
 * @property {string} name      Nombre de la persona.
 * @property {string} handle    Usuario o cargo.
 * @property {string} text      Texto del testimonio.
 */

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
  <div className={`animate-testimonial ${delay} flex w-64 items-start gap-3 rounded-3xl border border-marca-100 bg-white p-5 shadow-lg`}>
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
  onResetPassword,
  onCreateAccount,
  cargando = false,
  error = null,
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
                <label htmlFor="acceso-usuario" className="mb-1.5 block text-sm font-semibold text-foreground">
                  Usuario
                </label>
                <EntradaCristal>
                  <User
                    aria-hidden="true"
                    className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-foreground/60"
                  />
                  <input
                    id="acceso-usuario"
                    name="username"
                    type="text"
                    autoComplete="username"
                    placeholder="Ingresa tu usuario"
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

              {error && (
                <p
                  role="alert"
                  className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={cargando}
                className="animate-element animate-delay-600 flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-marca-700 via-marca-600 to-marca-400 py-4 font-semibold text-white shadow-lg shadow-marca-600/30 transition-[filter] hover:brightness-110 disabled:opacity-70"
              >
                {cargando ? "Ingresando…" : "Ingresar"}
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </form>

            {/* Registro cerrado: las cuentas las crea el administrador
                desde el panel, así que el enlace solo existe si llega
                onCreateAccount. */}
            {onCreateAccount && (
              <p className="animate-element animate-delay-700 text-center text-sm text-muted-foreground">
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
            )}
          </div>
        </div>
      </section>

      {/* Columna derecha: panel blanco con el superhéroe y los
          beneficios de la plataforma (el PNG del cliente trae el
          fondo blanco cocinado, sin transparencia real) */}
      {heroImageSrc && (
        <section className="relative hidden flex-1 p-4 md:block">
          <div className="animate-slide-right animate-delay-300 absolute inset-4 overflow-hidden rounded-3xl border border-marca-100 bg-white">
            {/* Superhéroe de la marca */}
            <Image
              src={heroImageSrc}
              alt="Logo de TeraOcupame"
              width={1234}
              height={1244}
              priority
              className="absolute inset-x-0 bottom-0 mx-auto h-[88%] w-auto max-w-full object-contain object-bottom"
            />

            {/* Beneficios en tarjetas */}
            <ul className="absolute right-6 top-14 hidden flex-col gap-4 xl:flex">
              {BENEFICIOS.map(({ Icono, titulo, detalle }) => (
                <li
                  key={titulo}
                  className="flex items-center gap-3 rounded-2xl border border-marca-100 bg-white py-2.5 pl-3 pr-6 shadow-[0_16px_36px_-20px_rgba(38,50,56,0.4)]"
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
