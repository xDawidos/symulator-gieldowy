# Kontrola 0.19.2a — Miasta (raport czatu kodu)

Gałąź `claude/impl-0192a-miasta-406721` od `zmiany-AI` 0bb7063, nie scalona. Specyfikacja: `plan_0.19.2_specyfikacja.md` (0.19.2a), makiety 47–50 i 53, zmiany z polecenia dyrygenta: bez migracji starego zapisu, podatek miejski 1% i „Biznes” −0,75 pp, C0a przed C1, progi Giniego bez zmian.

Testy: **1308/1308** (start 1280/1280). Zapis v29 → v30 (bez migracji; starszy zapis obsługuje komunikat Z10).

## Commity

| Część | Commit | Treść |
|---|---|---|
| C0a | a5a8274 | Projekty specjalne bez emoji, „poziom” zamiast „Lvl”, ikona karty w polu; panel kryzysu przy 800 px nad paskiem powiadomień (poprawka w 090cd76: wysokość paska przez ResizeObserver) |
| C0 | 5bf6023 | sonda `cities` w przebiegach, ziarno w kolejce serii |
| C1 | 0005cc2 | `cities.js`, `cities_data.js` (PL, DE, US, CZ), Stolica w `city` (H10), `residents` z udziałów i prowincja (H4), budżety H5, gospodarka roczna na miasto, zapis v30 |
| C1a | 31b0d13 | podatek miejski 1%, Biznes 0,25%, Spółki miejskie 1,5%, obie 0,75% (`getCityTaxRate`) |
| C2 | 5e5782a | graf połączeń, `road_link` i `rail_link` w planie MI, warunki otwarcia, ≤ 1 miasto na rok |
| C3 | d4f9fbe | 10 tagów, skutki ze średnią zero, Kurort, zmiana tagu raz na 5 lat |
| C4 | 30e0f10 | 8 polityk, wybory samorządowe z partiami, wsparcie z konta prywatnego (1% aktywów), przychylność, +1 pp dla Sejmu, wspólne imiona (H29) |
| C5 | dcb3be8 | atrakcyjność, migracja wewnętrzna, rozkład migracji kraju |
| C6 | 1788d42 | 8 zdarzeń lokalnych z limitami |
| C7 | d290197 | infrastruktura z 30% utrzymania MI, policja i bezpieczeństwo, poziom życia (5 czynników, średnia = kraj), zadowolenie H23 |
| C8 | 489262e, 090cd76, 104f4eb | okno „Miasta” (Mapa, Karta miasta, Wybory samorządowe), lista do 640 px, tabela miast w karcie kraju, „Wkład w Miasto”, odcinki i utrzymanie w miastach w karcie MI, Akademia (3 hasła) |

## Serie

| Seria | Kod | Gry |
|---|---|---|
| C0 | 0bb7063 + sonda (kopia `_baza`) | 24 × 6,5 roku (ziarna 1000–1023), 10 × 20 lat (2000–2009) |
| C1, C1a, C2, C4, C5, C7 | kopie kodu po części | 24 × 6,5 roku; C1, C1a, C2, C5 także 10 × 20 lat |
| C8 | 090cd76 | 24 × 6,5 roku, 10 × 20 lat (te same ziarna co C0) |
| Czas | C0 i C8 szeregowo, z interfejsem, te same ziarna | 6 par × 6,5 roku (3000–3005), 4 pary × 20 lat (4000–4003) |

Serie bez interfejsu szły po 6 naraz, więc ich ms/kw. nie służy do bramki czasu (do tego są pary). Te same ziarna rozchodzą się po pierwszym innym losowaniu, więc ramiona są w praktyce niezależne.

## Bramki

