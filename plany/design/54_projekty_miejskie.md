# 54. Projekty miejskie (0.19.2c D1–D3) — zaakceptowana 2026-11-29

Makieta: [makiety/54_projekty_miejskie.html](makiety/54_projekty_miejskie.html) (samodzielna). Spec: `plan_0.19.2_specyfikacja.md`, 0.19.2c „Katalog projektów miejskich”, „Kto zamawia i kto płaci”, „Bonusy tylko dla spółek z miasta”. Karta miasta dostaje trzecią podzakładkę **Projekty** (po Przeglądzie 48 i Gospodarce 52).

## Co pokazuje
| Miejsce | Treść | Dane | Markup / ARIA |
|---|---|---|---|
| Pasek limitów | w budowie w mieście „2 z 3”, w kraju „6 z 8”, obiekty w mieście, dług miasta „0,9 z 2,1 mln PLN” | limity D1, dług ≤ 2 × budżet | `.lim` |
| Projekt w budowie | ikona, nazwa, zamawiający; koszt, wykonawca, postęp z odbiorem; finansowanie paskiem i listą (miasto, państwo z ministerstwem, konsorcjum, obligacje); „Bonus · sektory” z listą spółek z miasta i „siedziba 100%” / „oddział 50%”; Twoja spółka w konsorcjum bursztynem z opłatą | `specialProjects` | `article.pj`, `.fin[role=img]` z pełnym opisem |
| Projekt zamówiony | „szuka konsorcjum, do …”, pole kwoty, „Dołącz do konsorcjum” (kasa spółki pod kontrolą funduszu) | D2 | `input[aria-label]` |
| Katalog | 17 typów: ikona, nazwa, „N z L” w mieście, stan słowem (możliwy, w budowie, zamówiony, pełny, „brak: warunek”, „odłożony: budżet miasta”), koszt, czas w kw., sektory bonusu | `CITY_PROJECTS` | `ul.cat`, stan zawsze słowem, przy braku ikona |
| Mapa 47 | siódma warstwa „Obiekty”: najważniejsze obiekty miasta podpisem, jasność według liczby | `cityObjects` | jak 47 |

Port kosmiczny nie ma wiersza, dopóki nie ma eureki „Loty kosmiczne”.

## Testy DOM
- „N z L” ≤ L dla każdego typu; Stolica: lotnisko z 2, dworce z 4, wieżowce z 10.
- W budowie ≤ 1 / 2 / 3 według szczebla i ≤ 8 w kraju; liczby zgodne z paskiem limitów.
- Pasek finansowania sumuje się do 100%. Spółka z listy bonusu ma siedzibę (100%) albo oddział (50%) w mieście.
- Twoja spółka spoza miasta ma opłatę, a nie bonus; spółka z miasta nie ma obu naraz.
- Brak emoji; stan katalogu zawsze słowem.

## Dla czatu kodu
- Spółka gracza w konsorcjum: Motopol (siedziba Katowice) w wieżowcu w Warszawie dostaje opłatę 5% rocznie przez 20 kw. (H16).
- „Dołącz do konsorcjum” tylko dla spółki pod kontrolą funduszu; płaci kasa spółki (bez bursztynu przy kwocie, bursztyn przy wyniku).
- Czasy i koszty w katalogu są przykładowe, do kalibracji D0.
- Warstwa „Obiekty” to nowy klucz `LAYERS.obj`; reszta mapy bez zmian.
