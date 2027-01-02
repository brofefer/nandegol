import { test } from "node:test";
import assert from "node:assert/strict";
import { ID_MEDICION, iniciarAnalytics, detenerAnalytics } from "../src/components/analytics/control.ts";

test("la integración respeta el consentimiento y no duplica el script", () => {
  const anteriorWindow = globalThis.window, anteriorDocument = globalThis.document;
  const scripts: { id: string; async: boolean; src: string }[] = [];
  const ventana: Record<string, unknown> = {};
  const documento = {
    getElementById: (id: string) => scripts.find(s => s.id === id) ?? null,
    createElement: () => ({ id: "", async: false, src: "" }),
    head: { appendChild: (s: { id: string; async: boolean; src: string }) => scripts.push(s) },
  };
  Object.assign(globalThis, { window: ventana, document: documento });
  try {
    assert.equal(scripts.length, 0);
    iniciarAnalytics();
    assert.equal(scripts.length, 1);
    assert.equal(scripts[0].src, `https://www.googletagmanager.com/gtag/js?id=${ID_MEDICION}`);
    const datos = ventana.dataLayer as unknown[][];
    assert.deepEqual(datos[0], ["consent", "default", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" }]);
    assert.equal((datos[1][2] as { analytics_storage: string }).analytics_storage, "granted");
    detenerAnalytics();
    assert.equal(ventana[`ga-disable-${ID_MEDICION}`], true);
    assert.equal(((datos.at(-1) as unknown[])[2] as { analytics_storage: string }).analytics_storage, "denied");
    iniciarAnalytics();
    assert.equal(scripts.length, 1);
    assert.equal(ventana[`ga-disable-${ID_MEDICION}`], false);
  } finally { Object.assign(globalThis, { window: anteriorWindow, document: anteriorDocument }); }
});
