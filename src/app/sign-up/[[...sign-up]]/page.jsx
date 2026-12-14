import { redirect } from "next/navigation";

export const metadata = {
  title: "Crear cuenta · Teraocupame.cl",
};

/* Registro cerrado: las cuentas las crea el administrador desde el
   panel (/dashboard/usuarios) con contraseña incluida. Cualquier
   visita a /sign-up vuelve al ingreso. */
export default function SignUpPage() {
  redirect("/sign-in");
}
