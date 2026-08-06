import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  PERMISOS,
  ROLES,
  esRol,
  permisosDeRol,
  rolTienePermiso,
} from "@/lib/admin/permisos";

describe("permisos por rol", () => {
  it("el administrador tiene todos los permisos", () => {
    assert.equal(permisosDeRol("ADMINISTRADOR").length, PERMISOS.length);
  });

  it("un rol desconocido no recibe ningun permiso", () => {
    // Ante un valor inesperado en la base conviene negar, no conceder de mas.
    assert.deepEqual(permisosDeRol("SUPERUSUARIO"), []);
    assert.deepEqual(permisosDeRol(""), []);
    assert.equal(rolTienePermiso("ROL_QUE_NO_EXISTE", "noticias.eliminar"), false);
  });

  it("el periodista escribe y edita pero no publica ni elimina", () => {
    assert.equal(rolTienePermiso("PERIODISTA", "noticias.crear"), true);
    assert.equal(rolTienePermiso("PERIODISTA", "noticias.editar"), true);
    assert.equal(rolTienePermiso("PERIODISTA", "noticias.publicar"), false);
    assert.equal(rolTienePermiso("PERIODISTA", "noticias.eliminar"), false);
  });

  it("el cargador de estadisticas no toca el contenido editorial", () => {
    assert.equal(rolTienePermiso("CARGADOR_ESTADISTICAS", "partidos.crear"), true);
    assert.equal(rolTienePermiso("CARGADOR_ESTADISTICAS", "jugadores.crear"), true);
    assert.equal(rolTienePermiso("CARGADOR_ESTADISTICAS", "noticias.crear"), false);
    assert.equal(rolTienePermiso("CARGADOR_ESTADISTICAS", "noticias.publicar"), false);
  });

  it("el editor publica pero no ejecuta sincronizaciones", () => {
    assert.equal(rolTienePermiso("EDITOR", "noticias.publicar"), true);
    assert.equal(rolTienePermiso("EDITOR", "noticias.eliminar"), true);
    // Consumir la cuota diaria de la API es una decision operativa, no editorial.
    assert.equal(rolTienePermiso("EDITOR", "integracion.ejecutar"), false);
  });

  it("solo el administrador ejecuta sincronizaciones y gestiona usuarios", () => {
    for (const rol of ROLES) {
      const esperado = rol === "ADMINISTRADOR";
      assert.equal(rolTienePermiso(rol, "integracion.ejecutar"), esperado, rol);
      assert.equal(rolTienePermiso(rol, "usuarios.gestionar"), esperado, rol);
    }
  });

  it("ningun rol declara un permiso inexistente", () => {
    for (const rol of ROLES) {
      for (const permiso of permisosDeRol(rol)) {
        assert.ok(PERMISOS.includes(permiso), `${rol} declara ${permiso}`);
      }
    }
  });

  it("esRol reconoce solo los roles declarados", () => {
    assert.equal(esRol("ADMINISTRADOR"), true);
    assert.equal(esRol("administrador"), false);
    assert.equal(esRol("OTRO"), false);
  });
});
