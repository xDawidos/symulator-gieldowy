# 55. Wielkie imprezy i imprezy miejskie (0.19.2c D5, D6) — zaakceptowana 2026-11-29

Makieta: [makiety/55_wielkie_imprezy.html](makiety/55_wielkie_imprezy.html) (samodzielna). Spec: 0.19.2c „Imprezy miejskie (D5) i wielkie imprezy łączone (D6)”. Okno „Miasta” dostaje zakładkę **Imprezy** (obok Mapy i Karty miasta).

## Co pokazuje
| Stan | Treść | Dane | Markup / ARIA |
|---|---|---|---|
| Kandydatura | nagłówek imprezy (miasto, termin wyboru i imprezy); 5 faz paskiem z datami (Kandydatura, Wybór, Budowa, Impreza, Dziedzictwo); gospodarze z rolą; konkurenci z kraju i zagranicy; „Szansa kandydatury” słowem; wymagane obiekty (miasto, „jest” / „do budowy · termin”, ryzyko słowem); koszt i podział; Twoje wsparcie: lobbing i obligacje bursztynem, „Lobbing”, „Obligacje imprezy”, „Konsorcjum” | `bigEvent` | `ol.ph` z `aria-current="step"`, `ul.req` |
| Budowa | znacznik „1 obiekt zagrożony”; obiekty z postępem, terminem i ryzykiem (niskie, średnie, wysokie z ikoną, gotowe); pieniądze: wydane, zostało, dług miast; Twoje wsparcie (konsorcjum spółki, obligacje) | D6 (3) | pasek ostrzegawczy przy ryzyku wysokim |
| Dziedzictwo (800 px) | skutek imprezy ▲ (Turystyka, Media, Usługi, hotele, kraj); obiekty po imprezie z utrzymaniem rocznym; „Następna wielka impreza od R…”; imprezy miejskie jako krótkie wiersze (nazwa, miasto, termin, sektory, stan) | D5, D6 (5) | `ul.sm` |
| Niepowodzenie (400 px) | znacznik „odebrane”; brakujący obiekt z %, stracone pieniądze, dług miasta, ▼ poparcie rządu i burmistrzów −5, Twoje obligacje | D6 niepowodzenie | słowo + ikona |

## Testy DOM
- Dokładnie jedna faza z `aria-current`; wcześniejsze mają klasę `on`.
- Każdy wymagany obiekt ma miasto i stan słowem; ryzyko „wysokie” ma ikonę.
- Najwyżej 1 wielka impreza naraz; „Następna wielka impreza” ≥ 6 lat po poprzedniej.
- Imprezy miejskie: ≤ 1 na miasto na 2 lata. Brak emoji.

## Dla czatu kodu
- Wsparcie gracza: lobbing i obligacje z konta prywatnego (bursztyn), konsorcjum przez spółkę pod kontrolą funduszu z opłatą (H16).
- „Szansa kandydatury” słowem (niska, średnia, wysoka) z koniunktury i nastawienia krajów (A8); bez liczby.
- Nazwy miast obcych (Monachium, Chicago, Praga) z kraju konkurenta; liczba konkurentów 2–4.
