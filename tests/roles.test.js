import { test } from "node:test";
import assert from "node:assert/strict";
import {
  esRolAdmin,
  formulariosPermitidos,
  puedeAccederFormulario,
} from "../src/lib/roles.js";

/* El rol y los permisos viven en el publicMetadata de Clerk
   (src/lib/roles.js): rol "admin" = acceso implícito a todo; el
   resto depende de la lista de hrefs en metadata.formularios. */

test("sin metadata no hay admin ni formularios permitidos", () => {
  assert.equal(esRolAdmin(undefined), false);
  assert.equal(esRolAdmin(null), false);
  assert.deepEqual(formulariosPermitidos(undefined), []);
  assert.deepEqual(formulariosPermitidos(null), []);
  assert.equal(puedeAccederFormulario(undefined, "/formulario1"), false);
});

test("el rol admin da acceso implícito aunque no tenga lista", () => {
  const metadata = { rol: "admin" };
  assert.equal(esRolAdmin(metadata), true);
  assert.equal(puedeAccederFormulario(metadata, "/formulario5"), true);
  assert.equal(puedeAccederFormulario({ rol: "admin", formularios: [] }, "/formulario5"), true);
});

test("un rol distinto de admin no es admin", () => {
  assert.equal(esRolAdmin({ rol: "usuario" }), false);
  assert.equal(esRolAdmin({ rol: "ADMIN" }), false);
  assert.equal(esRolAdmin({ rol: "" }), false);
  assert.equal(esRolAdmin({}), false);
});

test("formulariosPermitidos sanitiza metadata corrupta", () => {
  assert.deepEqual(formulariosPermitidos({ formularios: "texto" }), []);
  assert.deepEqual(formulariosPermitidos({ formularios: { a: 1 } }), []);
  assert.deepEqual(
    formulariosPermitidos({ formularios: ["/formulario1", 2, null, "/formulario2"] }),
    ["/formulario1", "/formulario2"],
  );
  assert.deepEqual(
    formulariosPermitidos({ formularios: ["/formulario1", "/formulario1"] }),
    ["/formulario1"],
  );
});

test("puedeAccederFormulario respeta la lista del usuario", () => {
  const metadata = { formularios: ["/formulario1", "/formulario10"] };
  assert.equal(puedeAccederFormulario(metadata, "/formulario1"), true);
  assert.equal(puedeAccederFormulario(metadata, "/formulario10"), true);
  assert.equal(puedeAccederFormulario(metadata, "/formulario2"), false);
});

test("un href viejo en la lista no abre formularios inexistentes", () => {
  const metadata = { formularios: ["/formulario99"] };
  assert.equal(puedeAccederFormulario(metadata, "/formulario99"), true);
  /* No rompe nada: solo no coincide con ninguna ruta real. */
  assert.equal(puedeAccederFormulario(metadata, "/formulario1"), false);
});
