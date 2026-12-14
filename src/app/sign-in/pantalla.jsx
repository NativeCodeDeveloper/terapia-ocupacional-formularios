"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth, useClerk } from "@clerk/nextjs";
import {
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
  User,
} from "lucide-react";
import { SignInPage } from "@/components/ui/sign-in";

/* Vista de acceso con el diseño original del cliente (SignInPage),
   conectada a Clerk mediante useSignIn(): ingreso con usuario y
   contraseña (sin correo), y recuperación de contraseña con código
   enviado al correo de la cuenta (estrategia
   reset_password_email_code). Al completar cualquiera de los dos
   flujos la sesión queda activa y el usuario continúa a /dashboard
   o a la ruta de retorno de la URL. */

const DESTINO_DEFAULT = "/dashboard";
const HERO = "/images/logo-teraocupame-superheroe.png";

/* Campo con ícono al margen y alternador de visibilidad para las
   contraseñas, con el mismo estilo de cristal del formulario
   original; lo usa solo el flujo de recuperación. */
function CampoRecuperar({
  id,
  etiqueta,
  name,
  tipo = "text",
  placeholder,
  Icono,
  autoComplete,
  valor,
  alCambiar,
}) {
  const [ver, setVer] = useState(false);
  const esPassword = tipo === "password";
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-foreground">
        {etiqueta}
      </label>
      <div className="relative rounded-2xl border border-border bg-foreground/5 backdrop-blur-sm transition-colors focus-within:border-marca-400/70 focus-within:bg-marca-500/10">
        <Icono
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-foreground/60"
        />
        <input
          id={id}
          name={name}
          type={esPassword && ver ? "text" : tipo}
          placeholder={placeholder}
          value={valor}
          onChange={(evento) => alCambiar(evento.target.value)}
          autoComplete={autoComplete}
          className={`w-full rounded-2xl bg-transparent py-4 pl-12 text-sm focus:outline-none ${
            esPassword ? "pr-12" : "pr-4"
          }`}
        />
        {esPassword && (
          <button
            type="button"
            onClick={() => setVer(!ver)}
            aria-label={ver ? "Ocultar contraseña" : "Mostrar contraseña"}
            className="absolute inset-y-0 right-3 flex items-center"
          >
            {ver ? (
              <EyeOff className="h-5 w-5 text-muted-foreground transition-colors hover:text-foreground" />
            ) : (
              <Eye className="h-5 w-5 text-muted-foreground transition-colors hover:text-foreground" />
            )}
          </button>
        )}
      </div>
    </div>
  );
}

/* Aviso de error con el mismo radio y tono del formulario. */
function Alerta({ children }) {
  return (
    <p
      role="alert"
      className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
    >
      {children}
    </p>
  );
}

