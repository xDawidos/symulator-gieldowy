# 56. Uczelnie i Grupa Naukowa (0.19.2c D7, D8) — zaakceptowana 2026-11-29

Makieta: [makiety/56_uczelnie_grupa_naukowa.html](makiety/56_uczelnie_grupa_naukowa.html) (samodzielna). Spec: 0.19.2c „Szpitale i uczelnie jako obiekty” (uczelnie) i „Grupy Naukowe”.

## Co pokazuje
| Miejsce | Treść | Dane | Markup / ARIA |
|---|---|---|---|
| Ministerstwo Nauki (Państwo, 44) → Uczelnie: mapa | mapa 47 z warstwą „Uczelnie”: „uczelnia”, „w budowie 45%”, reszta bez podpisu | `universities` | `LAYERS.uni`, jak 47 |
| Uczelnie | „3 z 19 miast”; nazwa, miasto, Grupa albo „bez Grupy” | — | `ul.obj` |
| W budowie | nazwa, %, odbiór, podział kosztu (ministerstwo, miasto do 30%), utrzymanie roczne | D7 | pasek postępu |
| Kolejka ministerstwa | następna uczelnia „od R…” (1 na 2 lata), kandydaci | D7 | `dl.kv` |
| Sponsoring wydziału | Twój wydział bursztynem, kwota, „konto prywatne”, „Sponsoruj” | D7 | `input[aria-label]` |
| Karta Grupy (Przegląd) | „Skarb Państwa 100%”, „nienotowana”; instytucje (nazwa, miasto, rodzaj, przychód na kw.), synergia, przychód; komercja w roku (granty, licencje, umowy badawcze z nazwami spółek, spin-offy); skutki ▲ (nauka miast +3, spin-offy ×1,5, koszty instytucji −5%); własność paskiem; „Oferta akcji: zapowiedziana R… · do 49%” | `stock.sciGroup` | `.own[role=img]` |
| Po ofercie (400 px) | Skarb Państwa 51%, giełda, Twój udział bursztynem, „Kupno: Nepotyzm 1” z kłódką | D8 | `p.note` |

## Testy DOM
- Uczelnia najwyżej 1 na miasto; liczba w „N z 19” = wiersze listy (uczelnie w budowie osobno).
- Grupa: 2–4 instytucje („3 z 4”), przychód = suma instytucji + synergia ± 1 PLN.
- Skarb Państwa ≥ 51%; oferta tylko po zapowiedzi. Brak emoji.

## Dla czatu kodu
- Nazwy uczelni (Uniwersytet Stołeczny, Krakowski, Poznański) i Grupy („Wisła”) są przykładowe; potrzebny generator nazw Grup jak dla giełd wspólnych (62).
- Instytut giełdowy w Grupie ma dopisek „wymiana akcji R…”.
- Sponsoring wydziału z konta prywatnego (do potwierdzenia: specyfikacja mówi „gracz i spółki”).
- Ministerstwo Nauki w makiecie 44 dostaje sekcję „Uczelnie” (mapa + 4 karty).
