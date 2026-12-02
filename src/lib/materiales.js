/* Catálogo de Material Terapia Ocupacional: la única fuente de
   verdad, compartida por la página /material y la grilla de tomos
   del inicio. Las portadas viven en /public/material. */

/* Tienda de Esponsor del cliente. `TIENDA_TO` es la tienda general
   y sirve de respaldo para los materiales que aún no tienen producto
   propio; cada material lleva `tienda` con la URL de su producto. */
export const TIENDA_TO = "https://esponsor.com/teraocupame/shop/";

export const MATERIALES = [
  {
    titulo: "Actividades de 1",
    descripcion: "Adquisición de habilidades básicas y funcionales.",
    portada: "/material/actividades-1.webp",
    tienda: "https://esponsor.com/teraocupame/shop/1CKB8wjB9Rxm54nFDoQNmh",
    actualizado: true,
  },
  {
    titulo: "Actividades de 2",
    descripcion: "Nuevas propuestas para seguir avanzando en el desempeño diario.",
    portada: "/material/actividades-2.webp",
    tienda: "https://esponsor.com/teraocupame/shop/1CKB8wjB9Rxm54nFDoQNmh",
  },
  {
    titulo: "Actividades de 3",
    descripcion: "Actividades de mayor complejidad para continuar la intervención.",
    portada: "/material/actividades-3.webp",
    tienda: "https://esponsor.com/teraocupame/shop/1CKB8wjB9Rxm54nFDoQNmh",
  },
  {
    titulo: "Estimulación cognitiva 1",
    descripcion: "Ejercicios para estimular la atención, la memoria y la orientación.",
    portada: "/material/estimulacion-cognitiva-1.webp",
    tienda: "https://esponsor.com/teraocupame/shop/1CKB9YXLzgz4HixCcTg8Tm",
  },
  {
    titulo: "Estimulación cognitiva 2",
    descripcion: "Segundo nivel de desafíos para el entrenamiento cognitivo.",
    portada: "/material/estimulacion-cognitiva-2.webp",
    tienda: "https://esponsor.com/teraocupame/shop/1CKB9YXLzgz4HixCcTg8Tm",
  },
  {
    titulo: "Estrategias de TO Online",
    descripcion: "Estrategias para atender a distancia con seguridad y calidad.",
    portada: "/material/estrategias-to-online.webp",
    tienda: "https://esponsor.com/teraocupame/shop/1CKBAYAexZfWiUoJV3iHn2",
  },
  {
    titulo: "Evaluación Inicial Infantil",
    descripcion: "Instrumento de valoración inicial para la población infantil.",
    portada: "/material/evaluacion-inicial-infantil.webp",
    tienda: "https://esponsor.com/teraocupame/shop/1CMTNdyC61XMapERwyHskP",
  },
  {
    titulo: "Evaluación Inicial Adolescencia",
    descripcion: "Instrumento de valoración inicial para adolescentes.",
    portada: "/material/evaluacion-inicial-adolescencia.webp",
    tienda: "https://esponsor.com/teraocupame/shop/1CMTNmfUNDJ7XdqhKsVmcx",
  },
  {
    titulo: "Evaluación Inicial Adulto",
    descripcion: "Instrumento de valoración inicial para adultos.",
    portada: "/material/evaluacion-inicial-adulto.webp",
    tienda: "https://esponsor.com/teraocupame/shop/1CMTQUdUWayr4GVEGZqFCg",
  },
  {
    titulo: "Evaluación Inicial Persona Mayor",
    descripcion: "Instrumento de valoración inicial para personas mayores.",
    portada: "/material/evaluacion-inicial-persona-mayor.webp",
    tienda: "https://esponsor.com/teraocupame/shop/1CMTQc3zn1vk3B3XQ2zgZV",
  },
  {
    titulo: "Manual de ergoterapias",
    descripcion: "El uso terapéutico de las actividades cotidianas y del entorno.",
    portada: "/material/manual-ergoterapias.webp",
    tienda: "https://esponsor.com/teraocupame/shop/1CKBA4C2ut9CjS6nYz6uVm",
  },
  {
    titulo: "Manual de objetivos",
    descripcion: "Redacción de objetivos terapéuticos claros y medibles.",
    portada: "/material/manual-objetivos.webp",
    tienda: "https://esponsor.com/teraocupame/shop/1CedHrp9TdVu5CsyMR5227",
  },
  {
    titulo: "Manual de órtesis",
    descripcion: "Diseño y confección de férulas y órtesis paso a paso.",
    portada: "/material/manual-ortesis.webp",
    tienda: "https://esponsor.com/teraocupame/shop/1CVyYc17xfwEUMiFgbV2j3",
  },
  {
    titulo: "Patologías asociadas a TO",
    descripcion: "Revisión de las patologías más frecuentes en la práctica.",
    portada: "/material/patologias-asociadas-to.webp",
    tienda: "https://esponsor.com/teraocupame/shop/1CKB9oqrvaVjsduJYbdhUF",
  },
  {
    titulo: "Pautas de TO",
    descripcion: "Pautas de intervención listas para aplicar en la práctica diaria.",
    portada: "/material/pautas-to.webp",
    tienda: "https://esponsor.com/teraocupame/shop/1CMLBKiahT5mfogJTDjHPv",
  },
  {
    titulo: "Talleres grupales",
    descripcion: "Dinámicas y talleres listos para el trabajo grupal.",
    portada: "/material/talleres-grupales.webp",
    tienda: "https://esponsor.com/teraocupame/shop/1CKBA4C2ut9CjS6nYz6uVm",
  },
  {
    titulo: "Ya soy TO y ahora, ¿qué hago?",
    descripcion: "Orientación clara para iniciar tu ejercicio profesional.",
    portada: "/material/ya-soy-to.webp",
    tienda: "https://esponsor.com/teraocupame/shop/1CK9X9wouFayJUwbohXu8p",
  },
  {
    titulo: "Selectividad alimentaria",
    descripcion: "Herramientas para transformar la hora de comer en familia.",
    portada: "/material/selectividad-alimentaria.webp",
    tienda: "https://esponsor.com/teraocupame/shop/1CT3BSa1fHi26URwJDVgJt",
  },
  {
    titulo: "Manejo del dinero",
    descripcion: "Actividades para el manejo del dinero con fines instrumentales.",
    portada: "/material/manejo-del-dinero.webp",
    tienda: "https://esponsor.com/teraocupame/shop/1Caxsm8DxGuHu5zcjrw7m2",
  },
  /* Sin portada ni producto propio todavía: enlaza a la tienda
     general y muestra el recuadro provisional. */
  { titulo: "TBA: ACE-R RUDAS" },
];