export default function PantallaAcceso() {
  /* Se usa el recurso clásico clerk.client.signIn a través de
     useClerk(): el hook useSignIn() de Clerk v7 devuelve un
     envoltorio por señales cuyo create() no expone status ni
     errores de forma confiable; el recurso del cliente sí responde
     con { status, createdSessionId } como siempre. */
  const clerk = useClerk();
  const router = useRouter();
  const parametros = useSearchParams();
  const { isLoaded, isSignedIn } = useAuth();

  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);

  /* Recuperación de contraseña: paso 1 usuario, paso 2 código y
     nueva contraseña. */
  const [enRecuperacion, setEnRecuperacion] = useState(false);
  const [pasoCodigo, setPasoCodigo] = useState(false);
  const [usuarioRecuperar, setUsuarioRecuperar] = useState("");
  const [codigo, setCodigo] = useState("");
  const [nuevaPassword, setNuevaPassword] = useState("");

  /* Ruta de continuación: acepta la relativa que envía Clerk y las
     URL absolutas del mismo origen (redirect_url llega absoluta
     cuando auth.protect() redirige desde el middleware). */
  const destino = useCallback(() => {
    const retorno = parametros.get("redirect_url");
    if (!retorno) return DESTINO_DEFAULT;
    if (retorno.startsWith("/") && !retorno.startsWith("//")) return retorno;
    try {
      const url = new URL(retorno);
      if (url.origin === window.location.origin) {
        return `${url.pathname}${url.search}`;
      }
    } catch {
      /* no es una URL válida: se usa el destino por defecto */
    }
    return DESTINO_DEFAULT;
  }, [parametros]);

  /* Con una sesión ya activa (un ingreso anterior que no llegó a
     redirigir, o volver a /sign-in con la sesión viva) el formulario
     no sirve: signIn.create() rechaza con «You're already signed in».
     En ese caso se continúa directo al destino en vez de mostrar el
     error. */
  useEffect(() => {
    if (isLoaded && isSignedIn) {
      router.replace(destino());
    }
  }, [isLoaded, isSignedIn, destino, router]);

  const primerError = (err) =>
    err?.errors?.[0]?.longMessage ??
    err?.errors?.[0]?.message ??
    err?.longMessage ??
    err?.message ??
    "Ocurrió un error inesperado. Intenta nuevamente.";

  /* Ingreso con usuario y contraseña según el flujo documentado de
     Clerk para formularios personalizados; el nombre de usuario es
     el identificador de la cuenta. */
  const alIngresar = async (evento) => {
    evento.preventDefault();
    if (isSignedIn) {
      router.replace(destino());
      return;
    }
    const recurso = clerk.client?.signIn;
    if (!recurso) return;
    const { username, password } = Object.fromEntries(
      new FormData(evento.currentTarget).entries(),
    );
    setCargando(true);
    setError(null);
    try {
      /* La contraseña viaja con strategy: «password»; sin ese campo
         el flujo queda esperando el primer factor y nunca completa. */
      const resultado = await recurso.create({
        strategy: "password",
        identifier: String(username).trim(),
        password: String(password),
      });
      if (resultado.status === "complete") {
        await clerk.setActive({ session: resultado.createdSessionId });
        router.push(destino());
      } else {
        setError(
          `No pudimos completar el ingreso (estado: ${resultado.status ?? "desconocido"}). Revisa tus datos e intenta nuevamente.`,
        );
      }
    } catch (err) {
      /* Carrera: la sesión se activó a mitad del envío del formulario
         y el rechazo «already signed in» equivale a éxito. */
      if (/already signed in/i.test(primerError(err))) {
        router.replace(destino());
      } else {
        setError(primerError(err));
      }
    } finally {
      setCargando(false);
    }
  };

  /* Paso 1 de recuperación: identifica la cuenta por su usuario y
     envía el código al correo asociado a esa cuenta. */
  const alEnviarCodigo = async (evento) => {
    evento.preventDefault();
    const recurso = clerk.client?.signIn;
    if (!recurso) return;
    setCargando(true);
    setError(null);
    try {
      const { supportedFirstFactors } = await recurso.create({
        identifier: usuarioRecuperar.trim(),
      });
      const factor = supportedFirstFactors?.find(
        (f) => f.strategy === "reset_password_email_code",
      );
      if (!factor) throw new Error("sin_factor");
      await recurso.prepareFirstFactor({
        strategy: "reset_password_email_code",
        emailId: factor.emailId,
      });
      setPasoCodigo(true);
    } catch {
      setError(
        "No pudimos enviar el código a ese usuario. Verifícalo e intenta nuevamente.",
      );
    } finally {
      setCargando(false);
    }
  };

  /* Paso 2 de recuperación: valida el código, define la nueva
     contraseña y deja la sesión activa. */
  const alRestablecer = async (evento) => {
    evento.preventDefault();
    const recurso = clerk.client?.signIn;
    if (!recurso) return;
    setCargando(true);
    setError(null);
    try {
      const resultado = await recurso.attemptFirstFactor({
        strategy: "reset_password_email_code",
        code: codigo.trim(),
        password: nuevaPassword,
      });
      if (resultado.status === "complete") {
        await clerk.setActive({ session: resultado.createdSessionId });
        router.push(destino());
      } else {
        setError("El código no es válido o expiró. Solicita uno nuevo.");
      }
    } catch (err) {
      setError(primerError(err));
    } finally {
      setCargando(false);
    }
  };

  const alVolverAlIngreso = () => {
    setError(null);
    setPasoCodigo(false);
    setEnRecuperacion(false);
  };

  /* Flujo de recuperación: mismo marco visual (columna izquierda con
     el formulario y panel derecho con el superhéroe). */
  if (enRecuperacion) {
    return (
      <div className="relative bg-background text-foreground">
        <Link
          href="/"
          className="absolute left-5 top-5 z-10 text-[13px] font-semibold text-marca-800 transition-colors hover:text-marca-600"
        >
          ← Volver al sitio
        </Link>
        <div className="flex h-[100dvh] w-[100dvw] flex-col font-sans md:flex-row">
          <section className="flex flex-1 items-center justify-center p-8">
            <div className="w-full max-w-md">
              <div className="flex flex-col gap-6">
                <h1 className="animate-element animate-delay-100 text-4xl font-semibold leading-tight md:text-5xl">
                  <span className="block font-semibold text-foreground">
                    Recupera tu
                  </span>
                  <span className="block text-marca-600">acceso</span>
                </h1>
                <p className="animate-element animate-delay-200 text-muted-foreground">
                  {pasoCodigo
                    ? "Ingresa el código que enviamos al correo asociado a tu cuenta y define tu nueva contraseña."
                    : "Buscaremos tu cuenta y te enviaremos un código al correo asociado para definir una nueva contraseña."}
                </p>

                {!pasoCodigo ? (
                  <form className="space-y-5" onSubmit={alEnviarCodigo}>
                    <div className="animate-element animate-delay-300">
                      <CampoRecuperar
                        id="recuperar-usuario"
                        etiqueta="Usuario"
                        name="username"
                        tipo="text"
                        placeholder="Ingresa tu usuario"
                        Icono={User}
                        autoComplete="username"
                        valor={usuarioRecuperar}
                        alCambiar={setUsuarioRecuperar}
                      />
                    </div>
                    {error && <Alerta>{error}</Alerta>}
                    <button
                      type="submit"
                      disabled={cargando}
                      className="animate-element animate-delay-600 flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-marca-700 via-marca-600 to-marca-400 py-4 font-semibold text-white shadow-lg shadow-marca-600/30 transition-[filter] hover:brightness-110 disabled:opacity-70"
                    >
                      {cargando ? "Enviando código…" : "Enviar código"}
                      <ArrowRight className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </form>
                ) : (
                  <form className="space-y-5" onSubmit={alRestablecer}>
                    <div className="animate-element animate-delay-300">
                      <CampoRecuperar
                        id="recuperar-codigo"
                        etiqueta="Código de verificación"
                        name="code"
                        placeholder="Ingresa el código del correo"
                        Icono={ShieldCheck}
                        valor={codigo}
                        alCambiar={setCodigo}
                      />
                    </div>
                    <div className="animate-element animate-delay-400">
                      <CampoRecuperar
                        id="recuperar-password"
                        etiqueta="Nueva contraseña"
                        name="password"
                        tipo="password"
                        placeholder="Define tu nueva contraseña"
                        Icono={KeyRound}
                        autoComplete="new-password"
                        valor={nuevaPassword}
                        alCambiar={setNuevaPassword}
                      />
                    </div>
                    {error && <Alerta>{error}</Alerta>}
                    <button
                      type="submit"
                      disabled={cargando}
                      className="animate-element animate-delay-600 flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-marca-700 via-marca-600 to-marca-400 py-4 font-semibold text-white shadow-lg shadow-marca-600/30 transition-[filter] hover:brightness-110 disabled:opacity-70"
                    >
                      {cargando ? "Restableciendo…" : "Restablecer e ingresar"}
                      <ArrowRight className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </form>
                )}

                <p className="animate-element animate-delay-700 text-center text-sm text-muted-foreground">
                  <button
                    type="button"
                    onClick={alVolverAlIngreso}
                    className="font-semibold text-marca-600 transition-colors hover:underline"
                  >
                    Volver a ingresar
                  </button>
                </p>
              </div>
            </div>
          </section>

          {/* Panel derecho con el superhéroe, igual que en el ingreso */}
          <section className="relative hidden flex-1 p-4 md:block">
            <div className="animate-slide-right animate-delay-300 absolute inset-4 overflow-hidden rounded-3xl border border-marca-100 bg-white">
              <Image
                src={HERO}
                alt="Logo de TeraOcupame"
                width={1234}
                height={1244}
                priority
                className="absolute inset-x-0 bottom-0 mx-auto h-[88%] w-auto max-w-full object-contain object-bottom"
              />
            </div>
          </section>
        </div>
      </div>
    );
  }

  /* Ingreso normal con el diseño original intacto. */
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
          <>
            <span className="block font-semibold text-foreground">Bienvenido a</span>
            <span className="block text-marca-600">TeraOcupame</span>
          </>
        }
        description="Plataforma de evaluaciones y seguimiento terapéutico."
        heroImageSrc={HERO}
        onSignIn={alIngresar}
        onResetPassword={() => {
          setError(null);
          setEnRecuperacion(true);
        }}
        /* Sin onCreateAccount: el registro está cerrado y las cuentas
           las crea el administrador desde el panel. */
        cargando={cargando}
        error={error}
      />
    </div>
  );
}
