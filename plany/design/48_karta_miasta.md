# 48. Karta miasta (okno „Miasta”; 0.19.2a C1, C4, C7) — zaakceptowana 2026-11-25

Makieta: [makiety/48_karta_miasta.html](makiety/48_karta_miasta.html) (samodzielna). Spec: 0.19.2a. Zastępuje zakładkę „Przegląd” okna Miasto (`openCityInvestmentModal`). Trzy stany: Stolica, powiatowe, zamknięte.

## Co pokazuje
| Część | Treść | Dane | Markup / ARIA |
|---|---|---|---|
| Nagłówek | „Mapa” (powrót), nazwa, szczebel, tagi z ikoną i nazwą | `cities[id]` | `.ch` |
| Pasek | mieszkańcy, zadowolenie, budżet, podatek miejski, Twój wkład (bursztyn), przychylność słowem | — | `.strip` |
| Mieszkańcy | 6 klas z udziałem, kreska = kraj; zmiana w kwartale ▲▼ | `classesAdj` | `ul.cls`, `.meter[role=img]` |
| Poziom życia | słowo, liczba, 5 czynników z kreską kraju | C7 | `ul.fx` |
| Ratusz | burmistrz, partia, poparcie, 2 polityki ze skutkiem liczbą, termin wyborów | `mayor`, `policies[2]` | `ul.po[aria-label]` |
| Infrastruktura | 0–100 słowem i liczbą, drogi, kolej, energia (łącza w 0.19.2b) | `infra` | `.meter[role=img]` |
| Środowisko i bezpieczeństwo | zanieczyszczenie i bezpieczeństwo słowem, liczbą i paskiem, policja w mieście; skutki tagów liczbą | C3, C7 | `dl.kv` |
| Budżet miasta | podatki mieszkańców, podatek od spółek, dotacje, wydatki, saldo | `budget` | `dl.kv` |
| Projekty w mieście | nazwa, wykonawca, postęp, odbiór; „Projekty PPP” | przetargi, PPP | `ul.prj`; pusto: „brak” |
| Twój wkład | darowizny, przychylność i do kiedy, pole kwoty, „Przekaż”, „konto prywatne” | `playerDonatedAmount` na miasto | `input[aria-label]` |
| Stolica | festyn, obligacje komunalne, spółki miejskie, lotnisko z przyciskami do dzisiejszych widoków | jak dziś | tylko Stolica (obligacje także w wojewódzkich) |
| Wydarzenia | karta z makiety 50 | C6 | — |
| Zamknięte | tagi i postęp połączenia | `cityLinks` | — |

Wąsko: jedna kolumna.

## Testy DOM
- Suma klas 100% ± 0,1; średnia 5 czynników = poziom życia ± 1; saldo = dochody − wydatki.
- Dokładnie 2 polityki, każda ze skutkiem; tagi: 1–3, każdy z ikoną, nazwą i wierszem skutku.
- Karta „Stolica” tylko w Stolicy; w powiatowym nie ma obligacji ani festynu.
- Darowizna działa z konta prywatnego na wybrane miasto i zmienia „Twój wkład” tylko tego miasta.
- Miasto zamknięte nie ma pola darowizny ani wskaźników. Brak emoji.

## Dla czatu kodu
- Zakładki dzisiejszego okna: PPP, Spółki miejskie, Firmy prywatne, Lotnisko otwierają się z przycisków karty (treść bez zmian); Projekty specjalne są już w Państwie (63), Wybory w 49.
- **Podatek miejski 1%, „Biznes” −0,75 pp, czyli 0,25%** (decyzja użytkownika 2026-11-25). Dziś `payCityTaxFromEarnings` ma 0,005, a `MAYOR_POLICIES.business.taxModifier` −0,01 (podatek nie jest wtedy pobierany): zmiana na 0,01 i −0,0075. „Spółki miejskie” (+0,5 pp) bez zmian, czyli 1,5%.
- Skutek tagu „Centrum finansowe” nie ma liczby w specyfikacji („+”); makieta pokazuje „więcej”.
- „Zadowolenie” miasta jest w stanie (`satisfaction`), ale specyfikacja nie podaje wzoru.
- `TAGS[…][2]` i `POL` w makiecie to teksty skutków do `cities_data.js`.
