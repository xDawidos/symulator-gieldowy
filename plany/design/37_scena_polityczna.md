# 37. Scena polityczna (Państwo → Prawo → Kraj; 0.19.1a A1, A7) — zaakceptowana 2026-11-25

Makieta: [makiety/37_scena_polityczna.html](makiety/37_scena_polityczna.html) (samodzielna). Spec: `plany/plan_0.19.1_specyfikacja.md`, „Partie w kraju startowym”. Karta **zastępuje dzisiejszą kartę „Partie”** (`renderPartyBars` w `renderCountryPanel`). Karta „Polityka” w zakładce Makro traci formularz darowizny (przechodzi do panelu 38) i zostaje z odnośnikiem do tej karty.

## Co pokazuje karta
| Część | Treść | Dane | Markup / ARIA |
|---|---|---|---|
| Nagłówek | rząd, koalicjant, suma głosów, kadencja „kwartał 9 z 16”, data wyborów; przycisk Lobbing (panel 38) | `macro.election` | `article[aria-labelledby]`, `button[aria-expanded][aria-controls]` |
| Partie na scenie | 6 wierszy: ikona typu, nazwa, typ słowem, rola słowem z ikoną (rząd / koalicja / opozycja), poparcie liczbą i słowem, pasek z kreską progu 5% | `macro.election.parties`, `election.support` | `ol.ps-parties[aria-label]`, `.meter[role=img]` z pełnym opisem |
| Zagrożona wyjściem | przy partii poniżej 5% wiersz z ikoną: „Zagrożona: raz poniżej progu” | `dropWatch` | `.risk` |
| Program ekonomiczny | sektory lubiane (▲ i %), nielubiane (▼ i % albo „brak”), bank centralny, handel słowem, koalicjant (jego ustawy) | `RULING_PARTIES[id].econ` | `.ps-prog` |
| Poza sceną | 3 typy z puli z nazwą, typem i znacznikiem „bez poparcia”; bez warunków wejścia | pula 9 typów | `ul.ps-pool[aria-label]` |
| Ostatnie wydarzenie | ikona, partia i nazwa, kwartał, skutek | `PARTY_EVENTS` | `li.ev` |
| Kampania | pasek „Kampania wyborcza” z przyciskiem „Sponsoring i lobbing”; główną liczbą partii jest sondaż (±2 pp), obok wynik poprzednich wyborów i „Twoje pakiety: 2 z 3” bursztynem (R4) | `election.campaign`, sondaż | `.ps-camp`, `.poll` |
| Zmiana sceny | notka przez 8 kw.: kto wypadł (wynik) i kto wszedł | wpis wyborów | `.note` |

Poparcie słowem: silne ≥ 25%, średnie ≥ 15%, słabe ≥ 5%, margines poniżej 5%. Kolejność: rząd, koalicja, opozycja malejąco. Telefon i wąsko (≤ 860 px): jedna kolumna.

## Nazwy nowych partii (zaakceptowane 2026-11-25)
Technokraci: **Partia Ekspertów**; libertarianie: **Liga Wolnej Gospodarki**; komuniści: **Front Robotniczy**; anarchiści: **Ruch Bez Władzy**. Ikony typów: `rynek`, `panstwo`, `klienci`, `serce`, `badania`, `lisc`, `lombard`, `piesc`, `blokada` (wszystkie są w sprite).

## Decyzje użytkownika (2026-11-25)
- **Bez objaśnień mechaniki w UI** (dotyczy całego zestawu 0.19.1): karta pokazuje stan i liczby, bez wzorów, warunków i przykładów. Zasady działania są w tym pliku i w Akademii.
- Wypadły: wiersz „Pozostałe” i średnia rynku, dopisek przy handlu, wymagania wejścia partii, objaśnienie kreski progu.

## Testy DOM
- 6 wierszy partii, każdy z typem, rolą słowem, liczbą i słowem poparcia; brak emoji.
- `.risk` tylko przy `dropWatch` = 1; partia rdzenia (`market`, `state`, `people`) nigdy go nie ma.
- Pula ma 3 wiersze „bez poparcia”, bez warunków wejścia w DOM. Pod listą jest tylko „Próg wyborczy 5%”.
- Pasek kampanii tylko przy `election.campaign`; pakiety gracza widoczne tylko przy ≥ 1 pakiecie.
- W `renderCountryPanel` nie ma już drugiej listy partii.

## Dla czatu kodu
- Daty w makietach („R8 kw.2”) są skrótem; w grze używaj `formatQuarterDate`.
