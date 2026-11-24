# 44. Ministerstwa Zdrowia i Nauki (Państwo → Gospodarka → Przegląd; 0.19.1b B3) — zaakceptowana 2026-11-25

Makieta: [makiety/44_ministerstwa_zdrowia_nauki.html](makiety/44_ministerstwa_zdrowia_nauki.html) (samodzielna). Wzór: 32 i 42, te same klasy CSS co w 42. Karty stoją pod MOiB. Panel Lobbing z makiety 38 z wybranym ministerstwem.

## Co pokazuje karta (jednakowa dla obu)
| Część | Treść | Dane | Markup / ARIA |
|---|---|---|---|
| Nagłówek | nazwa, minister i partia, Lobbing | `ministries.health`, `ministries.science` | `button[aria-expanded][aria-controls]` |
| Finansowanie | poziom słowem i % wpływów, „poziom 3 z 5”, skala, program partii; reguła tylko gdy działa, jako znacznik („zdrowie 37”, „niedobór specjalistów 1,16”) | `level`, reguła stanu | `.steps[role=img]` |
| Budżet ministerstwa | przydział, wydane, przeniesione, saldo z paskiem do limitu 4 przydziałów (46) | `budget` | `dl.kv`, `.meter[role=img]` |
| Indeks | zdrowie albo nauka: słowo, liczba, zmiana, pasek, wkład ministerstwa | 43 | `.meter[role=img]` |
| Odbiorcy | szpitale: SZK, publiczne; uczelnie: Uniwersytet Nadmorski, Kampus Technologiczny; kwoty | wydatki | `ul.rec[aria-label]` |
| Program sektora | blok z 46 (Zdrowie: Medycyna; Nauka: Badania, Technologia) | `program` | `.prg` |
| Budżet państwa | dwie nowe linie; „Oświata” i „Ochrona zdrowia” znikają, „Wsparcie rodzin” zostaje | `budget` | `dl` |

Poziomy: niedofinansowane, oszczędne, standardowe, wysokie, priorytet. Upaństwowienie (Zdrowie: Medycyna): blok z 46.

## Testy DOM
- Dwie karty z poziomem słowem i „poziom N z 5”; znacznik reguły tylko, gdy reguła działa.
- Saldo = przeniesione + przydział − wydane; suma odbiorców i programu = wydane (± 0,01 mln).
- Indeks i wkład ministerstwa jak w makiecie 43.
- W Budżecie państwa linie czterech ministerstw i „Wsparcie rodzin”, bez „Oświaty” i „Ochrony zdrowia”. Brak emoji.

## Dla czatu kodu
- **Udziały poziomów** (1,0 / 1,5 / 2,0 / 2,5 / 3,0% wpływów) i kwoty są przykładowe. **Rozstrzygnięte (dyrygent, 2026-11-25):** udziały ustali pomiar B0; poziom startowy = dzisiejsze programy ± 10%.
- Sektory programów finansowania też są propozycją (specyfikacja: „Zdrowie i Nauka w 0.19.1b”).
- „Szpitale publiczne (N)” to liczba szpitali bez SZK z B2. W 0.19.2 zastąpią je szpitale miast.
- W ustawach (31) grupa „Polityki ministerstw” dostaje w 0.19.1b dwa wiersze: „Finansowanie zdrowia” i „Finansowanie nauki”, tym samym komponentem (skrót: „4 z 23”).
