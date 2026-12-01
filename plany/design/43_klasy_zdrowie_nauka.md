# 43. Klasy, zdrowie i nauka (Państwo → Prawo → Kraj; 0.19.1b B1, B2, B4) — zaakceptowana 2026-11-25

Makieta: [makiety/43_klasy_zdrowie_nauka.html](makiety/43_klasy_zdrowie_nauka.html) (samodzielna). Spec: `plany/plan_0.19.1_specyfikacja.md`, 0.19.1b. Cztery karty w `renderCountryPanel`: „Struktura społeczna” zastępuje `renderSocietyClassBar` z opisem, „Nauka” zastępuje kartę „Edukacja” (edukacja jest jej źródłem), „Zdrowie” jest nowa, a „Poziom życia” przechodzi tu z zakładki Energia (`renderLifeCard`; w pasku Energii zostaje liczba).

## Co pokazuje
| Karta | Treść | Dane | Markup / ARIA |
|---|---|---|---|
| Struktura społeczna | 6 klas: udział dziś, pasek z kreską startu (pełna) i celu (przerywana), trend 4 kw. ze znakiem ▲▼■ i pp; legenda | `society.classes`, `SOCIETY_CLASSES.start`, `society.classTarget` | `ul.cls`, `.meter[role=img]` z dziś, start, cel |
| Nierówności | Gini słowem i liczbą, zmiana w 4 kw., pasek | nowe (B1) | `.meter[role=img]` |
| Zdrowie, Nauka | indeks słowem i liczbą, zmiana w 4 kw., pasek; źródła z liczbą ze znakiem (suma = indeks); 3 skutki liczbą | `society.health`, `society.science` | `dl.kv` |
| Spin-offy uczelni | nazwa, „z uczelni”, uczelnia i sektor, kwartał; pusto: „brak” | Inkubator | `li.ev` |
| Poziom życia | indeks, zmiana; 5 czynników z wartością, paskiem i źródłem; wiersz „Zaniedbana infrastruktura −3”, gdy działa | `getLifeFactors` | `ul.fx[aria-label]` |

Słowa indeksów: wysoki ≥ 70, dobry ≥ 55, przeciętny ≥ 40, niski. Gini: wysokie > 0,38, umiarkowane ≥ 0,28, niskie. Bez objaśnień mechaniki (decyzja z 2026-11-25). Wąsko ≤ 860 px: jedna kolumna. Ikony SVG zamiast `SOCIETY_CLASSES.icon` i emoji w kartach Kraju.

## Testy DOM
- 6 klas; suma udziałów 100% ± 0,1; każda z trendem ze znakiem; w `aria-label` dziś, start i cel.
- Słowo Giniego zgodne z progami 0,28 i 0,38.
- Suma źródeł = indeks (± 1) dla zdrowia i nauki; 5 czynników życia, średnia (z karą) = poziom życia ± 1.
- Wiersz kary tylko przy poziomie infrastruktury 0–1 przez ≥ 4 kw.
- „Poziom życia” jako karta jest tylko w Kraju. Brak emoji.

## Dla czatu kodu
- **Gini:** z dzisiejszych `start` i `weight` wychodzi ok. 0,22, a nie 0,30 ze specyfikacji. **Rozstrzygnięte (dyrygent, 2026-11-25):** Gini = wartość z klas + stała 0,08 za rozrzut w klasach (start ok. 0,30); progi 0,28 i 0,38 oraz makieta zostają.
- Indeksy muszą dać się rozłożyć na sumę źródeł, więc licz je addytywnie (zapisz składniki kwartału, żeby karta nie liczyła ich drugi raz).
- Historia 4 kw. dla klas, Giniego, zdrowia, nauki i życia (`society.history` już jest, poziom życia ma `lifeHist`).
- Wartości źródeł i skutków w makiecie są przykładowe.
