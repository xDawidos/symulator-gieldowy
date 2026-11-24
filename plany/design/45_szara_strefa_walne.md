# 45. Szara strefa na walnym (okno ładu, karta spółki, karta ETS; 0.19.1a A12, A11) — zaakceptowana 2026-11-25

Makieta: [makiety/45_szara_strefa_walne.html](makiety/45_szara_strefa_walne.html) (samodzielna). Spec: „Szara strefa na walnym zgromadzeniu” i „Czarny rynek uprawnień”. Bez nowego okna: sekcja w `renderGovernanceDetail` pod „Wnioskiem akcjonariusza”, przy większości funduszu (`canFundControlAgm`, ponad 50%).

## Co pokazuje
| Część | Treść | Dane | Markup / ARIA |
|---|---|---|---|
| Nagłówek | „Szara strefa”, znacznik „tajne”, „decyzje w tym roku: 1 z 2” | `stock.shadyActs` | `section[aria-labelledby]` |
| Licznik ryzyka | słowem, liczbą i paskiem (niskie < 25, umiarkowane < 50, wysokie < 75, bardzo wysokie); szansa wykrycia w kwartale | `stock.shady` | `.meter[role=img]` |
| Ostrzeżenie | podejrzenia wobec gracza słowem i liczbą (`getSuspicionLabel`) | `getRecord('player').suspicion` | `.note.warn` |
| 7 decyzji | ikona, nazwa, „ryzyko +20”, skutek, kto może wykryć, kara, „Po decyzji: ryzyko 35 → 55 (wysokie)”, przycisk „Zgłoś na walne” | tabela A12 | `ul.dec > li > dl`, przycisk z `aria-label` |
| Zgłoszona | znacznik „zgłoszona: głosowanie w przyszłym kwartale” i „Wycofaj” | `gov.proposals` | `.pill` |
| Niedostępna | przerywana ramka, przycisk wyłączony, powód w tekście | warunki | `li.is-off`, `button[disabled]` |
| Afera w karcie spółki | znacznik „afera: ukrywanie wydatków” z ikoną i „do R9 kw.1”; w historii wpis z karą i skutkiem dla gracza | afera, 8 kw. | `.pill.down` |
| Lewe uprawnienia (ETS) | przed audytem „lewe: nieznane”; po audycie pasek dzielony (lewe kreskowane), kwoty, udział, skutek dla ceny i ogólnej kontroli | `society.ets.fake` | `.circ[role=img]`, legenda |

## Decyzje użytkownika (2026-11-25)
- **Bez objaśnień mechaniki w UI** (dotyczy całego zestawu 0.19.1): karta pokazuje stan i liczby, bez wzorów, warunków i przykładów. Zasady działania są w tym pliku i w Akademii.

## Testy DOM
- Sekcja tylko przy większości funduszu; 7 decyzji, każda ze skutkiem, wykrywającym i karą.
- Po 2 decyzjach w roku wszystkie przyciski wyłączone z powodem w tekście.
- Zgłoszenie decyzji nie tworzy wpisu w dzienniku ani w wiadomościach; „Wycofaj” usuwa ją z porządku obrad.
- „Po decyzji” = licznik + ryzyko decyzji, najwyżej 100.
- Znacznik afery jest przez 8 kw., potem znika; wpis w historii zostaje.
- Lewe uprawnienia bez audytu: brak liczby w DOM (także w `aria-label`).
- Brak emoji.

## Dla czatu kodu
- Decyzja idzie przez **najbliższe walne** jak wniosek akcjonariusza (domyślna decyzja designu). Gracz ma większość, więc przejdzie.
- Uchwała tajna nie może trafić do publicznej „Historii uchwał” spółki przed ujawnieniem.
- „Zmowa przetargowa” tylko dla spółek budowlanych, „Transfer zysków” przy spółce zależnej za granicą, „Przekupstwo” przy małym audytorze, „Lewe uprawnienia” przy ETS ≥ 1 i emisjach.
- Blok obiegu stoi w `.ets` (41) po lewej, pod limitem i emisjami.
