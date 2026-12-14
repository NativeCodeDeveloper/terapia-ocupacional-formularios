"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { ShieldCheck } from "lucide-react";

/* Listado de cuentas para la sección «Permisos»: usuarios de Clerk
   con su rol y la cantidad de formularios asignados; cada fila
   lleva al editor /dashboard/permisos/[clerkUserId]. */

export default function PanelPermisosLista() {
  const { user } = useUser();
  const [usuarios, setUsuarios] = useState([]);
  const [cargandoLista, setCargandoLista] = useState(true);
  const [errorLista, setErrorLista] = useState("");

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

  return (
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
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] leading-5 text-red-700">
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
                  <th scope="col" className="px-5 py-3.5 font-bold">Formularios asignados</th>
                  <th scope="col" className="px-5 py-3.5 font-bold">
                    <span className="sr-only">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-marca-50">
                {usuarios.map((u) => {
                  const esAdmin = u.rol === "admin";
                  const esYo = u.clerkUserId === user?.id;
                  return (
                    <tr key={u.clerkUserId} className="transition-colors hover:bg-marca-50/50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-marca-900">
                          {[u.nombre, u.apellido].filter(Boolean).join(" ") || "Sin nombre"}
                          {esYo && (
                            <span className="ml-2 rounded-full bg-marca-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-marca-700 ring-1 ring-inset ring-marca-200">
                              Tú
                            </span>
                          )}
                        </p>
                        <p className="mt-0.5 text-xs text-neutral-500">{u.correo ?? "Sin correo"}</p>
                      </td>
                      <td className="px-5 py-4 text-neutral-600">{u.rut ?? "—"}</td>
                      <td className="px-5 py-4">
                        {esAdmin ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800 ring-1 ring-inset ring-amber-200">
                            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                            Administrador · acceso total
                          </span>
                        ) : (
                          <span className="text-neutral-600">
                            {u.formularios.length}{" "}
                            {u.formularios.length === 1 ? "formulario" : "formularios"}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right">
                        {esAdmin || esYo ? (
                          <span className="text-xs text-neutral-400">
                            {esAdmin ? "—" : "Se gestiona con otro administrador"}
                          </span>
                        ) : (
                          <Link
                            href={`/dashboard/permisos/${u.clerkUserId}`}
                            className="inline-flex h-9 items-center rounded-xl border border-marca-200 bg-white px-3.5 text-[13px] font-semibold text-marca-700 transition-colors hover:bg-marca-50"
                          >
                            Configurar permisos
                          </Link>
                        )}
                      </td>
                    </tr>
                  );
                })}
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
  );
}
