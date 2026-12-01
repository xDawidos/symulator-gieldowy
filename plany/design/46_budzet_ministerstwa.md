# 46. Budżet ministerstwa, upaństwowienie, program sektora, prezesi (dopiski do 32 i 42; 0.19.1a A10, A13) — zaakceptowana 2026-11-25

Makieta: [makiety/46_budzet_ministerstwa.html](makiety/46_budzet_ministerstwa.html) (samodzielna). Spec: „Ministerstwa: własne budżety…” i „Prezesi z nadania partii”. Wszystkie bloki stoją w kartach ministerstw na pełną szerokość, nad wierszem akcji.

## Co pokazuje
| Blok | Treść | Dane | Markup / ARIA |
|---|---|---|---|
| Budżet ministerstwa | przydział, wydane, przeniesione, saldo, pasek salda do limitu 4 przydziałów; przy deficycie znacznik „przydział −10%: deficyt skarbu 2 kw.” | `ministries.*.budget` | `dl.kv`, `.meter[role=img]` |
| Upaństwowienie | spółka, powód słowem, kurs, premia, cena, cel 51% (dziś N%), koszt, kto płaci, Twoje akcje bursztynem, termin | `ministries.*.lastNationalization`, `stock.tender` | `button[aria-expanded][aria-controls]` |
| Odpowiedź na wezwanie | potwierdzenie w miejscu: liczba akcji, cena, kwota; „Sprzedaj w wezwaniu” / „Zostaw akcje” (dziś `playerTenderDecision`, cały pakiet) | `stock.tender` | `#resp` |
| Program sektora | sektor, budżet na kw., koniec, „kwartał 3 z 8”, 3 skutki z ikonami | `ministries.*.program` | `ul.eff` |
| Inkubator | znaczniki startupu: „program MI: +10 pp”, „dotacja 15% rundy”, „blokada przejęcia 4 kw.” | program | `.pill` |
| Prezesi | w karcie „Spółki Skarbu Państwa”: „karuzela kadrowa”, „5 z 9 spółek ma nowych prezesów”; spółka, prezes, partia, cecha słowem, kurs ze znakiem ▲▼■ | A13 | `ul.ssp` |
| Budżet państwa | po jednej linii na ministerstwo i odnośnik do kart; zastępują wiersze „Infrastruktura” i „Obronność” | `budget` | `dl` |

## Decyzje użytkownika (2026-11-25)
- **Bez objaśnień mechaniki w UI** (dotyczy całego zestawu 0.19.1): karta pokazuje stan i liczby, bez wzorów, warunków i przykładów. Zasady działania są w tym pliku i w Akademii.
- Regulacje programu i reguła antymonopolowa nie są pokazane na karcie (działają w logice).

## Testy DOM
- Saldo = przeniesione + przydział − wydane, najwyżej 4 przydziały; znacznik −10% tylko przy cięciu.
- Blok upaństwowienia tylko przy trwającym wezwaniu ministerstwa; bez akcji gracza nie ma przycisku odpowiedzi, jest „Nie masz akcji tej spółki”.
- „Sprzedaj w wezwaniu” wywołuje istniejące `playerTenderDecision(symbol, 'sell')`.
- Program: najwyżej 1 na ministerstwo, „kwartał N z 8”; startup spoza sektora bez znacznika.
- Każda zmiana prezesa ma partię, cechę słowem albo „bez cechy” i kurs ze znakiem.
- W Budżecie państwa po jednej linii na ministerstwo, bez starych wierszy. Brak emoji.

## Dla czatu kodu
- Koszt wezwania jest większy niż saldo ministerstwa; resztę płaci skarb (jak w specyfikacji).
- Wiersz „Obronność” w Budżecie ma dziś też „% wpływów”; przenieś go jako drugą linię pod kwotę ministerstwa.
- Prezesa może wskazać też koalicjant (w makiecie PolKolej Cargo). Jeśli to za dużo, wskazuje tylko partia rządząca; układ się nie zmienia.
