# Diagnoza społeczeństwa 0.19.1b (B0)

Kod bazy: start gałęzi 0a2d6d3 (0.19.1a po kontroli). Testy przed B0: **1226/1226**. Sonda `soc` i parametr `seed` w `tests/przebiegi.html`, `--seed` w `run_przebiegi.mjs`, pole `target` w kolejce.
Serie: 24 × 6,5 roku i 9 × 20 lat (kolejka, 4 procesy; dziesiąta gra stanęła w 58. kwartale na błędzie sprzed wersji, niżej) oraz 6 × 20 lat z pomiaru czasu (szeregowo). Razem 15 gier 20-letnich.

## Czas kroku 0.19.1a (nierozstrzygnięty w AK)

Pary tych samych ziaren, 81 kw., szeregowo, na przemian, nic innego w tle (ms/kw.):

| Para | 084fe52 | 0a2d6d3 | Δ | spółki na końcu |
|---|---|---|---|---|
| 1 | 1120 | 1197 | +77 | 149 → 162 |
| 2 | 1287 | 1244 | −43 | 163 → 123 |
| 3 | 1310 | 1265 | −45 | 167 → 162 |
| 4 | 1214 | 1296 | +82 | 158 → 163 |
| 5 | 1418 | 1320 | −98 | 173 → 171 |
| 6 | 1141 | 1155 | +14 | 152 → 163 |
| średnia | 1248 | 1246 | **−2 (SE 30)** | |

**Wniosek:** wzrostu nie widać; +87 ms z AK to rozrzut gier. Ziarno zrównuje start, ale gry rozchodzą się po pierwszej zmianie kolejności losowań, więc różnice w parze wynikają głównie z liczby spółek. Przy SE 30 ms próg 20 ms nie jest potwierdzony statystycznie (przedział 95% ok. ±60 ms), a średnia jest poniżej progu.

## Klasy i gospodarka (15 gier × 20 lat, średnie)

| Rok | biedna | śr. niższa | średnia | śr. wyższa | zamożna | b. zamożna | 3 klasy razem | Gini | popyt | płace realne | edukacja | poziom życia |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | 22,0 | 26,0 | 24,0 | 15,0 | 10,0 | 3,0 | 49,0 | 0,300 | 1,000 | 1,000 | 55 | 55 (rok 2) |
| 4 | 21,8 | 27,1 | 23,5 | 14,9 | 9,7 | 3,0 | 48,1 | 0,299 | 0,992 | 0,996 | 64 | 57,6 |
| 10 | 22,5 | 28,0 | 22,9 | 14,5 | 9,3 | 2,8 | 46,7 | 0,297 | 0,979 | 0,988 | 75 | 62,2 |
| 20 | 23,1 | 28,4 | 22,5 | 14,2 | 9,0 | 2,7 | 45,7 | 0,296 | 0,968 | 0,986 | 77 | 66,4 |

„3 klasy razem” (średnia, wyższa średnia, zamożna): **−3,27 pp (SE 0,14)**, spadek w 15 z 15 gier; w 6,5 roku −1,95 pp.

### Dlaczego realna gospodarka nie rośnie

1. **PKB:** średnio **0,97% rocznie** (gry 0,6–1,3%), a nie 3%. Fazy cyklu: ekspansja 2,85%, przegrzanie 1,66%, ożywienie 1,53%, recesja −2,62%. Recesja zajmuje 26% kwartałów, więc widełki `CYCLE_PHASES` same dają ok. 1%.
2. **Płace realne** mają powrót 5%/kw. do 1,0 (`WAGE_REVERSION`), bez trendu wydajności: 0,986 po 20 latach. Ludność +12%, więc dochód na mieszkańca rośnie ok. 7–10% w 20 lat.
3. **Przesunięcie klas miało złe zero:** progi „PKB 2%, bezrobocie 6%, inflacja 2,5%” wobec średnich gry 0,97% / 7,2% / 3,0%. Średnie przesunięcie wynosiło **−0,42% na kwartał**, czyli stały spadek niezależny od powrotu.
4. **`CLASS_REVERSION` 3%** tłumił ten spadek. Odtworzenie tych samych gier poza grą (te same PKB, bezrobocie, ustawy i migracja): powrót 3% → −2,1…−3,3 pp, sam powrót 1% → −3,8…−5,7 pp, powrót 1% i cel z dochodu ze wzorami bez zmian → −5,6 pp. **Zmiana tylko CLASS_REVERSION pogorszyłaby wynik.**
5. **Dryf do klasy bardzo zamożnej:** awans liczony od klasy niższej (10%), spadek od wyższej (3%), więc sam cykl o średniej zero zwiększa najwyższą klasę (3,0 → 4,2% przy powrocie 1%).
6. Ustawy startowe (płaca minimalna, mieszkania) dawały stałe +0,35% biednych na kwartał, przez co baza nie była neutralna.

### Wnioski dla B1

- Zero przesunięcia na średnich cyklu (1%, 7%, 3%), współczynniki 0,2 / 0,1 / 0,2, edukacja 0,0001 na punkt ponad 60; ustawy liczone od poziomu startowego; przepływ przez granicę klas od mniejszej klasy.
- **Bramka „PKB ≥ 2,5%: +3–8 pp” nie ma próby w grze** (najwyższa średnia 20-letnia 1,31%). Sprawdzamy ją w teście z narzuconą ścieżką PKB (2,5%, 80 kw.) oraz seriami: w warunkach gry odtworzenie daje +0,1 pp (−1,1…+1,0). Podniesienie PKB cyklu zmieniałoby GIG i zakres wersji, więc nie ruszamy.
- `CLASS_VOTE` nie wymaga przestrojenia: struktura po B1 zostaje przy startowej (baza dawała −3 pp), skutek dla poparcia bazowego < 0,5 pp.

## Budżet (do B3, D4)

Udział programów socjalnych w dochodach: rok 1 **10,4%**, kw. 2–5 **13,5%**, rok 2 31%, rok 3 45%, rok 5 59% (limit = baza podatkowa). Skarb rośnie od ok. 0 do 1,6 mld PLN. Oświata i zdrowie mają po 30% programów, czyli **4,0% dochodów każde na starcie** (kw. 2–5). Poziom 2 ministerstw = 4,0%, pozostałe proporcjonalnie do makiety: 2,0 / 3,0 / 4,0 / 5,0 / 6,0%. Późniejszy wzrost programów (nadwyżka skarbu) nie jest „poziomem startowym”; skutek dla skarbu mierzymy w B5.

## Baza do bramek 0.19.1b

| Miara | 6,5 roku | 20 lat |
|---|---|---|
| GIG | 9,47% (SE 0,70) | 10,30% (SE 0,33) |
| Rządzi Rynkowa / Blok / Ludowcy / inni | 56,9 / 37,5 / 0,6 / 4,9 | 58,8 / 31,0 / 6,3 / 4,0 |
| Zmiany partii rządzącej / wybory (reelekcja) | 31 / ok. 45 (30%) | 58 / 75 (23%) |
| Poziom życia rośnie | 100% gier | 100% gier |
| Ujemny skarb | 0 kw. | 2 kw. |
| Zanieczyszczenie na końcu | 46 | 63 |
| Czas kroku | 960 (4 procesy) | 1246 szeregowo |

**Błąd sprzed wersji:** `companies.js:6396` `stock.departments.research.level` bez sprawdzenia `research` rzuca wyjątek w tyknięciu tygodnia i zatrzymuje grę (1 z 40 gier). Poprawiony przy B2 w tej samej linii tempa badań.
