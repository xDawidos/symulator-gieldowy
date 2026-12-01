# 57. Szpitale w karcie miasta (0.19.2c D7) — zaakceptowana 2026-11-29

Makieta: [makiety/57_szpitale.html](makiety/57_szpitale.html) (samodzielna). Spec: 0.19.2c „Szpitale i uczelnie jako obiekty”. Karta „Szpitale” w podzakładce Gospodarka (52), obok Nauki i zdrowia; z karty Nauka i zdrowie znika lista szpitali (zostają instytuty).

## Co pokazuje
| Część | Treść | Dane | Markup / ARIA |
|---|---|---|---|
| Pokrycie | „Opieka: dobre 86%”, pasek z kreską kraju, łóżka i potrzeba | `hospitals`, potrzeby miasta | `.meter[role=img]` |
| Limity | Powiatowe, Wojewódzkie, Kliniczny jako „N z L” albo „—” (szczebel bez prawa) | limity D7 | `.lims` |
| W mieście | poziom (znacznik słowem), nazwa, kto prowadzi i czyj budynek (spółka Medycyny z kontraktem, REIT zdrowia), łóżka, kto finansuje | D7 | `ul.hs`, na wąskim bloki |
| Plan budowy | nazwa, %, zamawiający, wykonawca, odbiór, łóżka; ▲ pokrycie po odbiorze; bez planu „brak: limit pełny” albo „brak” | D7 | pasek postępu |

Słowa pokrycia jak w 52 (pełne, dobre, braki, duże braki).

## Testy DOM
- Suma łóżek wierszy = „Łóżka”; pokrycie = łóżka / potrzeba ± 1 pp.
- Limity: powiatowe 1, wojewódzkie 2 powiatowych i 1 wojewódzki, Stolica 2 i 2; kliniczny tylko z uczelnią.
- Plan budowy tylko w wolnym limicie. Brak emoji.

## Dla czatu kodu
- Nazwy szpitali przykładowe; poziom i finansujący z `hospitals`.
- „Opieka” w Usługach lokalnych (52) zostaje jako skrót z tym samym procentem.
