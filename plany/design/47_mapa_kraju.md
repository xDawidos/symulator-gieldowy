# 47. Mapa kraju (okno „Miasta”; 0.19.2a C1–C3, C8) — zaakceptowana 2026-11-25

Makieta: [makiety/47_mapa_kraju.html](makiety/47_mapa_kraju.html) (samodzielna, klikalna: miasta i warstwy). Spec: `plany/plan_0.19.2_specyfikacja.md`, 0.19.2a. Dzisiejsze okno „Miasto” (`city-investment-modal`) staje się oknem **„Miasta”** z zakładkami Mapa, Karta miasta (48) i w kampanii Wybory samorządowe (49). Bez nowego okna. Wspólny kod mapy (dane, `mapSvg`, `legend`, `layerBar`) jest wzorem dla 47–50.

## Co pokazuje
| Część | Treść | Dane | Markup / ARIA |
|---|---|---|---|
| Pasek liczb | otwarte 11 z 19, ludność w miastach, prowincja, najbliższe otwarcie | `cities` | `.stat` |
| Warstwy | Specjalizacje, Ludność, Zanieczyszczenie, Poziom życia, Burmistrzowie, Migracja (50) | — | `role=group`, `button[aria-pressed]` |
| Kontur | uproszczony kontur kraju | stała w danych | `path.out` |
| Miasto | punkt: Stolica 15, wojewódzkie 10,5, powiatowe 7; nazwa; pod nazwą wartość warstwy liczbą i słowem albo ikony tagów | `cities[id]` | `g.cty[tabindex=0][role=button][aria-pressed][aria-label]` z pełnym opisem |
| Zamknięte | punkt przerywany, nazwa szara; stan tylko, gdy coś się dzieje („droga z Poznania 62%”, „kolej w planie R5 kw.1”) | `cityLinks`, plan MI | `.cty.off` |
| Połączenia | droga ciągła, kolej z podkładami, w budowie kreski, w planie kropki; droga i kolej obok siebie | `CITY_LINKS` | `path.lk.d/.k.is-ok/.is-bud/.is-plan` |
| Legenda | szczeble, rodzaje i stany połączeń, w warstwie Specjalizacje 10 tagów z nazwą | — | `.lgd` |
| Panel miasta | nazwa, szczebel, tagi z nazwą, mieszkańcy, poziom życia, zanieczyszczenie, burmistrz; „Karta miasta”; zamknięte: połączenie i „Plan Ministerstwa” | — | `article[aria-live=polite]` |
| Telefon (do 640 px) | lista miast według szczebla zamiast mapy, wartość według warstwy | — | `button.ct` |

Ikony tagów: Zagłębie surowcowe `kopalnia`, przemysłowe `fabryka`, Węzeł kolejowy `magistrala`, Port `transport-sea`, akademickie `akademia`, Kurort `slonce`, Centrum finansowe `bank`, Agrocentrum `surowiec-grain`, technologiczne `serwer`, energetyczne `prad`. Wszystkie są w sprite. Kolory partii (warstwa Burmistrzowie): niebieski, morski, fiolet, zieleń, róż, żółty; zawsze z nazwą, a przy większych miastach z ikoną; bursztyn pominięty (R4). Słowa zanieczyszczenia: niskie < 30, umiarkowane < 50, wysokie < 65, bardzo wysokie.

## Testy DOM
- 19 miast w SVG; liczba bez `.off` = liczba otwartych; `aria-label` zamkniętego zawiera „zamknięte”.
- Każda warstwa: wartość liczbą albo słowem przy każdym otwartym mieście (kolor nie jest jedynym nośnikiem).
- Połączenie w budowie i w planie ma inną klasę niż istniejące; żadne połączenie nie wisi bez miasta.
- Enter i Spacja wybierają miasto; fokus zostaje po przerysowaniu. Do 640 px lista zamiast SVG, 19 wierszy.
- Suma mieszkańców miast + prowincja = kraj. Brak emoji, unikalne id (także `marker`).

## Dla czatu kodu
- Kontur PL w makiecie pochodzi z `data/kraje.geojson` (45 punktów, rzut równoodległościowy: x = (dł − 14) × 0,6157 × 112 + 10, y = (54,9 − szer) × 112 + 10). Dla DE, US (48 stanów) i CZ wygeneruj stałe tak samo i zapisz w `cities_data.js`; w grze nie ładuj geojson.
- Pozycje miast z prawdziwych współrzędnych z małymi przesunięciami (`dx`, `dy`) i stroną podpisu (`lab`), żeby podpisy się nie nakładały. Te pola też w `cities_data.js`.
- Warunki ludnościowe otwarcia nie są pokazane (bez objaśnień); widać tylko stan połączenia.
- Mapa rysuje się tylko przy otwartej zakładce.
