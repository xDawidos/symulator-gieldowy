# 40. Polityka kraju obcego (Państwo → Rynki, karta kraju; 0.19.1a A8, A9) — zaakceptowana 2026-11-25

Makieta: [makiety/40_polityka_kraju.html](makiety/40_polityka_kraju.html) (samodzielna). Spec: „Kraje obce: lekki model i wydarzenia”. Sekcja „Polityka” na końcu `renderCountryCard` (`countries_ui.js`), tylko dla krajów otwartych i nie dla kraju startowego.

## Co pokazuje sekcja
| Część | Treść | Dane | Markup / ARIA |
|---|---|---|---|
| Partie | 3 typy słowem, rządząca „: rząd” z ikoną korony; CN jedna partia „: rządzi stale” | `pol.parties`, `pol.ruling` | `role=list`, `role=listitem` |
| Kadencja | „kwartał 7 z 16, wybory za 10 kw.”; CN „Bez wyborów” | `pol.termLeft` | `p.cp-term` |
| Koniunktura | słowem, liczbą i paskiem od środka (−1…+1) | `pol.econ` | `.meter.mid[role=img]` |
| Saldo budżetu | słowem i w % PKB | `pol.budget` | — |
| Nastawienie do Polski | słowem, liczbą i paskiem (−100…+100), powody jako znaczniki z liczbą, skutki: cena biletu i zgoda nadzoru | `pol.stance` | `.meter.mid[role=img]`, `ul.cp-why[aria-label]` |
| Program partii | premia rynku, stopa, wydatki na obronę, handel słowem | program partii | `dl.kv` |
| Ostatnie wydarzenia | najwyżej 3: ikona, nazwa, kwartał, skutek; pusto: „brak” | `pol.lastEvent` | `li.ev` |

Słowa: koniunktura recesja < −0,5, słaba < −0,15, przeciętna ≤ 0,15, dobra ≤ 0,5, boom. Budżet: nadwyżka, deficyt umiarkowany (> −3%), wysoki (> −5%), bardzo wysoki. Nastawienie: wrogie ≤ −50, chłodne < −15, neutralne ≤ 15, przychylne < 50, przyjazne.

## Decyzje użytkownika (2026-11-25)
- **Bez objaśnień mechaniki w UI** (dotyczy całego zestawu 0.19.1): karta pokazuje stan i liczby, bez wzorów, warunków i przykładów. Zasady działania są w tym pliku i w Akademii.
- Wypadła szansa, że rząd zostanie, i dopiski objaśniające.

## Testy DOM
- Kraj otwarty ma 3 partie i dokładnie jedną rządzącą; CN ma 1 partię, „Bez wyborów”.
- Znak liczby zgadza się ze słowem (np. nastawienie −22 = „chłodne”); suma powodów = nastawienie.
- Najwyżej 3 wydarzenia; przy braku „brak”.
- W DOM nie ma szansy utrzymania władzy.
- Kraj startowy i kraje zamknięte nie mają sekcji. Brak emoji.

## Dla czatu kodu
- Spec trzyma w stanie jedno `lastEvent`. Makieta pokazuje do 3, więc potrzebna jest krótka lista (`pol.events`, 3 ostatnie) oraz lista powodów nastawienia (źródło i liczba). Jeśli to za dużo do zapisu: zostaw 1 wydarzenie i 2 największe powody.
- Cena biletu liniowo z nastawienia: ±20% na krańcach (−22 → o 4% droższy).
- „Prezydent idiota” ze specyfikacji nazywa się w UI „Prezydent-celebryta”.
