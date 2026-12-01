# 38. Sponsoring i lobbing (panel pod kartą; 0.19.1a A5) — zaakceptowana 2026-11-25

Makieta: [makiety/38_sponsoring_lobbing.html](makiety/38_sponsoring_lobbing.html) (samodzielna). Spec: „Sponsoring, lobbing i polityki sektorowe”. Bez okna: panel rozwija się **pod kartą, z której go otwarto** (37, 32, 42; w 0.19.1b także 44). Zastępuje formularz darowizny z karty „Polityka” w Makro (`ui.js`, `donation-party` i `donation-amount`).

## Co pokazuje panel
| Część | Treść | Dane | Markup / ARIA |
|---|---|---|---|
| Zakładki | Sponsoring, Lobbing; poza kampanią Sponsoring ma `aria-disabled` i powód w tekście | `election.campaign` | `role=tablist`, `role=tab[aria-selected]`, `role=tabpanel` |
| Pakiety | partia, sondaż, 3 kwadraty pakietów (`role=img` „Twoje pakiety: 2 z 3”), „Kup pakiet” | `election.donations` według `id` | `ul.sp`, przycisk z pełnym `aria-label` i ceną |
| Koszt i limit | cena pakietu, +5% poparcia, najwyżej 3, podejrzenia słowem i liczbą, pasek wydatków do limitu 2% aktywów (w PLN) | `getFundAssets`, `ELECTION_DONATION_LIMIT` | `.meter[role=img]` |
| Cel kampanii | 3 pola wyboru: ustawa i kierunek; ministerstwo i decyzja (poziom +1 albo pozycja planu); polityka sektorowa, włączyć albo wyłączyć; „Lobbuje też: …” (bot, A14), gdy ktoś lobbuje | `SOCIAL_LAWS`, `MINISTRIES`, `SECTOR_POLICIES` | `fieldset > legend`, `input[type=radio]`, `button[aria-pressed]` |
| Długość i szansa | 1–4 kw.; szansa słowem, liczbą i paskiem w skali 5–45%; rozbicie: baza, program, przychylność, razem | kampania | `.ch`, `.meter[role=img]` |
| Koszt i start | na kwartał, razem, podejrzenia +2 na kwartał; „Kampanie lobbingu: 1 z 2”; przy limicie przycisk wyłączony z powodem (`aria-describedby`) | `playerProfile.lobby` | `button[disabled]` |
| Trwające kampanie | cel, kwartał n z m, szansa, wynik poprzednich kwartałów, pasek, „Zakończ” | kampanie | `ul.run` |

Szansa słowem: bardzo niska ≤ 10%, niska ≤ 20%, umiarkowana ≤ 30%, dobra ≤ 40%, wysoka powyżej. Podejrzenia słowem jak dziś w `getSuspicionLabel` (czysto, niskie, średnie, wysokie).

## Decyzje użytkownika (2026-11-25)
- **Bez objaśnień mechaniki w UI** (dotyczy całego zestawu 0.19.1): karta pokazuje stan i liczby, bez wzorów, warunków i przykładów. Zasady działania są w tym pliku i w Akademii.
- Wypadły: „Twoje: 2 × +5% = +10% względnie”, przeliczenie następnego pakietu, dopiski pod kosztem i skutkiem. Liczbę pakietów niosą kwadraty.

## Testy DOM
- Poza kampanią zakładka Sponsoring nie otwiera się, a powód jest w tekście.
- Trzeci kupiony pakiet wyłącza „Kup pakiet” tej partii; pakiet ponad 2% aktywów wyłącza wszystkie przyciski, powód w tekście.
- Suma rozbicia szansy równa się wartości „Razem”, przyciętej do 5–45%.
- Zmiana celu, kierunku albo długości przelicza szansę i koszt razem.
- Przy limicie kampanii przycisk startu wyłączony z `aria-describedby`.
- Formularza `donation-amount` nie ma już w Makro. Przycisk otwierający ma `aria-expanded` zgodne ze stanem panelu.

## Dla czatu kodu
- **Podejrzenia za pakiet:** dzisiejszy wzór (`5 + udział × 1000`) daje +7,5 za pakiet 0,25% aktywów; zaufanie spada dopiero przy wpłacie > 0,5% aktywów, więc przy jednym pakiecie się nie zmienia. W małym funduszu 50 000 PLN może przekroczyć 0,5%: dopisz wtedy przy cenie wiersz „Zaufanie klientów −N”.
- **Sukces lobbingu za pozycją planu** nie ma skutku w specyfikacji. Makieta: pozycja przechodzi na najbliższy kwartał planu (pozycja przechodzi na początek planu, przetarg rusza wcześniej; domyślna decyzja designu).
- Cofnięcie kampanii („Zakończ”) nie zwraca zapłaconych kwartałów.
