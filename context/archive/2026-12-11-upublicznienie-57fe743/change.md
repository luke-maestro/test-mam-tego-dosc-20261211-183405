---
change_id: upublicznienie-57fe743
title: Zdjęcie ochrony pierwszej publikacji
status: archived
created: 2026-12-11
updated: 2026-12-11
archived_at: 2026-12-11T18:50:53Z
---

## Notes

**Problem.** Strona z listą treningów Ani stoi pod adresem produkcji za ochroną pierwszej publikacji: `/` odpowiada tylko z nagłówkiem obejścia albo z ciasteczkiem z jednorazowego linku `/wejscie`, a każdy inny dostaje 404. Właściciel odpowiedział „tak, upublicznij” na pytanie „Upublicznić?” dla commitu 57fe743, więc ochrona nie ma już po co stać.

| Problem | Przyczyna | Dowód | Czym załatwiona |
|---|---|---|---|
| Strona jest dla Ani i każdego innego widoczna tylko z linkiem wejścia | bramka przed `/` w `src/index.js:59` zwraca 404 bez nagłówka obejścia i bez ciasteczka flagi | „tak, upublicznij” (odpowiedź właściciela na „Upublicznić?”) | krok 1 · C1 |
| Kod flagi (`/wejscie`, podpis, ciasteczko) zostałby w aplikacji bez celu | kod flagi powstał tylko na czas pierwszej publikacji (komentarz na górze `src/index.js:1-4`: „Mała zmiana po „tak” właściciela usuwa ten kod i pole „ochrona””) | `src/index.js:1-4` | C2 |

**Oczekiwany efekt.**
- Strona `/` odpowiada 200 z listą treningów każdemu, bez nagłówka obejścia i bez ciasteczka, a `/zdrowie` odpowiada `ok`.
- Adres `/wejscie` i `/wejscie/<znak>` nie istnieją (404 jak każda inna nieznana ścieżka).

**Scenariusz człowieka.**
1. Ania (albo ktokolwiek, kto zna adres) otwiera stronę `/` pod adresem produkcji, bez linku wejścia, i widzi listę swoich treningów z datą, rodzajem i liczbą minut.
   - Sprawdzenie: strona · stan końcowy: strona odpowiada 200 z listą treningów bez linku wejścia i bez nagłówka obejścia · sprzątanie: nic nie tworzy

**Kogo dotyczy.** Ania, jedyna użytkowniczka strony, oraz każdy, kto zna adres: od teraz widzi stronę bez żadnego logowania, w przeglądarce.

**Ograniczenia.**
- Zmiana dotyczy tylko `src/index.js` i testów w `test/`; starter `narzedzia/na_zywo.js` i `narzedzia/lokalnie.js` zostają bez zmian (nagłówek obejścia nie szkodzi stronie, która go nie czyta).
- `## Wdrożenie` w `CLAUDE.md` ma już usunięte pole `ochrona` (commit sesji przed autopilotem, ze zgodą właściciela); zmiana go nie rusza. Pole `obejście ochrony` zostaje, a workflow, `wrangler.toml` i sekret `OBEJSCIE` w `wgranie.yml` zostają bez zmian i bez użycia.
- Lista treningów (`TRENINGI`) i punkt `/zdrowie` działają jak dotąd.

**Czego nie robimy.**
- Zmiany plików workflow, `wrangler.toml` i `## Wdrożenie` (chronione, poza zgodą tej zmiany). Czego nie będzie: sekret obejścia zostanie ustawiony w wersji bez włączenia, choć kod go już nie czyta.
- Sumy minut pod listą ani dopisywania treningów (osobne pozycje, czekają na decyzję właściciela).
- Żadnego nowego logowania ani innej ochrony strony.

**Decyzje z góry.**
- Strona jest publiczna: „tak, upublicznij”. Źródło: człowiek — odpowiedź na „Upublicznić?” dla commitu 57fe743
- Pole `ochrona` usunięte z `## Wdrożenie` przez sesję przed autopilotem. Źródło: człowiek — zgoda na upublicznienie zapisana programem (`--zgoda upublicznienie`)
- Starter sprawdzenia na żywo i instancja lokalna zostają bez zmian. Źródło: agent — przegląd piramidy, zmiana bez nich działa (technika)

**Kryteria akceptacji.**

- **C1.** Odpowiedź Workera na `/` bez nagłówka `X-Obejscie` i bez ciasteczka ma status 200 i zawiera każdy trening z `TRENINGI` w postaci „data · rodzaj · minuty min”; `/zdrowie` odpowiada 200 i `ok`.
  - Sprawdzenie: polecenie `node --test test/lista.test.js test/strona.test.js`
  - Zakres testów: bez ekranów
