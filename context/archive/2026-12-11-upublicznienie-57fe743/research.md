# Research: zdjęcie ochrony pierwszej publikacji

## Detailed Findings

### Worker (`src/index.js`)

- Bramka: `src/index.js:59` zwraca 404, gdy nie ma ani nagłówka `X-Obejscie` (`:45-46`), ani ważnego ciasteczka `flaga`. Przez nią nie przechodzi tylko `/zdrowie` (`:42-44`, przed bramką), więc C1 dla `/zdrowie` już działa.
- `/` (`:60-62`) zwraca `html(strona(TRENINGI))`; `strona` (`:12-16`) już generuje „data · rodzaj · minuty min”. Do C1 wystarczy usunąć bramkę.
- Kod do usunięcia (C2): komentarz `:2-4`, `WAZNOSC_S` (`:18`), `BRAK` (`:19`, ale jest potrzebny jako 404 dla nieznanych ścieżek, więc zostaje albo wraca jako zwykły `Response` 404), `podpis` (`:21-27`), `wazny` (`:29-32`), `ciasteczko` (`:34-37`), gałęzie `/wejscie` i `/wejscie/` (`:47-58`), `env` i `sekret`/`robot` (`:45-46`).
- Po usunięciu `/wejscie` i `/wejscie/<znak>` trafia do końcowego `return BRAK()` (`:63`), czyli 404 jak każda nieznana ścieżka.
- `src/odpowiedz.js` zawiera `html` i zostaje bez zmian.

### Testy (`test/`)

- `test/lista.test.js:5-16` sprawdza `/` z nagłówkiem `X-Obejscie` i `env.OBEJSCIE`. Po zmianie ten test przejdzie, ale nie dowodzi C1, bo C1 mówi „bez nagłówka i bez ciasteczka”. Trzeba go przepisać na zapytanie bez nagłówka i bez drugiego argumentu `env`.
- `test/strona.test.js:5-15` ma test `strona(...)` i test `/zdrowie`. Brakuje w nim testów C2: `/wejscie` i `/wejscie/<cokolwiek>` → 404. C2 wskazuje `node --test test/strona.test.js`, więc te testy muszą trafić tam.
- C2 mówi też, że `src/index.js` „nie zawiera kodu podpisu ani ciasteczka flagi”. Sam 404 tego nie dowodzi. Brakuje testu, który czyta źródło i sprawdza np. brak `crypto.subtle`, `set-cookie`, `flaga=`, albo można to uznać za sprawdzane przeglądem kodu.
- Nie ma testu 404 dla `/` z nagłówkiem obejścia lub bez, bo ten przypadek znika.

### Starty i workflow (poza zakresem zmiany)

- `narzedzia/na_zywo.js:13,16-17` i `narzedzia/lokalnie.js:30` nadal podają `OBEJSCIE`/`X-Obejscie`. Worker po zmianie ich ignoruje, co nie szkodzi (zgodnie z Ograniczeniami).
- `.github/workflows/wgranie.yml:25,28` nadal ustawia zmienną `OBEJSCIE` z sekretu. Zostaje bez zmian i bez użycia.

## Code References

- `src/index.js:1-4` — komentarz o kodzie flagi do usunięcia
- `src/index.js:18-37` — `WAZNOSC_S`, `podpis`, `wazny`, `ciasteczko`
- `src/index.js:45-59` — `sekret`, `robot`, gałęzie `/wejscie`, bramka
- `src/index.js:60-63` — `/` i końcowy 404, które zostają
- `test/lista.test.js:5-16` — test z nagłówkiem obejścia do przepisania
- `test/strona.test.js:11-15` — test `/zdrowie`, który zostaje
- `narzedzia/na_zywo.js:13-17`, `narzedzia/lokalnie.js:30` — przekazują `OBEJSCIE`, bez zmian
- `.github/workflows/wgranie.yml:25-28` — sekret `OBEJSCIE`, bez zmian

## Architecture Insights

- Zmiana sprowadza się do usunięcia kodu z `src/index.js`, bez dodawania nowego. Handler zostaje: `/zdrowie` → `ok`, `/` → lista, reszta → 404.
- `fetch(request, env)` może nie przyjmować już `env`; startery nadal przekazują drugi argument, który JS po prostu ignoruje.
- Testy trzeba trzymać w `test/lista.test.js` (C1) i `test/strona.test.js` (C2), bo kryteria wskazują te polecenia. Nowych plików testowych nie tworzyć (zgodnie z notatką o przeglądzie piramidy).
- Sprawdzenie na żywo (`narzedzia/na_zywo.js`) wysyła nagłówek obejścia, więc samo nie udowodni, że strona działa bez niego. Dowodem dla C1 są testy jednostkowe. Dla scenariusza człowieka sprawdzenie na żywo może przejść także dlatego, że nagłówek jest ignorowany, więc nie odróżnia „publiczna” od „nadal chroniona z nagłówkiem”.
- `lessons.md` nie istnieje w `context/foundation/`, więc nie było lekcji do przeczytania.

## Wcześniejsze zmiany tego problemu

- `lista-treningow` (archiwum `context/archive/2026-12-11-lista-treningow/`) — wprowadziła stronę z listą i kod flagi pierwszej publikacji; to ten kod ma teraz zniknąć. Jedna wcześniejsza zmiana, więc plan nie musi tłumaczyć porażki.

## Ryzyka do decyzji przed planem

- Sprawdzenie na żywo (`na_zywo.js`) zawsze wysyła `X-Obejscie`, więc nie potwierdza dostępu bez nagłówka. Plan powinien oprzeć C1 na teście jednostkowym bez nagłówka albo dodać ręczne sprawdzenie adresu produkcji bez nagłówka (zakres zmiany zabrania ruszania starterów).

## Open Questions

- Czy C2 ma być sprawdzane testem czytającym źródło `src/index.js` (brak kodu podpisu i ciasteczka), czy wystarczy 404 na `/wejscie` i `/wejscie/<znak>`? Kod nie rozstrzyga; rekomendacja: dodać prosty test czytający źródło w `test/strona.test.js`.
