# 64. Katalog i karta projektu spółki (0.19.3a PR1, PR2, PR3, PR4, PR7) — zaakceptowana 2026-12-01

Makieta: [makiety/64_projekty_spolki.html](makiety/64_projekty_spolki.html) (samodzielna). Spec: `plan_0.19.3_specyfikacja.md`, 0.19.3a. Przebudowa dzisiejszego panelu inwestycji (`renderInvestmentPanel`, okno Inwestycje i Zarządzanie karty spółki), bez nowego okna.

## Co pokazuje
| Część | Treść | Dane | Markup / ARIA |
|---|---|---|---|
| Pasek | gotówka spółki, wolny kredyt, przychód roczny, „W toku 2 z 3” | warunek gotówki PR2 | `.cash` |
| Filtry | Wszystkie, sektor, podsektory z grafu, Ogólne | grupy PR1 | `button[aria-pressed]` |
| Katalog | ikona SVG, nazwa, grupa; koszt „4,2% przychodu” i kwota; czas w kw.; premia „przychód +5% · średnia” i utrzymanie na kw.; zwrot w latach; wsad z grafu (stal, tarcica, cement, maszyny) ze stanem „niedobór” z ikoną; akcja „Zleć” albo stan (w toku, dział rozwoju N, brak środków) | PR1–PR4 | `ul.ct`, na wąskim bloki |
| Karta w toku | 4 etapy z datami (Projekt, Budowa, Wyposażenie, Rozruch), znacznik „opóźnienie +1 kw.”; koszt planowany i teraz (wyposażenie +x%), odbiór z planem, premia, utrzymanie, zwrot; wsad z grafu: dobro, stan, % dostarczone z paskiem; dopłata funduszu (jak dziś) | PR4, PR7 | `ol.stg` z `aria-current` |
| Karta po odbiorze | „działa”, koszt, jakość, premia, utrzymanie, ostatni kwartał i łącznie, zwrot z planem, udział funduszu w zysku bursztynem | `operatingInvestments` | `dl.kv` |
| Gazeta | odbiór projektu ≥ 10% przychodu: tytuł, koszt i udział przychodu, czas, ▲ premia, utrzymanie, „Karta spółki” | PR7 | `.gz` |

Premia słowem: do 2% mała, 3–5% średnia, od 6% duża. Kolejność katalogu: zwrot rosnąco.

## Testy DOM
- Każda pozycja ma ikonę SVG i koszt jako % przychodu oraz kwotę (± 1 PLN).
- Zwrot w latach z tej samej oceny co wybór botów (PR2: zysk z premii po marży spółki minus utrzymanie); katalog posortowany według niego.
- Pozycja bez budowy nie ma wsadu („—”). „niedobór” przy b < 0,9 dobra.
- Opóźnienie i wzrost kosztu wyposażenia tylko przy niedoborze stali.
- Wpis Gazety tylko przy koszcie ≥ 10% przychodu. Brak emoji.

## Dla czatu kodu
- Kolumna „Oczek. zwrot % / rok” z dzisiejszego panelu staje się „Zwrot” w latach.
- Spółka bez kontroli funduszu: katalog do odczytu bez przycisków (jak 36: „Zgłoś na walne”).
- Liczby w makiecie przykładowe (Motopol, przychód 2,4 mln PLN).
