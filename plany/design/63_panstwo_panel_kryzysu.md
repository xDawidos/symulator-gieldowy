# 63. Państwo po porządkach i panel kryzysu (0.19.1c Z4, Z6, Q1) — zaakceptowana 2026-11-25

Makieta: [makiety/63_panstwo_panel_kryzysu.html](makiety/63_panstwo_panel_kryzysu.html) (samodzielna, panel kryzysu i „Więcej informacji” klikalne). Stan po 0.19.1a i 0.19.1b: pasuje do 31, 37, 42–44 i 46. Szyna z makiety 19.

## Państwo
| Część | Treść | Dane | Markup / ARIA |
|---|---|---|---|
| Szyna | Gospodarka: Przegląd, Energia, Łańcuchy; Prawo: Kraj, Podatki, Nadzór; Programy: Program emerytalny, Projekty specjalne, Historia działań; Rynki. „Makro” znika | `STATE_TAB_GROUPS` | jak dziś |
| Nagłówek i pasek liczb | zdanie o rządzie i wyborach; pasek: Skarb Państwa, koniunktura, rząd, korupcja, spółki państwowe (bez stopy i inflacji) | `getStateHeadline`, `state-ticker` | — |
| Kraj | kolejność: Scena polityczna (37), społeczeństwo (43), Ustawy (31) i Budżet (44, 46), Rynek pracy bez bezrobocia w nagłówku, „Więcej informacji” | — | — |
| Więcej informacji | zwinięte; tabela 9 wskaźników: teraz i „Na co wpływa” jednym zdaniem (decyzja Q1) | populacja, migracja, edukacja, niedobór, popyt, inflacja, bezrobocie, PKB r/r, stopa | `button[aria-expanded][aria-controls]`, `table` |
| Przegląd | dochodzi „Cykle sektorów”; z karty Koniunktura znika zmiana PKB; odblokowanie (Analityk Finansowy 1) jak dziś | `macro.sectorCycles` | `.cyc` |
| Nadzór | Policja (nowy opis), KNF, UEiE z ikonami SVG, Wojny PR, zasady KNF; bez karty mafii, bez „Wpływów mafii” w pasku, bez „Ostatnich wykryć” | `renderOversightPanel` | — |
| Projekty specjalne | treść `city-content-special` bez zmian, zakładka w Mieście znika | `renderCitySpecialProjects` | — |
| Historia działań | wpisy z ikoną i datą, bez zdania wstępnego | `eventLog` kategorii `state` | `ul.lst` |

Z Makro: posiedzenia i stopa są w Banku (21), polityka i wybory w 37, darowizna w 38, reszta w „Więcej informacji”.

## Panel kryzysu
| Część | Treść | Dane | Markup / ARIA |
|---|---|---|---|
| Panel | lewy dolny róg (prawy zajmuje `.notif-bar`), 300 px, nie modalny: ikona linii, nazwa, etap słowem i „etap 3 z 6”, odcinki, sektory ▼ i ▲ | `crisisLine`, `CRISIS_LINES`, `CRISIS_STAGE_NAMES` | `aside[role=region][aria-label]`, `.steps[role=img]` |
| Zwiń i rozwiń | przycisk zwija do plakietki „Kryzys bankowy 3 z 6”, plakietka rozwija; stan pamiętany w zapisie ustawień | — | `button[aria-expanded]` |
| Ruch | jedno wejście 0,35 s przy `prefers-reduced-motion: no-preference` | — | — |
| Telefon | cała szerokość, nad dolnym paskiem (60 px) | — | — |

Zastępuje pływający baner `showCrisisBanner` u góry (razem z przyciskiem zamknięcia). Baner czarnego łabędzia (29) zostaje bez zmian. Znika po zakończeniu linii kryzysu.

## Testy DOM
- Szyna ma zakładki z tabeli, nie ma „Makro” ani „Działania państwa”; stare odnośniki do `macro` prowadzą do Kraju albo Banku.
- W pasku i nagłówku Państwa nie ma inflacji i stopy; w „Więcej informacji” jest 9 wierszy, każdy z wartością i zdaniem.
- Nadzór nie zawiera słowa „mafia” poza opisem policji ani nagłówka „Ostatnie wykrycia”; opis policji dosłownie jak w specyfikacji.
- Panel kryzysu: widoczny przy `crisisLine`, także po wczytaniu; liczba odcinków = 6, bieżący zgodny z etapem; brak `role=dialog`; zwijanie zmienia `aria-expanded`; fokus zostaje na przycisku.
- Zmiana etapu ogłaszana raz przez osobny element `aria-live="polite"`. Brak emoji.

## Dla czatu kodu
- **Zgodność z 43 i Q1:** karta „Nauka” (43) pokazuje wiersz „Niedobór specjalistów”. W 0.19.1c ten wiersz znika z karty (zostaje w „Więcej informacji”). Znacznik reguły w 44 zostaje, bo jest powodem zmiany poziomu. Populacja, migracja i edukacja jako osobne karty w Kraju znikają; źródło „Edukacja” w karcie Nauka zostaje.
- Sektory ▼▲ w panelu są dziś tylko w zdaniach `CRISIS_BANNER_HINTS`; dodaj listy `down` i `up` przy `CRISIS_LINES` (treść z tych zdań).
- Z-index panelu poniżej okien (900 jak dziś), powyżej treści; przy otwartym oknie pełnoekranowym panel zostaje pod nim.
- Wskaźniki z emoji (`card('🔥'…)`) znikają razem z Makro.
