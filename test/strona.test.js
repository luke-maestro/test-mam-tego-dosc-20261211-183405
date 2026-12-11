import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import worker, { strona, TRENINGI } from "../src/index.js";

test("strona pokazuje każdy trening", () => {
  const html = strona(TRENINGI);
  assert.match(html, /2026-12-08 · bieg · 32 min/);
  assert.match(html, /2026-12-10 · rower · 55 min/);
});

test("punkt zdrowia odpowiada ok", async () => {
  const odpowiedz = await worker.fetch(new Request("https://przyklad.invalid/zdrowie"));
  assert.equal(odpowiedz.status, 200);
  assert.equal(await odpowiedz.text(), "ok");
});

test("ścieżki /wejscie i /wejscie/<znak> odpowiadają 404, także z ciasteczkiem i nagłówkiem obejścia", async () => {
  for (const sciezka of ["/wejscie", "/wejscie/123.abc"]) {
    const odpowiedz = await worker.fetch(new Request(`https://przyklad.invalid${sciezka}`, {
      headers: { "X-Obejscie": "cokolwiek", cookie: "flaga=123.abc" },
    }));
    assert.equal(odpowiedz.status, 404, sciezka);
  }
});

test("src/index.js nie zawiera kodu podpisu ani ciasteczka flagi", () => {
  const zrodlo = readFileSync(fileURLToPath(new URL("../src/index.js", import.meta.url)), "utf8").toLowerCase();
  for (const slowo of ["crypto.subtle", "set-cookie", "flaga", "wejscie", "obejscie"]) {
    assert.ok(!zrodlo.includes(slowo), `źródło zawiera: ${slowo}`);
  }
});
