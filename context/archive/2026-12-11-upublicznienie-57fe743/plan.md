# Zdjęcie ochrony pierwszej publikacji — plan wdrożenia

## Overview

Usuwamy z `src/index.js` bramkę pierwszej publikacji i cały kod flagi (podpis HMAC, ciasteczko, `/wejscie`), tak by `/` odpowiadało 200 z listą każdemu, a `/wejscie` i `/wejscie/<znak>` były zwykłym 404. Testy przepisujemy na zapytania bez nagłówka i bez ciasteczka. Problem i kryteria: `change.md`; mapa kodu: `research.md`.

**Co usuwa albo zastępuje.** Usuwa bramkę przed `/` (`src/index.js:59`), gałęzie `/wejscie` i `/wejscie/<znak>` (`:47-58`), funkcje `podpis`, `wazny`, `ciasteczko`, stałą `WAZNOSC_S` i komentarz o fladze (`:2-4`, `:18-37`, `:45-46`); test `/` z nagłówkiem obejścia zastępuje testem bez nagłówka.

## Części

- Worker (strona i punkt zdrowia) — `src/index.js`
- Testy Workera — `test/lista.test.js`, `test/strona.test.js`

Zmienia układ: nie

## Current State Analysis

Stan kodu i testów jest opisany w `research.md` (sekcje „Worker”, „Testy”, „Architecture Insights”); nie powtarzam go. Z kodu potwierdzone przy planowaniu: `/zdrowie` jest przed bramką (`src/index.js:42-44`), a po usunięciu bramki końcowe `return BRAK()` (`:63`) daje 404 dla `/wejscie*`. `lessons.md` w `context/foundation/` nie istnieje, więc brak lekcji.

## Desired End State

`fetch` ma trzy gałęzie: `/zdrowie` → `ok`, `/` → `html(strona(TRENINGI))`, reszta → 404. W `src/index.js` nie ma `crypto.subtle`, `set-cookie`, `flaga`, `wejscie`, `obejscie`. `node --test` przechodzi.

### Key Discoveries:

- `strona` (`src/index.js:12-16`) już generuje „data · rodzaj · minuty min”, więc C1 wymaga tylko usunięcia bramki.
- `test/lista.test.js:5-16` przechodzi także po zmianie, ale nie dowodzi C1 (ma nagłówek i `env`), więc trzeba go przepisać.

## Decyzje planu

| Decyzja | Wybór | Uzasadnienie |
|---|---|---|
| Czy C2 sprawdzać testem czytającym źródło (Open Question z research) | Tak: test w `test/strona.test.js` czyta `src/index.js` i sprawdza brak `crypto.subtle`, `set-cookie`, `flaga`, `wejscie`, `obejscie` (bez wielkości liter) | C2 mówi wprost, że źródło nie zawiera kodu podpisu i ciasteczka, a sam 404 tego nie dowodzi; to kod wykonywany przez program, nie test słów dla modelu |
| `BRAK` | Zostaje jako `const BRAK` zwracająca 404 | Jest potrzebny dla nieznanych ścieżek, najmniejsza zmiana |
| Parametr `env` w `fetch` | Usunięty z sygnatury | Worker nie czyta już środowiska; startery nadal przekazują drugi argument, JS go ignoruje |
| Dowód C1 dla produkcji bez nagłówka | Test jednostkowy bez nagłówka i bez `env` | `narzedzia/na_zywo.js` zawsze wysyła `X-Obejscie` i nie wolno go ruszać; sprawdzenie adresu produkcji bez nagłówka zależy od wdrożenia po merge, więc nie jest wierszem tego planu |
| Liczba faz | Jedna | Kod i testy to jedna spójna zmiana w dwóch plikach; podział nie daje osobno sprawdzalnego stanu |
| Nowy plik testowy | Brak | Kryteria wskazują `test/lista.test.js` i `test/strona.test.js`; przegląd piramidy odrzucił osobny plik |

## What We're NOT Doing

