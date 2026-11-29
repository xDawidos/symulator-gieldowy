# 52. Usługi lokalne i handel w mieście (0.19.2b G2, G3, G4, G6, G7) — zaakceptowana 2026-11-29 (poprawki z 0e6a238 zaakceptowane 2026-11-29)

Makieta: [makiety/52_uslugi_handel_miasta.html](makiety/52_uslugi_handel_miasta.html) (samodzielna). Spec: `plan_0.19.2_specyfikacja.md`, 0.19.2b. Karta miasta (48) dostaje podzakładki **Przegląd** (widok z 48 bez zmian) i **Gospodarka** (ta makieta). Miasto zamknięte nie ma podzakładki Gospodarka.

## Co pokazuje
Kolejność kart (uwaga użytkownika 2026-11-28): Pojemność, Usługi lokalne, Nauka i zdrowie, Handel, Prąd.

| Karta | Treść | Dane | Markup / ARIA |
|---|---|---|---|
| Pojemność | słowo, „74 z 100”, pasek; zajęcie według rodzaju (siedziby 0,4, oddziały 0,2, zakłady 3, magazyny 2, galerie 3, szpitale i uczelnia 2, osiedla) z liczbą obiektów; przy przekroczeniu skutki ▲▼; „23 siedziby · 31 oddziałów”, „Spółki w mieście” | `capacity` (G2) | `dl.kv`, znaczniki ze słowem i liczbą |
| Usługi lokalne | Bezpieczeństwo, Komunalne, Opieka: słowo, %, pasek z kreską kraju, źródło; **Infrastruktura miejska**: metro, tramwaje, autobusy, kolej podmiejska albo regionalna, łącza: stan słowem („są”, „brak”, „2 linie”, „w budowie 40%” z paskiem) | `coverage` (G3), `broadband` (G7), transport miejski (nowe) | `dl.kv` |
| Nauka i zdrowie | indeks nauki i zdrowia miasta z kreską kraju, „Uczelnia: jest / brak”, „Zaawansowana produkcja: dostępna / niedostępna”, instytuty i szpitale z właścicielem | G6 | `dl.kv`, `ul.obj` |
| Handel | pokrycie powierzchni słowem i %, podział sprzedaży (galerie, sieci handlowe, e-commerce) paskiem i liczbami; przy braku „▼ 11% popytu na dobra codzienne” (spadek popytu `D_g` z grafu) i przetarg na galerię. Bez listy galerii | `retailArea` (G4) | pasek dzielony `role=img` |
| Prąd | tylko zużycie (domy, spółki, razem) i produkcja (według rodzaju elektrowni, razem; „0 GW” bez elektrowni) | G7 | `dl.kv` |

Łącza nie mają osobnej karty: są wierszem infrastruktury miejskiej. Skutki z modelu (informacja w poziomie życia, udział e-commerce) widać w tych miejscach, nie przy łączach.

Słowa pokrycia: od 95% „pełne”, 80–94% „dobre”, 60–79% „braki”, poniżej „duże braki”. Słowa pojemności jak w 51.

## Testy DOM
- Suma wierszy zajęcia = liczba „zajęte” ± 0,1. Skutki przekroczenia tylko przy zajęte > pula.
- Podział sprzedaży = 100%. „▼ … popytu” tylko przy pokryciu < 80%.
- „Zaawansowana produkcja: dostępna” dokładnie wtedy, gdy indeks nauki ≥ 50; „niedostępna” = zdolność kat. 4 z tego miasta nie wchodzi do grafu (próg zero-jedynkowy).
- Zużycie razem = domy + spółki; produkcja razem = suma rodzajów.
- Uczelnia najwyżej 1 na miasto. Brak emoji; każdy pasek ma liczbę i słowo obok.

## Dla czatu kodu
- **Podzakładki karty miasta** (Przegląd, Gospodarka) zamiast dokładania 6 kart do 48: karta 48 ma już 8 kart.
- **Pojemność** pokazana tu, bo 0.19.2b liczy ją od G2. Makieta 58 (0.19.2d) rozbuduje ją o budynki i działki.
- **Transport miejski (metro, tramwaje, autobusy, kolej) nie ma modelu w specyfikacji** (prośba użytkownika 2026-11-28). Na razie stan słowem z danych miasta; skutek i budowa do planowania.
- Lokalny blackout (model B7) zostaje w kodzie, ale karta Prąd go nie pokazuje; informuje o nim dziennik i zdarzenie miasta (50).
- Źródło „Komunalne” to spółki miejskie, liczbą („9 spółek miejskich”, „1 spółka miejska”), bez nazw OTC (BD5); w miastach bez nich „budżet miasta”.
