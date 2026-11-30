/* Usuarios de ejemplo del panel de administración: mientras no
   exista servidor de autenticación, la autorización se gestiona solo
   en el navegador (localStorage) y esta lista sirve de punto de
   partida. Los datos son ficticios. */
export const CLAVE_ALMACEN_USUARIOS = "panel-to-usuarios";

export const USUARIOS_DEMO = [
  {
    id: "u1",
    nombre: "Camila Rodríguez Vera",
    correo: "camila.rodriguez@correo.cl",
    rut: "15.284.392-6",
    rol: "Terapeuta ocupacional",
    solicitud: "28-11-2026",
    estado: "pendiente",
  },
  {
    id: "u2",
    nombre: "Javier Salas Muñoz",
    correo: "javiera.salas@correo.cl",
    rut: "13.905.441-2",
    rol: "Evaluador",
    solicitud: "27-11-2026",
    estado: "pendiente",
  },
  {
    id: "u3",
    nombre: "Ignacia Vargas Soto",
    correo: "ignacia.vargas@correo.cl",
    rut: "17.652.803-K",
    rol: "Terapeuta ocupacional",
    solicitud: "29-11-2026",
    estado: "pendiente",
  },
  {
    id: "u4",
    nombre: "Daniela Fuentes Rojas",
    correo: "daniela.fuentes@correo.cl",
    rut: "12.478.220-5",
    rol: "Terapeuta ocupacional",
    solicitud: "12-11-2026",
    estado: "autorizado",
  },
  {
    id: "u5",
    nombre: "Andrés Peña Cárdenas",
    correo: "andres.pena@correo.cl",
    rut: "14.230.957-8",
    rol: "Terapeuta ocupacional",
    solicitud: "05-11-2026",
    estado: "autorizado",
  },
  {
    id: "u6",
    nombre: "Marcela Ordóñez Riquelme",
    correo: "marcela.ordonez@correo.cl",
    rut: "11.906.374-4",
    rol: "Evaluador",
    solicitud: "30-10-2026",
    estado: "autorizado",
  },
  {
    id: "u7",
    nombre: "Rodrigo Herrera Lagos",
    correo: "rodrigo.herrera@correo.cl",
    rut: "10.512.689-9",
    rol: "Administrador",
    solicitud: "18-09-2026",
    estado: "autorizado",
  },
  {
    id: "u8",
    nombre: "Felipe Castro Pinto",
    correo: "felipe.castro@correo.cl",
    rut: "16.874.015-3",
    rol: "Evaluador",
    solicitud: "22-10-2026",
    estado: "bloqueado",
  },
];
