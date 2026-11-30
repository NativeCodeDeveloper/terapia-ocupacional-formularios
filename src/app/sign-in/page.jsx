import PantallaAcceso from "./pantalla";

export const metadata = {
  title: "Ingresar · Teraocupame.cl",
  description: "Accede con tu cuenta al panel de TeraOcupame.",
};

/* Ruta pública de acceso. La autenticación se conectará más
   tarde; por ahora el formulario no envía nada. */
export default function SignInRoute() {
  return <PantallaAcceso />;
}
