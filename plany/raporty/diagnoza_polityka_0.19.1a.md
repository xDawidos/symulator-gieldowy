# Diagnoza polityki 0.19.1a (A0)

Baza zmierzona **po poprawkach AP (084fe52)**, nie na 882467f (zgodnie ze specyfikacją: A0 mierzy grę po AP, rozstrzygnięcie dyrygenta nr 4). Kod bazy to kopia drzewa 084fe52, sonda `politics` z bieżącego `tests/przebiegi.html` (ta sama dla wszystkich serii). Serie: 24 × 6,5 roku (27 kw.) i 10 × 20 lat (81 kw.), bez presetu, 4 procesy naraz.

| Miara | 6,5 roku | 20 lat |
|---|---|---|
| GIG (średnia, SE) | 8,82% (0,83) | 9,97% (0,49) |
| Marża końcowa ważona | 22,4% | 19,6% |
| Rządzi (% kwartałów): Koalicja Rynkowa / Blok / Ludowcy / Socjaldemokraci / Zieloni | 58,6 / 36,8 / 4,6 / 0 / 0 | 54,4 / 30,9 / 12,8 / 0 / 2,0 |
| U władzy z koalicją: Rynkowa / Blok / Ludowcy / Socjaldemokraci / Zieloni | 58,6 / 58,8 / 16,7 / 32,0 / 3,3 | 54,4 / 67,4 / 25,5 / 27,2 / 13,9 |
| Partie spoza rdzenia u władzy | 35,3% | 41,1% |
| Koalicje | 69% kwartałów | 88% kwartałów |
| Reelekcja | 18% (44 wybory) | 28% (50 wyborów) |
| Gry ze zmianą sceny | 4% | 30% |
| Poziom infrastruktury | 2,006 | 2,126 |
| Udział obronny | 2,563% | 2,572% |
| Zanieczyszczenie na końcu | 48,0 (SE 2,4) | 63,4 (SE 6,9) |
| Bezrobocie | 6,9% | 7,3% |
| Czas kroku (4 procesy naraz) | 965 ms/kw. | 1528 ms/kw. |
| Błędy JS, kroki z błędem, niezmienniki | 0 | 0 |

## Wnioski dla bramek

1. **Partie spoza rdzenia u władzy:** baza ma 35–41% kwartałów (głównie Socjaldemokraci jako koalicjant lewicy, `SOCIAL_COALITION_MIN`), więc widełki AK 10–30% nie są osiągalne bez zmiany reguły koalicji. Oceniamy odchylenie od A0.
2. **Reelekcja ma duży błąd:** 44–50 wyborów daje SE ok. 6 pp, a bramka to ±5 pp. Do oceny wyborów łączymy serie kolejnych części z tym samym modelem głosowania.
3. **GIG:** SE 0,8 pp w serii 6,5 roku i 0,5 pp w 20 lat, więc ±0,3 pp leży w szumie (jak w kontroli 0.18.9). Oceniamy różnicę względem SE.
4. **Darowizny:** P0 specyfikacji mówi, że darowizna nie zmienia poparcia. W kodzie zmieniała: `computePartySupport` dodawał do 10 pp za 2% aktywów. W A5 zastąpiły to pakiety (+5% względnie).
5. **`defenseShare` Bloku Państwowego = 0,035**, czyli poziom 4 MOiB (rozstrzygnięcie dyrygenta nr 1).
6. **Opłata „Niska” to 0,3% przychodu** (`CLIMATE_FEES[1] = 0,003`), a nie 0,5% jak w opisie ETS. W A3 zostaje P0 = 0,5%.
7. **Zanieczyszczenie** w 10 grach ma SE ok. 7 pkt, więc bramka 66 wymaga łączenia serii.
