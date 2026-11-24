# 42. Ministerstwo Obrony i Bezpieczeństwa (Państwo → Gospodarka → Przegląd; 0.19.1a A2) — zaakceptowana 2026-11-25

Makieta: [makiety/42_ministerstwo_obrony.html](makiety/42_ministerstwo_obrony.html) (samodzielna). Wzór: karta 32. Stoi pod kartą Ministerstwa Infrastruktury. Budżet z saldem i bloki upaństwowienia oraz programu: makieta 46.

## Co pokazuje karta
| Część | Treść | Dane | Markup / ARIA |
|---|---|---|---|
| Nagłówek | nazwa, minister i partia, przycisk Lobbing (panel 38 z wybranym ministerstwem) | `ministries.defense.minister` | `header.hd`, `button[aria-expanded][aria-controls]` |
| Obrona | poziom słowem i % wpływów, „poziom 4 z 5”, skala; program partii; po szoku znacznik „tymczasowo do …” z zegarem i przerywany odcinek powrotu | `ministries.defense.level` | `.steps[role=img]` |
| Policja | poziom słowem, skala, program albo powód („korupcja 61”) | poziom policji | `.steps[role=img]` |
| Budżet kwartału | obrona (kwota i % wpływów), policja, razem | `settleDefenseBudget`, policja | `dl.kv` |
| Bezpieczeństwo | słowem i liczbą, pasek z kreskami 45 i 70, rozbicie: baza 50, obrona, policja, szoki (suma = wynik) | `getHomeSecurityLevel` | `.meter[role=img]`, `dl.kv[aria-label]` |
| Plan zamówień | 3 największe: spółka, udział w kapitalizacji, kwota; spółka gracza bursztynem z dopiskiem; pusto: „Brak zamówień w tym kwartale” | `defense.orders` | `ol.orders` |

Poziomy obrony: minimalny 1,5%, umiarkowany 2,0%, standardowy 2,5%, wysoki 3,0%, bardzo wysoki 3,5%. Policja: niedofinansowana, oszczędna, standardowa, wzmocniona, priorytet. Słowa bezpieczeństwa jak `getSecurityLabel` (niskie, umiarkowane od 45, wysokie od 70). Wąsko ≤ 860 px: jedna kolumna.

## Decyzje użytkownika (2026-11-25)
- **Bez objaśnień mechaniki w UI** (dotyczy całego zestawu 0.19.1): karta pokazuje stan i liczby, bez wzorów, warunków i przykładów. Zasady działania są w tym pliku i w Akademii.
- Reguły stanu (szok, korupcja) widać tylko wtedy, gdy działają, jako znacznik przy polityce. Ramka z regułami wypadła, choć jest w zleceniu ze specyfikacji.

## Testy DOM
- Dwie polityki z poziomem słowem i „poziom N z 5”; suma budżetu = obrona + policja.
- Suma rozbicia bezpieczeństwa = wynik `getHomeSecurityLevel` (po przycięciu 0–100).
- Znacznik „tymczasowo do” tylko w czasie szoku; skala ma odcinek `.next`.
- Plan ≤ 3 pozycje, malejąco; przy braku „Brak zamówień w tym kwartale”. Brak emoji.

## Dla czatu kodu
- **Blok Państwowy dziś ma `defenseShare` 0,035** (`core.js:4826`), czyli poziom 4, a w tabeli ministerstw specyfikacji centrum ma 3. Bramka „±0,002 od A0” jest wtedy zagrożona. Do rozstrzygnięcia przez dyrygenta; makieta używa 3 (3,0%) ze specyfikacji.
- Zamówienia to nadwyżka ponad 2,0% (`DEFENSE_RULES.neutralShare`). Przy 2,0% lista jest pusta, a poniżej 2,0% zamówienia są ujemne: też pokaż stan pusty, nie kwoty ujemne.
- Szok w kodzie obniża bezpieczeństwo (5–15 pkt), więc mimo wyższej obrony wynik może spaść. Karta to pokazuje.
- Ikona `tarcza` już jest w grze; nowa jest tylko `odznaka` (ścieżka w makiecie).
- Nazwy poziomów są propozycją designu.
