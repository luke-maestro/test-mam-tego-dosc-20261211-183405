# Plan: lista-treningow

## Overview

Ania widzi na stronie `/` listę treningów z datą, rodzajem i minutami. Lista już jest w `src/index.js`; zmiana dodaje test przez odpowiedź Workera (C1) i zaostrza sprawdzenie na żywo „strona”, żeby wymagało wierszy treningów (C2).

**Co usuwa albo zastępuje.** Warunek „przeszło” w `narzedzia/na_zywo.js`, który sprawdzał sam tytuł „Dziennik treningów” (zastąpiony warunkiem wierszy każdego treningu).

**Czemu poprzednie nie zadziałało.** Sprawdzenie tytułu przepuszczało stronę bez listy; test `strona` sprawdzał funkcję, nie odpowiedź Workera.

## Części

- Test listy — `test/lista.test.js`
- Sprawdzenie na żywo „strona” — `narzedzia/na_zywo.js`

Zmienia układ: nie

## Decyzje planu

- Jedna faza: dwa małe pliki i zestaw testów, bez zależności między krokami do osobnego commita.
- Starter importuje `TRENINGI` z `src/index.js` i składa wiersz tak samo jak `strona` — jedno źródło prawdy o liście, bez drugiej kopii danych.
- Wynik startera sprawdza krok `1.2` jednym uruchomieniem z `PORT` (instancja lokalna z sekretem), bo kontener budowy nie ma adresu wdrożonej wersji.
- Test listy idzie przez `worker.fetch` z nagłówkiem `X-Obejscie` (decyzja z góry w `change.md`).

## What We're NOT Doing

- Sumy minut pod listą (US-02), dopisywania treningów, zdejmowania ochrony pierwszej publikacji.
- Zmian w `wrangler.toml`, workflow ani w `## Wdrożenie`.

## Phase 1: Test listy i mocniejsze sprawdzenie na żywo

**Criteria**: C1, C2, C3

### Overview

Test odpowiedzi Workera na `/` oraz warunek „przeszło” w starterze wymagający wierszy treningów.

### Changes Required:

#### 1. Test listy przez Workera

**File**: `test/lista.test.js`

**Intent**: Jeden test: `worker.fetch` na `/` z nagłówkiem `X-Obejscie` równym sekretowi z `env` daje 200 i każdy trening z `TRENINGI` w postaci „data · rodzaj · minuty min”.

#### 2. Starter sprawdzenia na żywo

**File**: `narzedzia/na_zywo.js`

**Intent**: „przeszło” tylko gdy odpowiedź ma status 200 i zawiera wiersz każdego treningu z `TRENINGI`; przy stronie bez wierszy „nie przeszło” z powodem o brakujących treningach.

### Success Criteria:

#### Automated Verification:

- [ ] `node --test test/lista.test.js`
- [ ] `PORT=18787 NA_ZYWO_ADRES=http://127.0.0.1:18787 NA_ZYWO_WYNIK=/tmp/lista-na-zywo.json node narzedzia/na_zywo.js`
- [ ] `grep -q "przeszło" /tmp/lista-na-zywo.json`
- [ ] `node --test`

## Plan Changes

> Append-only. One entry per departure from the plan, written in the same commit as the phase. See `references/progress-format.md`.

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles.

### Phase 1: Test listy i mocniejsze sprawdzenie na żywo

#### Automated

- [x] 1.1 Test listy przez Workera przechodzi — e1bab59
- [x] 1.2 Starter „strona” przechodzi tylko z wierszami treningów — e1bab59
- [x] 1.3 Cały zestaw testów przechodzi — e1bab59