- **C2.** Ścieżki `/wejscie` i `/wejscie/<cokolwiek>` odpowiadają 404 (jak każda nieznana ścieżka), a `src/index.js` nie zawiera kodu podpisu ani ciasteczka flagi.
  - Sprawdzenie: polecenie `node --test test/strona.test.js`
- **C3.** Cały zestaw testów projektu przechodzi.
  - Sprawdzenie: polecenie `node --test`

**Ryzyko.** Wysokie. Zmiana dotyka uprawnień: decyduje, kto widzi stronę (zdejmuje ochronę, więc od teraz widzi ją każdy, kto zna adres); szkic mówił „Niskie”, ale warunek 2 z `references/risk.md` obowiązuje, a podstawą zmiany jest „tak, upublicznij” właściciela.

**Zgodność z piramidą.**
- Po co: pozycja S-02 roadmapy, która domyka S-01: jej linia ryzyka mówi „pierwsza publikacja: za flagą do „tak” Ani”, a właściciel odpowiedział „tak, upublicznij”, więc Ania i każdy, kto zna adres, widzi listę treningów (US-01) bez linku wejścia.
- Zakłady: wzmacnia prostotę (mniej kodu: bez podpisu, ciasteczka i bramki); nie łamie wykluczeń PRD, które nie wymagają logowania ani ochrony strony.
- Granice:
  - Instalacja: nic
  - Pieniądze: nic
  - Dane: lista treningów (data, rodzaj, minuty) staje się widoczna publicznie
  - Terminal człowieka: nic
  - Nieodwracalne przed akceptacją: upublicznienie aplikacji — za zgodą właściciela „tak, upublicznij”
  - Tymczasowe na stałe: nic
  - Odrzucone prostsze warianty: (a) zostawić ochronę i tylko opublikować link — nie spełnia „tak, upublicznij”; (b) wyłączyć bramkę zmienną środowiskową bez usuwania kodu — zostawia martwy kod flagi, który komentarz w `src/index.js` kazał usunąć
- Najbliżej konfliktu: pętla odkrywania — S-02 nie ma własnych PRD refs; przechodzi, bo domyka linię ryzyka S-01 i US-01.
- Niezależny przegląd: 1 konflikt; poprawiony: „Po co” przypięte do linii ryzyka S-01 i US-01; usunięto kryterium i zmiany starterów oraz osobny plik testowy jako zbędne

## Wymaga Twojej decyzji

- **Szkic uznał ryzyko za niskie, a blok ma ryzyko wysokie, bo zmiana zdejmuje kontrolę, kto widzi stronę**
  - Opis: po zmianie każdy, kto zna adres, widzi listę treningów Ani; przed nią widział ją tylko właściciel z linkiem.
  - Rekomendacja: ryzyko wysokie — warunek uprawnień z reguł ryzyka obowiązuje, a zgoda „tak, upublicznij” jest podstawą zmiany, nie zmienia jej poziomu.
  - Pytanie: czy ryzyko ma zostać wysokie?
  - Odpowiedź do zatwierdzenia: „tak” przyjmuje rekomendację

## Pytania do człowieka

- rodzaj: kryterium · krok: plan · pytanie: Czy C2 ma być sprawdzane testem czytającym źródło `src/index.js` (brak kodu podpisu i ciasteczka), czy wystarczy 404 na `/wejscie` i `/wejscie/<znak>`? (technika) · rekomendacja: dodać prosty test czytający źródło w `test/strona.test.js` · wybór: rekomendacja · rozstrzygnął: agent

## Decyzje triage

### context/changes/upublicznienie-57fe743/reviews/impl-review.md

- F1 — Opis ochrony pierwszej publikacji w infrastructure.md jest nieaktualny (OBSERVATION, context/foundation/infrastructure.md:6): AUTO-SKIP (styl): to nieaktualny opis w dokumencie poza zakresem planu, a kod i kryteria C1, C2 i C3 nie zależą od tej linii, więc nie ma bramki ani sprawy bezpieczeństwa.
- F2 — Wpis Risk Map w test-plan.md wskazuje na usunięty mechanizm (OBSERVATION, context/foundation/test-plan.md:15): AUTO-SKIP (styl): to nieaktualny wpis opisowy w Risk Map poza zakresem planu; testy tej zmiany już sprawdzają dostępność strony bez nagłówka i bez ciasteczka.
