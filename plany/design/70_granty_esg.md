# 70. Granty ESG (0.19.3a E1) — zaakceptowana 2026-12-01

Makieta: [makiety/70_granty_esg.html](makiety/70_granty_esg.html) (samodzielna). Spec: `plan_0.19.3_specyfikacja.md`, 0.19.3a E1 i J2.

## Co pokazuje
| Miejsce | Treść | Dane | Markup / ARIA |
|---|---|---|---|
| UEiE (Państwo → Nadzór, 11): Granty ESG | pula kwartału w PLN, pasek wykorzystania, wykorzystane, zostało, grant 25% kosztu, przyznane w roku (liczba i suma) | 10% budżetu UEiE na kw. | `.meter[role=img]` |
| UEiE: Kolejka | miejsce, spółka (sektor, giełda), projekt i skutek filaru, ocena „C → B”, grant i kwartał wypłaty | kolejka według wzrostu oceny | `ul.ql`, ocena z `aria-label` |
| UEiE: Przyznane | ostatnie 4 kw.: spółka, kwartał, projekt, ocena, grant | — | `ul.ql` |
| UEiE poniżej poziomu 3 (400 px) | karta „Granty ESG” z „od poziomu 3” | poziom UEiE | — |
| Projekty ESG spółki (36) | przy projekcie: zakończony z oceną „C → B” i „kolejka UEiE: 1. · kwota”; w toku albo w katalogu „grant możliwy · kwota”; bez zmiany oceny „bez grantu”; wypłacony „grant … · kwartał” | `stock.esgProjects[]` | znaczniki ze słowem |

## Testy DOM
- Grant = 25% kosztu projektu ± 1 PLN; tylko po podniesieniu oceny o ≥ 1 stopień.
- Suma wypłat w kwartale ≤ pula; kolejka malejąco według wzrostu oceny.
- Poniżej poziomu 3 brak kolejki i listy. Brak emoji; ocena zawsze literami w tekście.

## Dla czatu kodu
- Karta „Granty ESG” w widoku UEiE obok osi poziomów (makieta 11).
- „Grant możliwy” przy projekcie tylko przy UEiE ≥ 3; kwota w kasie spółki, bez bursztynu.
- Szansa projektu ×2 poniżej progu giełdy (E1) nie ma widoku: działa w wyborze botów.
