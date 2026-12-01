# 58. Budynki i działki miasta (0.19.2d BD1, BD2, BD4) — zaakceptowana 2026-11-29

Makieta: [makiety/58_budynki_dzialki.html](makiety/58_budynki_dzialki.html) (samodzielna). Spec: 0.19.2d „Budynki”, „Działki”, „Współfinansowanie infrastruktury”. Karta miasta dostaje czwartą podzakładkę **Nieruchomości** (po Przeglądzie, Gospodarce i Projektach).

## Co pokazuje
| Karta | Treść | Dane | Markup / ARIA |
|---|---|---|---|
| Punkty infrastruktury | słowo, „74 z 100”, pasek; zajęcie według rodzaju budynku z liczbą, „Wolne”; Mieszkania słowem, przy braku ▲ czynsze i ▼ migracja; „Pierwszeństwo do wolnych” (spółka, do kiedy, za jaką inwestycję) | pula BD1 | `dl.kv`, znaczniki ze słowem |
| Budynki | do 12 jako osobne obiekty (ikona, nazwa, rodzaj, właściciel, punkty), reszta „i N innych”; biurowiec ma 5 miejsc: spółka, najem albo własność, poziom biura; wolne przerywaną ramką | `buildings` | `ul.bl`, `ul.seats[aria-label]` z liczbą zajętych |
| Działki | 2–6 w sprzedaży: nazwa, przeznaczenie i punkty, cena, „Kup”; szara strefa: znacznik „szara strefa · ryzyko średnie” i cena przekreślona obok niższej; wybór spółki kupującej (kasa spółki pod kontrolą funduszu) | BD2 | `button[aria-label]` z nazwą i ceną |
| Współfinansowanie | inwestycja, koszt, „+5 punktów”, stan zbiórki, pasek finansowania (miasto, spółki, wolne), „Wolne”, wpłacający: pierwszeństwo 8 kw. i opłata; pole kwoty „do 30%”, „Dołącz” | BD4 | `.fin[role=img]` |

Miasto ponad pojemnością (800 px): słowo i pasek ostrzegawczy, „Wolne 0”, mieszkania ▼, działka tylko z szarej strefy.

## Testy DOM
- Suma zajęcia według rodzaju = „zajęte”; zajęte + wolne = pula (poza przekroczeniem).
- Biurowiec ma dokładnie 5 miejsc; każde zajęte ma najem albo własność.
- Działka z szarej strefy ma znacznik ze słowem ryzyka i cenę niższą o 20–40%.
- Wkład jednej spółki ≤ 30% kosztu inwestycji. Brak emoji.

## Dla czatu kodu
- Punkty biur z BD1 (poziom 1: 0, 2: 0,4, 3: 1, 4: 2–3, 5: 4–5) zastępują 0,4 i 0,2 z G2; wiersz „Biurowce” liczy budynki, nie biura.
- Nazwy budynków i działek przykładowe; generator nazw z dzielnic miasta w `cities_data.js`.
- Podzakładki karty miasta: Przegląd, Gospodarka, Projekty, Nieruchomości, Spółki miejskie (59); na telefonie zawijają się w dwa wiersze.
