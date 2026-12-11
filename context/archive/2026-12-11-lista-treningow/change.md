---
change_id: lista-treningow
title: Ania widzi listę swoich treningów z datą, rodzajem i liczbą minut pod adresem aplikacji
status: archived
created: 2026-12-11
updated: 2026-12-11
archived_at: 2026-12-11T18:42:07Z
---

## Notes

**Problem.** Ania zapisuje treningi w notatkach i nie ma jednej strony z ich listą. Strona `/` Workera już wypisuje treningi, ale sprawdzenie na żywo kroku „strona” sprawdza tylko tytuł strony, więc nic nie dowodzi, że lista z datą, rodzajem i minutami jest widoczna pod adresem aplikacji.

| Problem | Przyczyna | Dowód | Czym załatwiona |
|---|---|---|---|
| Ania nie widzi swoich treningów na jednej stronie | lista jest w kodzie (`src/index.js`), ale żaden test nie sprawdza jej przez odpowiedź Workera, tylko funkcję `strona` | „Chcę widzieć swoje treningi na jednej stronie i dopisywać nowe.” (start.md, `## Opis właściciela`) | krok 1 · C1 |
| Sprawdzenie na żywo „strona” przepuściłoby stronę bez listy | starter sprawdza tylko tekst „Dziennik treningów” | `narzedzia/na_zywo.js:24` | C2 |
| Ania chce też dopisywać nowe treningi | nie ma pozycji roadmapy ani wymagania PRD o dopisywaniu | „Chcę widzieć swoje treningi na jednej stronie i dopisywać nowe.” (start.md, `## Opis właściciela`) | nie zbuduję, bo S-01 ma w PRD refs tylko US-01 i FR-001 (lista), a dopisywanie nie ma pozycji w roadmapie |
| Suma minut pod listą (krok 2 PRD, US-02) nie ma pozycji w roadmapie | S-01 ma w PRD refs US-01 i FR-001, bez US-02 | niewiadoma: czy suma minut ma wejść do S-01 | nie zbuduję, bo to wymaganie US-02 poza PRD refs pozycji S-01 · rozstrzygnął: agent — suma poza tym kawałkiem, wpis w `## Wymaga Twojej decyzji` |

**Oczekiwany efekt.**
- Strona `/` aplikacji (po przejściu ochrony pierwszej publikacji) pokazuje każdy trening Ani z datą, rodzajem i liczbą minut.
- Sprawdzenie na żywo „strona” przechodzi tylko wtedy, gdy odpowiedź strony zawiera te treningi.

**Scenariusz człowieka.**
1. Ania otwiera stronę `/` aplikacji i widzi listę swoich treningów, każdy z datą, rodzajem i liczbą minut.
   - Sprawdzenie: strona · stan końcowy: strona odpowiada 200 z listą treningów · sprzątanie: nic nie tworzy

**Kogo dotyczy.** Ania, jedyna użytkowniczka strony; ogląda ją w przeglądarce. Do „tak” Ani strona stoi za flagą pierwszej publikacji, więc przed nim widzi ją tylko robot sprawdzający.

**Ograniczenia.**
- Pierwsza publikacja idzie za flagą (pole `ochrona` w `## Wdrożenie` w `CLAUDE.md`); ten kawałek jej nie zdejmuje i nie zmienia `## Wdrożenie`.
- Dane to stała lista `TRENINGI` w `src/index.js`, bez bazy i bez usług zewnętrznych.
- `wrangler.toml`, pliki workflow i sekcja `## Wdrożenie` zostają bez zmian.

**Czego nie robimy.**
- Sumy minut pod listą (US-02, krok 2 PRD): nie ma jej w pozycji S-01. Czego nie będzie: pod listą Ania nie zobaczy sumy minut.
- Dopisywania nowych treningów ze strony. Czego nie będzie: Ania nie doda treningu przez stronę, lista jest stała.
- Zdejmowania ochrony pierwszej publikacji.

**Decyzje z góry.**
- Sprawdzenie na żywo „strona” zostaje jednym sprawdzeniem z tą samą linią w `## Sprawdzenie na żywo`, tylko mocniejszym. Źródło: agent — kawałek S-01 (technika)
- Test listy idzie przez `worker.fetch` z nagłówkiem `X-Obejscie`, bo `/` stoi za flagą. Źródło: agent — kod `src/index.js` (technika)

