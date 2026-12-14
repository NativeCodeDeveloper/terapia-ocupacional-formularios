"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import SelectorPermisosFormularios from "./SelectorPermisosFormularios";

/* Creación de usuarios en Clerk: formulario (nombre, apellido, RUT,
   correo y contraseña) + checklist de formularios a los que tendrá
   acceso + recuadro con el objeto resultante + tabla con los
   usuarios existentes. El alta es una sola acción: primero se crea
   la cuenta y, si hay casillas marcadas, se le asignan sus
   formularios vía PUT /api/usuarios/[id]/permisos. */

const CLASE_CAMPO =
  "h-10 w-full rounded-xl border border-marca-100 bg-white px-3 text-[13px] text-neutral-800 placeholder:text-neutral-400 focus:border-marca-400 focus:outline-none focus:ring-2 focus:ring-marca-400/25";

const ESTILO_ERROR_CAMPO =
  "border-red-300 focus:border-red-400 focus:ring-red-400/25";

function ErrorCampo({ mensaje }) {
  if (!mensaje) return null;
  return <p className="mt-1 text-xs font-medium text-red-600">{mensaje}</p>;
}

function Campo({ label, name, type = "text", placeholder, valor, error, ayuda, ...resto }) {
  /* El ojito solo aplica a campos de contraseña: alterna entre
     ocultar y ver lo escrito. */
  const [visible, setVisible] = useState(false);
  const esPassword = type === "password";

  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-semibold text-marca-800">{label}</span>
      <div className="relative">
        <input
          {...resto}
          name={name}
          type={esPassword && visible ? "text" : type}
          value={valor}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          className={cn(CLASE_CAMPO, esPassword && "pr-11", error && ESTILO_ERROR_CAMPO)}
        />
        {esPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
            aria-pressed={visible}
            className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:text-marca-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-marca-500"
          >
            {visible ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>
      {ayuda && <span className="mt-1 block text-[11px] leading-4 text-neutral-500">{ayuda}</span>}
      <ErrorCampo mensaje={error} />
    </label>
  );
}

export default function PanelUsuarios() {
  const [formulario, setFormulario] = useState({
    nombre: "",
    apellido: "",
    rut: "",
    correo: "",
    contrasena: "",
  });
  const [marcados, setMarcados] = useState(() => new Set());
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [avisoPermisos, setAvisoPermisos] = useState("");
  const [usuarioCreado, setUsuarioCreado] = useState(null);
  const [copiado, setCopiado] = useState(false);
  const [usuarios, setUsuarios] = useState([]);
  const [cargandoLista, setCargandoLista] = useState(true);
  const [errorLista, setErrorLista] = useState("");

  /* El setState vive solo dentro de los callbacks de la promesa:
     nada se ejecuta de forma síncrona al montar el panel. */
  const cargarUsuarios = useCallback(() => {
    fetch("/api/usuarios")
      .then((respuesta) => {
        if (!respuesta.ok) throw new Error("respuesta no ok");
        return respuesta.json();
      })
      .then((datos) => {
        setUsuarios(datos.usuarios ?? []);
        setErrorLista("");
      })
      .catch(() => {
        setErrorLista("No se pudo cargar la lista de usuarios de Clerk.");
      })
      .finally(() => {
        setCargandoLista(false);
      });
  }, []);

  useEffect(() => {
    cargarUsuarios();
  }, [cargarUsuarios]);

  const alCambiar = (evento) => {
    const { name, value } = evento.target;
    setFormulario((actual) => ({ ...actual, [name]: value }));
    setErrores((actual) =>
      actual[name] || actual.general
        ? { ...actual, [name]: undefined, general: undefined }
        : actual,
    );
  };

  const alCrear = async (evento) => {
    evento.preventDefault();
    setEnviando(true);
    setErrores({});
    setCopiado(false);
    setAvisoPermisos("");
    try {
      const respuesta = await fetch("/api/usuarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formulario),
      });
      const datos = await respuesta.json().catch(() => ({}));
      if (!respuesta.ok) {
        setErrores(datos.errores ?? { general: "No se pudo crear el usuario." });
        return;
      }

      let creado = datos.usuario;

      /* Alta en un paso: si hay casillas marcadas, se asignan a la
         cuenta recién creada. Si esto falla, la cuenta ya existe:
         se avisa en vez de deshacer. */
      if (marcados.size > 0) {
        const respuestaPermisos = await fetch(`/api/usuarios/${creado.clerkUserId}/permisos`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ formularios: Array.from(marcados) }),
        });
        if (respuestaPermisos.ok) {
          const datosPermisos = await respuestaPermisos.json().catch(() => ({}));
          creado = datosPermisos.usuario ?? creado;
        } else {
          setAvisoPermisos(
            "La cuenta se creó, pero no se pudieron guardar los formularios. Asígnale acceso en la sección Permisos.",
          );
        }
      }

      setUsuarioCreado(creado);
      setFormulario({ nombre: "", apellido: "", rut: "", correo: "", contrasena: "" });
      setMarcados(new Set());
      cargarUsuarios();
    } catch {
      setErrores({ general: "No se pudo conectar con el servidor. Intenta de nuevo." });
    } finally {
      setEnviando(false);
    }
  };

  const alCopiar = async () => {
    if (!usuarioCreado) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(usuarioCreado, null, 2));
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2000);
    } catch {
      /* Portapapeles no disponible en este contexto. */
    }
  };

  return (
    <div className="space-y-8">
      {/* Crear usuario */}
      <section className="rounded-2xl border border-marca-100 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.06)] sm:p-6">
        <h2 className="text-[15px] font-bold tracking-tight text-marca-900">
          Crear usuario en Clerk
        </h2>
        <p className="mt-1 text-[13px] leading-5 text-neutral-600">
          La persona accede con su correo y la contraseña que definas aquí.
          El correo queda verificado, así que puede entrar de inmediato.
        </p>

        {errores.general && (
          <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] leading-5 text-red-700">
            {errores.general}
          </p>
        )}

        <form onSubmit={alCrear} className="mt-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo
              label="Nombre"
              name="nombre"
              placeholder="Ej: Camila"
              valor={formulario.nombre}
              error={errores.nombre}
              onChange={alCambiar}
              autoComplete="given-name"
            />
            <Campo
              label="Apellido"
              name="apellido"
              placeholder="Ej: Rojas"
              valor={formulario.apellido}
              error={errores.apellido}
              onChange={alCambiar}
              autoComplete="family-name"
            />
            <Campo
              label="RUT"
              name="rut"
              placeholder="Ej: 12.345.678-9"
              valor={formulario.rut}
              error={errores.rut}
              onChange={alCambiar}
              autoComplete="off"
            />
            <Campo
              label="Correo electrónico"
              name="correo"
              type="email"
              placeholder="nombre@correo.cl"
              valor={formulario.correo}
              error={errores.correo}
              onChange={alCambiar}
              autoComplete="email"
            />
            <Campo
              label="Contraseña"
              name="contrasena"
              type="password"
              placeholder="Mínimo 15 caracteres"
              valor={formulario.contrasena}
              error={errores.contrasena}
              ayuda="Mínimo 15 caracteres (política de Clerk de esta instancia)."
              onChange={alCambiar}
              autoComplete="new-password"
            />
          </div>

          {/* Checklist de formularios de la cuenta nueva */}
          <section className="mt-6 rounded-2xl border border-marca-100 bg-marca-50/30 p-4 sm:p-5">
            <h3 className="text-[13px] font-bold text-marca-900">
              Formularios a los que tendrá acceso
            </h3>
            <p className="mt-1 text-xs leading-5 text-neutral-600">
              Marca los instrumentos que podrá abrir esta persona. Puede
              quedar vacío: la cuenta se crea igual y el acceso se asigna
              después en Permisos.
            </p>
            {avisoPermisos && (
              <p role="status" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] leading-5 text-amber-800">
                {avisoPermisos}
              </p>
            )}
            <div className="mt-4">
              <SelectorPermisosFormularios
                marcados={marcados}
                alCambiar={setMarcados}
                prefijoId="nuevo-usuario"
              />
            </div>
          </section>

          <div className="mt-5 flex justify-end">
            <button
              type="submit"
              disabled={enviando}
              className="inline-flex h-10 w-full items-center justify-center rounded-xl bg-marca-600 px-4 text-[13px] font-semibold text-white shadow-sm shadow-marca-600/25 transition-colors hover:bg-marca-700 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:px-6"
            >
              {enviando ? "Creando…" : "Crear usuario"}
            </button>
          </div>
        </form>

        {/* Objeto resultante, tal como se acordó: nombre, apellido,
            rut, correo y clerkUserId (+ rol y formularios); listo para
            copiar y guardar en el backend. */}
        {usuarioCreado && (
          <div className="mt-6 rounded-2xl bg-neutral-900 p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-neutral-400">
                Usuario creado
              </p>
              <button
                type="button"
                onClick={alCopiar}
                className={cn(
                  "inline-flex h-8 items-center rounded-lg px-3 text-xs font-semibold transition-colors",
                  copiado
                    ? "bg-emerald-500/15 text-emerald-300"
                    : "bg-white/10 text-neutral-200 hover:bg-white/20",
                )}
              >
                {copiado ? "Copiado ✓" : "Copiar objeto"}
              </button>
            </div>
            <pre className="overflow-x-auto text-[12px] leading-5 text-emerald-200">
              {JSON.stringify(usuarioCreado, null, 2)}
            </pre>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
              <p className="text-xs text-neutral-400">
                {usuarioCreado.formularios?.length
                  ? `${usuarioCreado.formularios.length} formulario${usuarioCreado.formularios.length === 1 ? "" : "s"} asignado${usuarioCreado.formularios.length === 1 ? "" : "s"}`
                  : "Sin formularios asignados todavía"}
              </p>
              <Link
                href={`/dashboard/permisos/${usuarioCreado.clerkUserId}`}
                className="text-xs font-semibold text-emerald-300 transition-colors hover:text-emerald-200"
              >
                Editar sus permisos →
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* Usuarios existentes en Clerk */}
      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-[15px] font-bold tracking-tight text-marca-900">
            Usuarios en Clerk
          </h2>
          <p className="text-[13px] text-neutral-500">
            {cargandoLista ? "Cargando…" : `${usuarios.length} usuarios`}
          </p>
        </div>

        {errorLista && (
          <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] leading-5 text-red-700">
            {errorLista}
          </p>
        )}

        {!cargandoLista && !errorLista && usuarios.length > 0 ? (
          <div className="overflow-hidden rounded-2xl border border-marca-100 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.06)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-marca-50/70 text-[11px] uppercase tracking-wider text-marca-800/60">
                  <tr>
                    <th scope="col" className="px-5 py-3.5 font-bold">Usuario</th>
                    <th scope="col" className="px-5 py-3.5 font-bold">RUT</th>
                    <th scope="col" className="px-5 py-3.5 font-bold">clerkUserId</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-marca-50">
                  {usuarios.map((u) => (
                    <tr key={u.clerkUserId} className="transition-colors hover:bg-marca-50/50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-marca-900">
                          {[u.nombre, u.apellido].filter(Boolean).join(" ") || "Sin nombre"}
                        </p>
                        <p className="mt-0.5 text-xs text-neutral-500">{u.correo ?? "Sin correo"}</p>
                      </td>
                      <td className="px-5 py-4 text-neutral-600">{u.rut ?? "—"}</td>
                      <td className="px-5 py-4">
                        <code className="rounded-md bg-neutral-100 px-1.5 py-0.5 text-xs text-neutral-600">
                          {u.clerkUserId}
                        </code>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          !cargandoLista &&
          !errorLista && (
            <p className="rounded-2xl border border-dashed border-marca-200 bg-white px-5 py-10 text-center text-sm text-neutral-500">
              Todavía no hay usuarios creados en Clerk.
            </p>
          )
        )}
      </section>
    </div>
  );
}
