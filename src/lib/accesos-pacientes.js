import { createHmac, timingSafeEqual } from "node:crypto";
import { FORMULARIOS } from "./formularios.js";

/* Links firmados para pacientes: el profesional genera un enlace por
   formulario; el paciente lo abre sin cuenta y responde. El token es
   JSON en base64url + firma HMAC-SHA256: cualquiera puede leerlo,
   pero nadie puede falsificarlo ni extender su caducidad. No hay
   base de datos: la caducidad se valida en el servidor al usarlo y
   un enlace individual no se puede revocar (caduca solo). */

const DIAS_POR_DEFECTO = 30;

function secretoPorDefecto() {
  /* Clave dedicada si existe; si no, se deriva de la secreta de
     Clerk (nunca llega al cliente). Cambiar el secreto invalida
     todos los links anteriores. */
  return (
    process.env.ACCESO_PACIENTES_SECRETO ??
    process.env.CLERK_SECRET_KEY ??
    null
  );
}

function codificarBase64url(objeto) {
  return Buffer.from(JSON.stringify(objeto), "utf8").toString("base64url");
}

function firmar(cuerpo, secreto) {
  return createHmac("sha256", secreto).update(cuerpo).digest("base64url");
}

/**
 * Crea el token firmado de un acceso de paciente.
 * @param {{
 *   formulario: string,
 *   profesionalId: string,
 *   paciente?: string | null,
 *   profesional?: string | null,
 *   dias?: number,
 *   expiraEn?: Date,
 *   secreto?: string,
 * }} opciones
 * @returns {{ token: string, expira: Date }}
 */
export function crearToken({
  formulario,
  profesionalId,
  paciente = null,
  profesional = null,
  dias = DIAS_POR_DEFECTO,
  expiraEn = null,
  secreto,
}) {
  const clave = secreto ?? secretoPorDefecto();
  if (!clave) {
    throw new Error("Falta el secreto para firmar accesos de pacientes.");
  }
  const expira =
    expiraEn ?? new Date(Date.now() + dias * 24 * 60 * 60 * 1000);
  const cuerpo = codificarBase64url({
    f: formulario,
    p: profesionalId,
    n: paciente ? String(paciente).slice(0, 120) : null,
    r: profesional ? String(profesional).slice(0, 120) : null,
    e: expira.getTime(),
  });
  return { token: `${cuerpo}.${firmar(cuerpo, clave)}`, expira };
}

/**
 * Verifica un token: firma válida, no expirado y formulario conocido.
 * @param {string} token
 * @param {{ secreto?: string, ahora?: Date }} opciones
 * @returns {{ formulario: string, profesionalId: string, paciente: string | null, profesional: string | null, expira: Date } | null}
 */
export function verificarToken(token, { secreto, ahora = new Date() } = {}) {
  const clave = secreto ?? secretoPorDefecto();
  if (!clave || typeof token !== "string") return null;

  const partes = token.split(".");
  if (partes.length !== 2) return null;
  const [cuerpo, firma] = partes;

  let esperada;
  try {
    esperada = firmar(cuerpo, clave);
  } catch {
    return null;
  }
  const recibida = Buffer.from(firma);
  const referencia = Buffer.from(esperada);
  if (recibida.length !== referencia.length || !timingSafeEqual(recibida, referencia)) {
    return null;
  }

  let datos;
  try {
    datos = JSON.parse(Buffer.from(cuerpo, "base64url").toString("utf8"));
  } catch {
    return null;
  }

  const formulario = typeof datos?.f === "string" ? datos.f : null;
  const profesionalId = typeof datos?.p === "string" ? datos.p : null;
  if (!formulario || !profesionalId) return null;
  if (!FORMULARIOS.some((f) => f.href === formulario)) return null;

  const vence = Number(datos?.e);
  if (!Number.isFinite(vence) || ahora.getTime() > vence) return null;

  return {
    formulario,
    profesionalId,
    paciente: typeof datos?.n === "string" && datos.n ? datos.n : null,
    profesional: typeof datos?.r === "string" && datos.r ? datos.r : null,
    expira: new Date(vence),
  };
}
