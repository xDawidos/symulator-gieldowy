# 50. Zdarzenia lokalne i migracja (0.19.2a C2, C5, C6) — zaakceptowana 2026-11-25

Makieta: [makiety/50_zdarzenia_migracja.html](makiety/50_zdarzenia_migracja.html) (samodzielna). Spec: 0.19.2a, „Migracja wewnętrzna” i „Zdarzenia lokalne”.

## Co pokazuje
| Miejsce | Treść | Dane | Markup / ARIA |
|---|---|---|---|
| Mapa, warstwa Migracja | 3 strzałki z numerem i liczbą osób, grubość według kolejności; połączenia przygaszone, zamknięte bez stanu | przepływy kwartału | `g.fl`, ta sama treść w tabeli obok |
| Panel | tabela „Z, Do, Osoby”; „Z zagranicy”: saldo kraju i 3 miasta | `advanceMigration` | `table` |
| Karta miasta, „Wydarzenia” | ikona, nazwa, data, skutki jako znaczniki ▲▼ z liczbą; trwające na górze ze znacznikiem „do …”; pusto: „brak” | `events[]` | `ul.evc`, klasa `good` / `bad` i słowa |
| Dziennik | wpis zdarzenia z miastem, wpis migracji (jeden na kwartał), otwarcie miasta | dziennik | `li.ev` |
| Poczta | temat z ikoną, skutki, „Twój wkład w miasto” bursztynem, przycisk „Karta miasta” | warunek C6 | `.mlm` |
| Gazeta | otwarcie miasta: tytuł z drogą, tagi, mieszkańcy, pierwsze wybory; „Karta miasta” | C2 | `.gz` |
| Mapa po otwarciu | punkt pełny, „(nowe)” przy nazwie przez 4 kw., droga istniejąca | `openedQ` | jak 47 |

Ikony zdarzeń: awaria sieci `blackout`, odkrycie złoża `kopalnia`, targi `firma`, powódź `alert`, inwestycja zagraniczna `magnes`, epidemia `kryzys-pandemia`, strajk `piesc`, festiwal `gwiazdka`.

## Testy DOM
- Warstwa Migracja: najwyżej 3 strzałki, tyle samo wierszy w tabeli, te same liczby.
- Zdarzenie trwające ma znacznik „do …” i stoi pierwsze; po terminie znacznik znika.
- Mail tylko przy spółce z siedzibą w mieście (od 0.19.2b) albo wkładzie gracza; wpis w dzienniku zawsze.
- „(nowe)” przez 4 kw. od otwarcia. Brak emoji; każdy skutek ma ▲ albo ▼ i liczbę (przy nowym tagu nazwę).

## Dla czatu kodu
- Karta „Wydarzenia” w 48 pokazuje najwyżej 3 ostatnie (historia 8 kw.).
- Limit 3 maili na kwartał jest wspólny z polityką (0.19.1a).
- Strzałki: łuk po prawej stronie kierunku; przy dwóch przepływach do tego samego miasta podpisy odsuń o 20 px.
