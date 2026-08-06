import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { detectarFormato, validarUrlImagen } from "@/lib/admin/imagenes";

// Cabeceras reales de cada formato, seguidas de relleno para superar el minimo
// de 12 bytes que exige la deteccion.
const relleno = Buffer.alloc(16, 0);
const jpeg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), relleno]);
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  relleno,
]);
const webp = Buffer.concat([
  Buffer.from("RIFF", "ascii"),
  Buffer.from([0x00, 0x00, 0x00, 0x00]),
  Buffer.from("WEBP", "ascii"),
  relleno,
]);
const avif = Buffer.concat([
  Buffer.from([0x00, 0x00, 0x00, 0x20]),
  Buffer.from("ftypavif", "ascii"),
  relleno,
]);

describe("detectarFormato", () => {
  it("reconoce los formatos permitidos por su firma", () => {
    assert.equal(detectarFormato(jpeg), "jpg");
    assert.equal(detectarFormato(png), "png");
    assert.equal(detectarFormato(webp), "webp");
    assert.equal(detectarFormato(avif), "avif");
  });

  it("rechaza un archivo que no es imagen", () => {
    // El caso que motivo el cambio: renombrar un script a .png y declararlo
    // image/png alcanzaba para que se guardara tal cual.
    assert.equal(detectarFormato(Buffer.from("<?php system($_GET['c']); ?>", "utf8")), null);
    assert.equal(detectarFormato(Buffer.from("#!/bin/sh\nrm -rf /\n", "utf8")), null);
  });

  it("rechaza formatos de imagen no permitidos", () => {
    const gif = Buffer.concat([Buffer.from("GIF89a", "ascii"), relleno]);
    const bmp = Buffer.concat([Buffer.from("BM", "ascii"), relleno]);
    assert.equal(detectarFormato(gif), null);
    assert.equal(detectarFormato(bmp), null);
  });

  it("rechaza HEIF, que comparte la caja ftyp con AVIF", () => {
    const heif = Buffer.concat([
      Buffer.from([0x00, 0x00, 0x00, 0x20]),
      Buffer.from("ftypheic", "ascii"),
      relleno,
    ]);
    assert.equal(detectarFormato(heif), null);
  });

  it("rechaza un RIFF que no sea WEBP", () => {
    // Un WAV empieza igual que un WebP; solo difiere en la marca del byte 8.
    const wav = Buffer.concat([
      Buffer.from("RIFF", "ascii"),
      Buffer.from([0x00, 0x00, 0x00, 0x00]),
      Buffer.from("WAVE", "ascii"),
      relleno,
    ]);
    assert.equal(detectarFormato(wav), null);
  });

  it("rechaza un archivo demasiado corto para tener firma", () => {
    assert.equal(detectarFormato(Buffer.alloc(0)), null);
    assert.equal(detectarFormato(Buffer.from([0xff, 0xd8, 0xff])), null);
  });
});

describe("validarUrlImagen", () => {
  it("acepta https", () => {
    assert.equal(
      validarUrlImagen("https://media.api-sports.io/football/teams/1.png"),
      "https://media.api-sports.io/football/teams/1.png",
    );
  });

  it("devuelve cadena vacia sin valor", () => {
    assert.equal(validarUrlImagen(""), "");
  });

  it("rechaza lo que no es una URL", () => {
    assert.throws(() => validarUrlImagen("no-es-una-url"), /no es válida/);
  });

  it("rechaza esquemas peligrosos", () => {
    assert.throws(() => validarUrlImagen("javascript:alert(1)"));
    assert.throws(() => validarUrlImagen("data:image/png;base64,AAAA"));
    assert.throws(() => validarUrlImagen("file:///etc/passwd"));
  });
});
