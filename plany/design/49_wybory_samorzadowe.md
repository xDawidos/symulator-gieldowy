# 49. Wybory samorządowe (okno „Miasta”; 0.19.2a C4) — zaakceptowana 2026-11-25

Makieta: [makiety/49_wybory_samorzadowe.html](makiety/49_wybory_samorzadowe.html) (samodzielna, klikalna). Spec: 0.19.2a, „Polityki miejskie i wybory samorządowe”. Zakładka widoczna w kampanii i kwartał po wyborach.

## Co pokazuje
| Część | Treść | Dane | Markup / ARIA |
|---|---|---|---|
| Pasek kampanii | termin głosowania; „Twoje wsparcie, konto prywatne” z limitem i paskiem bursztynem; przy wyczerpaniu „Limit wyczerpany” | `localElection` | `.camp`, `.meter[role=img]` |
| Wiersz miasta | nazwa, szczebel, dwaj prowadzący z ikoną partii i poparciem, Twoje wsparcie w tym mieście | kandydaci | `button.el-row[aria-expanded][aria-controls]` |
| Kandydat | nazwisko, partia z ikoną, „urzędujący”, poparcie liczbą i paskiem, polityka z programu, Twoje wsparcie, kwota i „Wesprzyj” | do 3 w mieście | `article`, pola z `aria-label` |
| Wynik: mapa | warstwa Burmistrzowie bez połączeń, partia słowem, ikoną i kolorem | `mapSvg` z 47 | jak 47 |
| Wynik: partie | liczba miast na partię z paskiem | — | `ul.sum` |
| Sondaż przed Sejmem | partia z największą liczbą miast i premia (+1 pp od połowy miast albo „brak”) | C4 | `dl.kv` |
| Przychylność | miasta, które po wyborach są przychylne | — | `dl.kv` |
| Tabela | miasto, burmistrz („nowy”), partia z kropką i nazwą, 2 polityki, wynik | — | `table`, na telefonie wiersze blokowe |

Kolejność miast: szczebel, potem ludność. Kandydaci malejąco po poparciu.

## Testy DOM
- Liczba wierszy = liczba otwartych miast; 2–3 kandydatów w mieście, suma poparcia 100%.
- Suma wsparcia w miastach = kwota w pasku; przy limicie pola i przyciski wyłączone z `aria-describedby`.
- Suma miast na partię = liczba miast; pierwsza polityka zwycięzcy = polityka z programu z kampanii.
- Premia do Sejmu tylko przy ≥ 50% miast jednej partii.
- Poza kampanią i kwartałem po niej zakładki nie ma. Brak emoji.

## Dla czatu kodu
- **Wsparcie kandydatów płaci konto prywatne** (decyzja użytkownika 2026-11-25), jak dzisiejsze `donateToCampaign` (od 500 PLN ryzyko compliance). Limit 1% aktywów funduszu jak w specyfikacji.
- „Limit dzisiejszy na miasto” w kodzie nie istnieje (jest tylko próg compliance 500 PLN).
- Nazwiska kandydatów z generatora, nie z listy 8 nazwisk `MAYOR_NAMES`: przy 19 miastach zabraknie.