| Kryterium | Widełki | Wynik | Ocena |
|---|---|---|---|
| GIG 20 lat | 10–13% | 10,05% (SE 0,37) | OK |
| GIG 20 lat wobec C0 | ±0,3 pp | −0,55 pp (SE 0,63) | **poza co do średniej, w szumie** (0,9 SE) |
| GIG 6,5 roku wobec C0 | ±0,3 pp | −0,35 pp (SE 1,08) | w szumie |
| Marże 6,5 roku | 0 ± 0,3 pp | +0,35 pp (SE 0,30), 17 sektorów; marża ważona +0,40 (SE 0,68) | **poza o 0,05 pp, w szumie** |
| Marże 20 lat | 0 ± 0,3 pp | −0,44 pp (SE 0,62), tylko 8 sektorów z SE ≤ 2 pp | w szumie |
| Skutki tagów | 0 ± 0,05 pp | test: średnia ważona dla każdego sektora ≤ 0,05 pp; w 0.19.2a tagi nie zmieniają marż (bez siedzib do 0.19.2b) | OK |
| Wybory do Sejmu | ±3 pp kwartałów u władzy | 6,5 roku: Koalicja Rynkowa +11,3 pp (SE 7,2); 20 lat: −12,1 pp (SE 6,2) | **niemierzalne tą próbą**: znaki przeciwne, SE ok. 7 pp > widełki |
| Otwieranie | 19 miast w latach 10–15 w ≥ 80% gier; ≤ 1 na rok | C8: 10/10 (lata 12,5–14,5); C2: 9/10, C5: 9/10 (jedna gra 15,25 roku); ≤ 1 na rok we wszystkich | OK |
| Migracja | ≤ 1% ludności miasta na kwartał; suma = kraj | testy; 20 lat: udział Stolicy i wojewódzkich +1,6…+2,6 pp (widełki 1–4) | OK |
| Poziom życia | średnia ważona miast i prowincji = kraj ± 0,1 | test; w seriach |różnica| ≤ 0,001 | OK |
| Komunikaty | ≤ 2 zdarzenia lokalne na kwartał; ≤ 3 maile polityczne | maile: maks. 3 w każdej serii; zdarzenia: tylko test (sonda ich nie liczy) | OK / zdarzenia nie w serii |
| Czas kroku 6,5 roku | ≤ 900 ms/kw. | 771 ms (baza 765) | OK |
| Wzrost kroku (pary) | ≤ 20 ms | 6,5 roku +6 ms (SE 25); 20 lat −75 ms (SE 36) | OK |
| Zapis | v29 → v30 bez błędów; + ≤ 5% | +0,7% (6,5 roku), −1,6% (20 lat); zapis i wczytanie w każdej grze bez błędu | OK |
| Błędy | 0 w 34 grach | 0 błędów JS, 0 naruszeń niezmienników, 0 ujemnej gotówki (C8 i wszystkie serie pośrednie) | OK |

## C1 i C1a: Stolica i podatek miejski

| Miara (6,5 roku, mln PLN na rok) | C0 | C1 | C1a |
|---|---|---|---|
| Podatek od spółek do Stolicy | 9,78 | 10,06 (+2,9%) | 20,19 |
| Dotacja państwa | 5,96 | 6,17 (+3,5%) | 6,02 |
| Saldo roczne Stolicy | 16,34 | 16,83 (+3,0%) | 26,83 |
| Budżet po 5 latach / na końcu | 82,9 / 111,3 | 85,2 / 114,7 | 132,5 / 182,2 |
| Ludność ekonomiczna Stolicy (podatek obywateli do skarbu) | 47 738 | 47 711 (−0,06%) | 47 725 |

20 lat (C1 → C1a): podatek 14,8 → 26,2 mln/rok, budżet Stolicy po 5 / 10 / 20 latach 81 / 198 / 547 → 128 / 295 / 760 mln, dotacje 11,4 → 10,6 mln/rok, przetargi miasta bez zmian (0,95 mln/rok). Marże C1 → C1a: −0,06 pp (SE 0,27); GIG −0,33 (SE 1,40) i −0,36 pp (SE 0,53); upadłości 5,0 → 5,0 na grę (6,5 roku), 11,2 → 11,3 (20 lat). Podwojony podatek przenosi ok. 11 mln PLN rocznie z gotówki spółek do budżetu Stolicy, który i tak głównie się gromadzi (wydaje ok. 1 mln na rok). Ekonomia Stolicy po C1 mieści się w ±5%.

**Uwaga o marżach C0 → C1:** średnia sektorów +0,71 pp (SE 0,28), ale marża ważona +0,39 (SE 0,63), a C1 → C1a −0,06. Błąd średniej sektorów zakłada niezależne sektory, a w jednej grze wszystkie zależą od tej samej koniunktury, więc rzeczywisty błąd jest większy. W C1 nie znalazłem mechanizmu, który podnosiłby marże wszystkich sektorów (dodatkowe dotacje miast to ok. 0,5 mln PLN na rok). Do obserwacji w kontroli.

## Decyzje i liczby zmienione wobec specyfikacji

