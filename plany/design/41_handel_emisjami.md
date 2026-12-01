# 41. Handel emisjami (Prawo → Kraj i Gospodarka → Energia; 0.19.1a A3) — zaakceptowana 2026-11-25

Makieta: [makiety/41_handel_emisjami.html](makiety/41_handel_emisjami.html) (samodzielna). Spec: „Handel emisjami (A3, U4)”. Wiersz ustawy i rozwinięcie to komponent z makiety 31; nowy jest blok `.ets` i karta konwersji.

## Co pokazuje
| Część | Treść | Dane | Markup / ARIA |
|---|---|---|---|
| Poziomy | brak, pilotaż, pełny, zaostrzony ze skutkami | `laws.emissionTrading` | `ol.lw-levels` (31) |
| Limit i emisje | emisje z 4 kw., limit, znacznik słowem („powyżej limitu o 4%” / „poniżej limitu o N%”), pasek z kreską limitu, limit za rok | `society.ets.cap`, emisje | `.meter[role=img]` |
| Cena uprawnienia | kwota, trend ikoną ▲▼■ i słowem, zmiana w 4 kw., linia 8 kwartałów z linią ceny wyjściowej; trend bez zieleni i czerwieni (dla emitentów wzrost ceny to koszt) | `society.ets.price` | `svg[role=img][aria-label]` |
| Część darmowa, wpływy | 30% w pilotażu; wpływy w kwartale i od wejścia | fundusz energii | `dl.kv` |
| Najwięcej płacą | 3 spółki i udział przychodu | koszt spółek | `ul.payers` |
| Kto chce zmiany | partie, lobbing botów, ostatnia zmiana, presja | jak 31 | `dl.lw-who` |
| Konwersje (Energia) | w toku: spółka, z → na (ikona i słowo), termin, postęp, koszt; obok „Blisko progu albo odłożone” z krótkim stanem | `stock.power.conversion` | `ul.conv`, pasek `role=img` |
| ETS wyłączony | tylko poziomy, bez bloku rynku | — | — |

## Decyzje użytkownika (2026-11-25)
- **Bez objaśnień mechaniki w UI** (dotyczy całego zestawu 0.19.1): karta pokazuje stan i liczby, bez wzorów, warunków i przykładów. Zasady działania są w tym pliku i w Akademii.
- Wypadło zdanie o limicie po wejściu na pilotaż, widełki ceny i objaśnienia konwersji.

## Testy DOM
- Blok `.ets` tylko przy poziomie ≥ 1.
- Słowo „powyżej” albo „poniżej limitu” zgadza się z liczbami; kreska limitu w pasku.
- Cena w widełkach 0,2–4 × cena wyjściowa; część darmowa 30% tylko w pilotażu.
- Każda trwająca konwersja ma spółkę, dwa rodzaje słowem, termin i postęp; spółka jest na liście najwyżej raz.
- Pusta lista konwersji: „Brak konwersji w toku.” Brak emoji.

## Dla czatu kodu
- Jednostki (Mt, PLN za tonę) są do wyświetlania. W kodzie emisje to przychód × emisyjność: dobierz stały przelicznik albo pokaż indeks (limit = 100). Układ się nie zmienia.
- Potrzebna historia ceny z 8 kwartałów (`society.ets.priceHist`) i suma wpływów.
- Karta konwersji pokazuje się w Energii przy ETS ≥ 1 albo gdy trwa konwersja. Nazwy spółek są przykładowe.