- Nie ruszamy `narzedzia/na_zywo.js`, `narzedzia/lokalnie.js`, `.github/workflows/`, `wrangler.toml` ani `## Wdrożenie` w `CLAUDE.md`.
- Nie dodajemy sum minut, dopisywania treningów, logowania ani innej ochrony.
- Nie zmieniamy `TRENINGI`, `strona` ani `src/odpowiedz.js`.

## Implementation Approach

Odejmowanie: usunąć kod flagi, zostawić trzy gałęzie handlera. Testy przepisać tak, by każdy krok scenariusza (otwarcie `/` bez linku wejścia) miał jedno sprawdzenie bez nagłówka i bez ciasteczka.

## Phase 1: Zdjęcie bramki i kodu flagi

**Criteria**: C1, C2, C3

### Overview

Usunięcie kodu flagi z Workera i testy dowodzące, że strona jest publiczna, a `/wejscie` nie istnieje.

### Changes Required:

#### 1. Worker

**File**: `src/index.js`

**Intent**: Usunąć komentarz o fladze, `WAZNOSC_S`, `podpis`, `wazny`, `ciasteczko`, odczyt `env`/`sekret`/`robot`, gałęzie `/wejscie` i `/wejscie/` oraz bramkę, zostawiając `/zdrowie`, `/` i końcowy 404. Komentarz na górze skrócić do opisu strony i punktu zdrowia, bez słów, które szuka test źródła.

**Contract**: `export default { async fetch(request) }` — `/zdrowie` → 200 `ok` (text/plain); `/` → `html(strona(TRENINGI))`; każda inna ścieżka, także `/wejscie` i `/wejscie/<znak>`, → 404 z `BRAK()`. Eksporty `TRENINGI` i `strona` bez zmian.

#### 2. Test listy (C1)

**File**: `test/lista.test.js`

**Intent**: Przepisać test `/` na zapytanie bez nagłówka `X-Obejscie`, bez ciasteczka i bez drugiego argumentu `env`; zostaje sprawdzenie statusu 200 i wiersza „data · rodzaj · minuty min” dla każdego z `TRENINGI`.

**Contract**: Jeden test w pliku, nazwa mówi, że strona jest dostępna bez ochrony.

#### 3. Test strony (C1 `/zdrowie`, C2)

**File**: `test/strona.test.js`

**Intent**: Zostawić testy `strona(...)` i `/zdrowie`. Dodać test: `/wejscie` i `/wejscie/<dowolny znak>` (także z ciasteczkiem i nagłówkiem obejścia) → 404. Dodać test czytający `src/index.js` (`node:fs`), który sprawdza brak `crypto.subtle`, `set-cookie`, `flaga`, `wejscie`, `obejscie` (bez wielkości liter).

**Contract**: Testy w istniejącym pliku, bez nowych plików; ścieżka źródła liczona z `import.meta.url`, nie z bieżącego folderu.

### Success Criteria:

#### Automated Verification:

- Testy C1 i C2 przechodzą (pliki zmienione tą fazą, ostatnia faza): `node --test test/lista.test.js test/strona.test.js`
- Cały zestaw testów projektu przechodzi: `node --test`

#### Manual Verification:

- Brak.

---

## Plan Changes

> Append-only. One entry per departure from the plan, written in the same commit as the phase. See `references/progress-format.md`.

- **PC1 (Phase 1)**: CLAUDE.md w zakresie zmian zmiany: usunięte pole „ochrona” z ## Wdrożenie i zdanie o fladze (zrobione w commicie intencji a74a1de, nie w tej fazie)
  - **Why**: Zgoda człowieka na zdjęcie ochrony obejmowała zmianę ## Wdrożenie przez sesję główną przed autopilotem; plan jej nie wymienił, faza 1 nie dotyka CLAUDE.md
  - **Criteria**: C1
  - **Files**: `CLAUDE.md`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Zdjęcie bramki i kodu flagi

#### Automated

- [x] 1.1 Testy C1 i C2 przechodzą (pliki zmienione tą fazą, ostatnia faza): `node --test test/lista.test.js test/strona.test.js` — 1711a26
- [x] 1.2 Cały zestaw testów projektu przechodzi: `node --test` — 1711a26