**Kryteria akceptacji.**

- **C1.** Odpowiedź Workera na `/` z nagłówkiem `X-Obejscie` równym sekretowi ma status 200 i zawiera każdy trening z `TRENINGI` w postaci „data · rodzaj · minuty min”.
  - Sprawdzenie: polecenie `node --test test/lista.test.js`
  - Zakres testów: bez ekranów
- **C2.** Starter `node narzedzia/na_zywo.js` zapisuje „przeszło” tylko wtedy, gdy odpowiedź strony zawiera wiersz każdego treningu z datą, rodzajem i minutami, a przy stronie bez wierszy zapisuje „nie przeszło”.
  - Sprawdzenie: weryfikator — czyta `narzedzia/na_zywo.js` i sprawdza, że warunek „przeszło” wymaga wierszy treningów, nie samego tytułu
- **C3.** Cały zestaw testów projektu przechodzi.
  - Sprawdzenie: polecenie `node --test`

**Ryzyko.** Niskie. Zmiana dodaje test i zaostrza sprawdzenie istniejącej strony; nie dotyka danych, logowania, zależności ani publicznego API, a kod listy pokrywa test.

**Zgodność z piramidą.**
- Po co: pozycja S-01 roadmapy — Ania widzi listę swoich treningów pod adresem aplikacji, bo zapisuje treningi w notatkach i nie widzi ich w jednym miejscu (PRD).
- Zakłady: wzmacnia prostotę (jedna strona, stała lista, bez frameworka); nie łamie wykluczeń PRD.
- Granice:
  - Instalacja: nic
  - Pieniądze: nic
  - Dane: nic
  - Terminal człowieka: nic
  - Nieodwracalne przed akceptacją: nic (publikacja za flagą)
  - Tymczasowe na stałe: stała lista `TRENINGI` w kodzie, zastąpiona, gdy powstanie dopisywanie
  - Odrzucone prostsze warianty: (a) bez zmian w starterze — przepuszcza stronę bez listy; (b) bez nowego testu — nic nie sprawdza listy przez Workera
- Najbliżej konfliktu: prostota — zmiana nie dodaje nic poza testem i mocniejszym warunkiem sprawdzenia.
- Niezależny przegląd: brak konfliktów; usunięto z C3 osobne sprawdzenie zakresu plików jako zbędne

## Wymaga Twojej decyzji

- **Suma minut pod listą (US-02) nie ma pozycji w roadmapie, więc ten kawałek jej nie buduje**
  - Opis: Ania zobaczy listę treningów, ale pod nią nie będzie sumy minut z tygodnia.
  - Rekomendacja: dopisać osobną pozycję roadmapy dla US-02 po S-01 — lista i suma to dwa osobne wyniki, które można sprawdzić osobno.
  - Pytanie: czy dopisać pozycję roadmapy dla sumy minut?
  - Odpowiedź do zatwierdzenia: „tak” przyjmuje rekomendację
- **Dopisywanie nowych treningów nie ma pozycji w roadmapie ani wymagania w PRD**
  - Opis: lista na stronie jest stała; Ania nie doda treningu przez stronę.
  - Rekomendacja: dopisać osobną pozycję roadmapy po S-01 — dopisywanie wymaga miejsca na dane i innej oceny ryzyka.
  - Pytanie: czy dopisać pozycję roadmapy dla dopisywania treningów?
  - Odpowiedź do zatwierdzenia: „tak” przyjmuje rekomendację

## Zatrzymania autopilota

- czas: 2026-12-11 18:40 · krok: implement · powód: odmowa uprawnień: Bash: sed -i 's/^status: implementing/status: implemented/' context/changes/lista-treningow/change.md; python3 /tmp/przebieg-rozmowy-kvx74m2c/grupa-1/publikacja-pierwsza/stan/skille-krokow/d73d546075a31edd/.claude/skills/impl-review/scripts/validate_change.py lista-treningow --rul… · zrobiono: przyjęcie · skutek: krok przyjęty, łańcuch dalej
