# Diagnoza G0 — baza 0.19.2b „Gospodarka miast”

Kod: `zmiany-AI` 36fec4e (0.19.2a scalone), kopia `_baza`. Serie bez interfejsu, 6 naraz: 24 × 6,5 roku (ziarna 1000–1023), 10 × 20 lat (2000–2009). Pliki `b_g0_65a–d`, `b_g0_20a–b` (nie w repozytorium).

## Liczby bazowe

| Miara | 6,5 roku | 20 lat |
|---|---|---|
| GIG (CAGR) | 9,86% (SE 1,11) | 10,31% (SE 0,62) |
| Marża końcowa ważona | 21,96% | 19,88% |
| `earningsIndexCagr` | 7,05% | 6,14% |
| Czas kroku (bez interfejsu, 6 naraz) | 940 ms/kw. | 1287 ms/kw. |
| Zapis | 2,59 mln znaków | 4,00 mln znaków |
| REIT (wynik z dywidendą, CAGR) | mieszany 6,3%, biura 5,7%, zdrowie −8,2%, hotele 1,3% | mieszany 7,7%, biura 7,1%, **zdrowie 1,25%**, hotele 6,0% |
| Błędy JS, niezmienniki, ujemna gotówka | 0 / 0 / 0 | 0 / 0 / 0 |

Na starcie gry nie ma REIT-ów typu `retail` ani `residential` (są tylko GRET mieszany, UOR biura, HOR zdrowie, REJS hotele), więc bramka „pozostałe typy ±1 pp” dotyczy mieszanego, biur i hoteli.

## Diagnoza marż 20 lat

Pytanie: skąd −0,80 pp (0.19.1c wobec 0.19.1b) i −0,44 pp (0.19.2a wobec swojej bazy).

1. **Szum tej samej wersji.** Moja baza G0 i seria C8 z 0.19.2a to ten sam kod i te same ziarna. W 6,5 roku wynik jest identyczny (różnica 0,00 pp we wszystkich miarach), a w 20 latach gry rozchodzą się (kolejność zdarzeń zależna od czasu przeglądarki) i średnia marż sektorów różni się o **−0,24 pp (SE 0,57)**, GIG o +0,26 pp (SE 0,62). Przy 10 grach i 8–9 sektorach z SE ≤ 2 pp sama powtórka daje rozrzut rzędu ±0,5 pp, więc −0,44 pp z 0.19.2a jest w szumie.
2. **Limit dopłaty do prądu (0.19.1c S1) jako mechanizm.** Ramię `b_nocap_20` (ten sam kod z dawną dopłatą bez limitu, przez `--patch`) wobec bazy: średnia odchyłek marż sektorów **−0,11 pp (SE 0,60)**, za to **marża końcowa ważona +1,65 pp (SE 0,81)**, GIG −0,26 pp (SE 0,70). Limit podnosi więc cenę prądu dla dużych odbiorców (Chemia i Transport: −2,1 pp w bazie wobec bez limitu, w szumie pojedynczo), co widać w marży ważonej, ale nie w średniej sektorów, którą mierzy bramka.
3. **Usunięcie Włoskiej Giełdy i SL/TP** nie dotyka wyniku spółek krajowych (model przychodów i marż ich nie czyta), więc nie badałem ich osobną serią.

**Wniosek:** −0,80 pp z 0.19.1c to 1,6 SE i mieści się w rozrzucie powtórki (punkt 1); jedyny znaleziony mechanizm (limit dopłaty) jest zamierzony (bez pieniędzy z niczego, zasada skarbu) i nie przesuwa średniej sektorów. **Bez poprawki kodu** — cofnięcie limitu złamałoby zasadę skarbu. Bramka marż 20 lat dla 0.19.2b porównuje z tą bazą G0 (te same ziarna), a ocena uwzględnia szum powtórki ±0,5 pp.