1. **Bez migracji `city` → Stolica** (polecenie). Stolica dostaje dane z definicji przy nowej grze; testy starych zapisów wykreślone. Testy Z8 i Z10 czytają wersję z `SAVE_FORMAT_VERSION` zamiast stałej 29 (zmiana zamierzona).
2. **Dotacja państwa (1% skarbu) tylko dla Stolicy.** Pozostałe miasta żyją z podatku mieszkańców (25 PLN × `population`) i budżetu startowego (H5). Inaczej doszedłby nowy wydatek skarbu. Przetargi miast spoza Stolicy: łącznie najwyżej 1 na rok (`CITY_OTHER_TENDERS_PER_YEAR`). Wydatki stałe miast proporcjonalne do `population`.
3. **Podatek obywateli do skarbu** czyta dalej tylko `city.population` (Stolica), więc wpływy bez zmian (H4).
4. **Udziały ludności:** PL z mockupu i specyfikacji (otwarte 39,1%, wszystkie 55,2%). DE, US i CZ: te same udziały według kolejności. Miasta otwarte na start: DE Berlin, Hamburg, München, Köln, Frankfurt + Bremerhaven, Kiel, Ingolstadt, Leverkusen, Bonn, Darmstadt; US Washington, New York, Los Angeles, Chicago, Houston + Philadelphia, San Diego, San Jose, Detroit, Dallas, Midland; CZ Praha, Brno, Ostrava, Plzeň, Olomouc + Zlín, Karviná, Opava, Karlovy Vary, Přerov, Most (Most jak Legnica: bez otwartego wojewódzkiego, połączenie z Pragą). Powiatowe US dobrane tak, żeby podpisy się nie nakładały (Philadelphia, Buffalo, Portland (Maine), Hartford zamiast miast przy samym Nowym Jorku i Bostonie). Infrastruktura startowa: Stolica 70, wojewódzkie 56–65, powiatowe 40–54.
5. **Połączenia (C2):** droga ekspresowa 0,9 mln PLN, linia kolejowa 1,4 mln PLN, 4–6 i 5–8 kw.; nie zmieniają przepustowości kraju (jak H15). Odcinek do zamkniętego miasta trafia do planu MI co 5 kw. (od kw. 3), kolej między otwartymi co 2 lata z szansą 50%. Plan MI zostaje ≤ 4 pozycji: odcinek wypiera ostatnią losową pozycję, nigdy sugestii gracza. Koszt odcinków w 20 latach: 11–18 mln PLN na grę.
6. **Tagi (C3):** skutki dla marż liczone ze średnią zero (wagą jest w 0.19.2a liczba mieszkańców), ale do spółek nie trafiają, bo nie ma siedzib (0.19.2b). Zanieczyszczenie od tagów (M12) i od polityk liczone jako odchylenie ze średnią zero, więc poziom kraju się nie przesuwa.
7. **Polityki (C4):** Strefa czystego powietrza działa na zanieczyszczenie miasta (−5); +2% kosztów produkcji i „Przyciąganie inwestorów” wymagają siedzib (0.19.2b). Bezpieczeństwo: policja +1 poziom i −5% budżetu na rok. Turystyka: festyn za 2% budżetu, bez impulsu sektorów (impuls Turystyki to 0.19.3). Mieszkaniowe: atrakcyjność +3. Każde miasto ma 2 polityki od startu (druga według stanu miasta).
8. **Wybory (C4):** wybory burmistrza Stolicy co 4 lata zastąpione wyborami samorządowymi (funkcje zostały dla testów). Kandydat urzędujący +5 do poparcia. Boty wspierają kandydatów rzadko (10%, najwyżej 5 000 PLN). Przychylność trwa 16 kw. Pierwsze wybory: 8 kw. przed albo po wyborach do Sejmu, zależnie od startu kadencji.
9. **Migracja (C5):** odpływ = mieszkańcy × 0,0008 × (średnia atrakcyjność − atrakcyjność miasta), najwyżej 1%; płace: Stolica +15%, wojewódzkie +5%, powiatowe −5%, Centrum finansowe i technologiczne +5%. Wpis w dzienniku raz na rok (3 przepływy), a nie co kwartał, żeby nie zaśmiecać dziennika.
10. **Zdarzenia (C6):** szansa 3% na miasto na kwartał (zamknięte 0,75%, tylko odkrycie złoża), kurs 2 spółek z sektorów tagów ±1%. Mail tylko przy darowiźnie gracza dla miasta.
11. **C7:** punkt infrastruktury kosztuje 150 000 PLN na milion mieszkańców × poziom cen; zużycie 40 × zużycie MI na rok. Bezpieczeństwo: szczebel −3 / 0 / +2. Poziom życia: konsumpcja z płac, zdrowie −0,2 × odchylenie zanieczyszczenia, bezpieczeństwo 0,8 ×, edukacja +6 przy tagu akademickim, informacja 0,1 × odchylenie infrastruktury; każdy czynnik ze średnią zero.
12. **C8:** wiersze miast w wyborach jako `details`/`summary` zamiast przycisku z `aria-expanded`. Kolory partii spoza makiety: Zieloni pomarańczowy, Front Robotniczy czerwony, Ruch Bez Władzy szary, zawsze z ikoną i nazwą.

## Czego nie zrobiłem albo nie sprawdziłem

- **Klasy na miasto** (`classesAdj`, „napływ do klas średnich”, sekcja „Mieszkańcy” z 6 klasami w karcie 48) — niezrobione; karta nie ma tej sekcji.
- Liczby zdarzeń lokalnych na kwartał w seriach (sprawdzone tylko testem).
- Start w DE, US i CZ w interfejsie (sprawdzone tylko dane i test podpisów).
- Gry z graczem (wsparcie kandydatów, darowizny, przychylność w prawdziwym przetargu) — tylko testy.
- Zrzuty: mapa i karta przy 800 px, lista przy 375 px; zakładka wyborów sprawdzona testem DOM.
- Dwa testy 0.14 (T4, T6) raz nie przeszły po C2 i przy kolejnym uruchomieniu przeszły (losowość); później 0 błędów.
- Progi Giniego bez zmian (polecenie).
