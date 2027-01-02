import { test } from "node:test";
import assert from "node:assert/strict";
import { siguienteCampana } from "../src/lib/publicidad/rotacion.ts";

const fecha = Date.parse("2026-12-30T12:00:00Z");
const activa = (id: string) => ({ id, inicio: "2026-12-29T00:00:00Z", fin: "2026-12-31T00:00:00Z" });

test("la rotación recorre cada campaña y vuelve al comienzo", () => {
  const lista = [activa("a"), activa("b"), activa("c")];
  assert.equal(siguienteCampana(lista, "a", fecha), "b");
  assert.equal(siguienteCampana(lista, "b", fecha), "c");
  assert.equal(siguienteCampana(lista, "c", fecha), "a");
});
test("la rotación omite campañas fuera del período y tolera cambios de lista", () => {
  const lista = [activa("a"), { ...activa("b"), fin: "2026-12-30T12:00:00Z" }, { ...activa("c"), inicio: "2026-12-31T00:00:00Z" }, activa("d")];
  assert.equal(siguienteCampana(lista, "a", fecha), "d");
  assert.equal(siguienteCampana(lista, "d", fecha), "a");
  assert.equal(siguienteCampana(lista, "eliminada", fecha), "a");
  assert.equal(siguienteCampana([lista[1]], "b", fecha), null);
});
