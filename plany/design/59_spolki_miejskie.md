# 59. Spółki miejskie (0.19.2d BD5) — zaakceptowana 2026-11-29

Makieta: [makiety/59_spolki_miejskie.html](makiety/59_spolki_miejskie.html) (samodzielna). Spec: 0.19.2d „Spółki miejskie (BD5)” z dopiskiem 2026-11-29: osobna kategoria podmiotów komunalnych, **nie OTC**. Karta miasta dostaje piątą podzakładkę **Spółki miejskie**; przycisk „Spółki” z karty Stolicy (48) otwiera ją.

## Co pokazuje
| Część | Treść | Dane | Markup / ARIA |
|---|---|---|---|
| Pasek | liczba spółek, pokrycie „Komunalne”, wpływ do budżetu miasta na rok, obligacje komunalne (kupon, liczba) albo „brak” | `municipalCompanies` | `.sum` |
| Lista | ikona, nazwa, zakres (autobusy, woda, ciepło…), wkład w miasto (Komunalne +pp, prąd, zanieczyszczenie, infrastruktura, Opieka), przychód na rok, status | BD5 | `ul.mc`, na wąskim bloki |
| Status | „miejska”; „obligacje 5,8%”; „debiut R6 kw.2 · Giełda Brązowa”; notowana: „Giełda Srebrna · miasto 60%” | — | znacznik z ikoną i słowem |

Stolica: 10 spółek (dzisiejsze 9 z `initializeCityCompanies` + Transport Miejski i Koleje Stolicy z BD5); wojewódzkie 2–4; powiatowe 1 („Komunalna”).

## Testy DOM
- Każda spółka ma dokładnie jedno miasto; lista karty pokazuje tylko spółki tego miasta.
- Status zawsze słowem; spółka notowana ma giełdę i udział miasta ≥ 50%.
- Kantor Miejski nigdy nie ma statusu debiutu ani notowania.
- Brak słowa „OTC”. Brak emoji.

## Dla czatu kodu
- **Odchylenie od tabeli makiet:** zlecenie 59 wymienia status „OTC”; według dopisku BD5 (2026-11-29) nazwa OTC jest zarezerwowana dla mocy produkcyjnej miasto × dobro z 0.20 K5, więc statusy to: miejska, obligacje, debiut, notowana.
- Nazwy spółek wojewódzkich i powiatowych przykładowe (lista w `cities_data.js`).
- Liczba „Komunalne +pp” na spółkę to jej udział w pokryciu z 52; suma udziałów nie musi dawać pokrycia (dochodzi budżet miasta).
