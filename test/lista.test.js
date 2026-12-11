import { test } from "node:test";
import assert from "node:assert/strict";
import worker, { TRENINGI } from "../src/index.js";

test("strona / pokazuje każdy trening z datą, rodzajem i minutami", async () => {
  const sekret = "sekret-testowy";
  const odpowiedz = await worker.fetch(
    new Request("https://przyklad.invalid/", { headers: { "X-Obejscie": sekret } }),
    { OBEJSCIE: sekret },
  );
  assert.equal(odpowiedz.status, 200);
  const tekst = await odpowiedz.text();
  for (const t of TRENINGI) {
    assert.ok(tekst.includes(`${t.data} · ${t.rodzaj} · ${t.minuty} min`), `brak wiersza: ${t.data}`);
  }
});
