import { test } from "node:test";
import assert from "node:assert/strict";
import { crearToken, verificarToken } from "../src/lib/accesos-pacientes.js";

/* Los accesos de pacientes viven en src/lib/accesos-pacientes.js:
   tokens HMAC firmados con caducidad. El secreto se inyecta para no
   depender de variables de entorno en los tests. */

const SECRETO = "secreto-de-prueba";
const OPCIONES = { secreto: SECRETO };

test("un token recién creado se verifica y conserva los datos", () => {
  const { token, expira } = crearToken({
    formulario: "/formulario11",
    profesionalId: "user_abc",
    paciente: "Tomás",
    secreto: SECRETO,
  });
  const leido = verificarToken(token, OPCIONES);
  assert.ok(leido, "el token debería verificar");
  assert.equal(leido.formulario, "/formulario11");
  assert.equal(leido.profesionalId, "user_abc");
  assert.equal(leido.paciente, "Tomás");
  assert.equal(leido.expira.getTime(), expira.getTime());
});

test("un token con la firma alterada no verifica", () => {
  const { token } = crearToken({
    formulario: "/formulario1",
    profesionalId: "user_abc",
    secreto: SECRETO,
  });
  const [cuerpo, firma] = token.split(".");
  const alterada = (firma.slice(0, -1) + (firma.endsWith("A") ? "B" : "A"));
  assert.equal(verificarToken(`${cuerpo}.${alterada}`, OPCIONES), null);
});

test("un token con otro secreto no verifica", () => {
  const { token } = crearToken({
    formulario: "/formulario1",
    profesionalId: "user_abc",
    secreto: SECRETO,
  });
  assert.equal(verificarToken(token, { secreto: "otro-secreto" }), null);
});

test("un token expirado no verifica", () => {
  const { token } = crearToken({
    formulario: "/formulario2",
    profesionalId: "user_abc",
    secreto: SECRETO,
    expiraEn: new Date(Date.now() - 1000),
  });
  assert.equal(verificarToken(token, OPCIONES), null);
});

test("un token con formulario desconocido no verifica", () => {
  const { token } = crearToken({
    formulario: "/formulario999",
    profesionalId: "user_abc",
    secreto: SECRETO,
  });
  assert.equal(verificarToken(token, OPCIONES), null);
});

test("texto que no es un token no verifica", () => {
  assert.equal(verificarToken("", OPCIONES), null);
  assert.equal(verificarToken("basura", OPCIONES), null);
  assert.equal(verificarToken("a.b.c", OPCIONES), null);
});

test("el nombre del profesional viaja en el token y sale intacto", () => {
  const { token } = crearToken({
    formulario: "/formulario9",
    profesionalId: "user_abc",
    paciente: "Tomás",
    profesional: "Camila Rodríguez Vera",
    secreto: SECRETO,
  });
  const leido = verificarToken(token, OPCIONES);
  assert.ok(leido, "el token debería verificar");
  assert.equal(leido.profesional, "Camila Rodríguez Vera");
  assert.equal(leido.paciente, "Tomás");
});

test("sin profesional el token verifica y profesional queda en null", () => {
  const { token } = crearToken({
    formulario: "/formulario1",
    profesionalId: "user_abc",
    secreto: SECRETO,
  });
  const leido = verificarToken(token, OPCIONES);
  assert.ok(leido, "el token debería verificar");
  assert.equal(leido.profesional, null);
});
