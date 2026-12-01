# 61. Pozycje funduszu, stop loss i take profit (0.19.1c Z2, Z3) — zaakceptowana 2026-11-25

Makieta: [makiety/61_pozycje_funduszu.html](makiety/61_pozycje_funduszu.html) (samodzielna, klikalna). Spec: `plany/plan_0.19.1c_specyfikacja.md`. Zmienia `displayPortfolio` (`ui.js`) i szufladę `renderStockDrawer`. Bez objaśnień mechaniki.

## Co pokazuje
| Część | Treść | Dane | Markup / ARIA |
|---|---|---|---|
| Grupa | przycisk z nazwą i liczbą pozycji, suma wartości i wynik ▲▼■ | dzisiejsze sekcje | `tr.g1 button.gb[aria-expanded][aria-controls]`, osobne `tbody[id]` |
| Sektor (tylko „Akcje i fundusze”) | ikona, nazwa, liczba, suma, wynik; osobno „ETF i indeksy” i „Startupy” | `getMainSector` | `tr.g2 button.gb` |
| Pozycja | nazwa, symbol, sztuki, udział, cena zakupu, wartość, wynik; znaczniki „Stop loss 18,45: czeka” i „Take profit 26,65: czeka” | `holding`, `holding.sl`, `holding.tp` | `tr.p1` |
| Zlecenia | przycisk rozwija pod pozycją dwa pola | — | `button[aria-expanded]`, `.sltp` |
| Zamknij | otwiera szufladę z całą pozycją (bez sprzedaży); blokada, zastaw i startup: wyłączony, powód w wierszu z kłódką | `lockedShares`, `assetType` | `button[aria-label="Zamknij pozycję: …"]` |
| Pole | etykieta, wartość, jednostka PLN albo % (od średniej ceny zakupu), „Ustaw” albo „Usuń”, stan słowem | `holding.sl`, `holding.tp` | `label`, `role=group`, `aria-pressed`, błąd `aria-invalid` i `aria-describedby` |
| Szuflada | układ dzisiejszy, pod przyciskami ten sam blok pól; w podsumowaniu dochodzi wynik | — | `.sltp` |
| Powiadomienie | nazwa zlecenia, spółka, sztuki, cena, wynik; luka: „Stop loss po luce” i próg; wstrzymanie z powodem | — | zwykłe powiadomienie |

Stany zlecenia: **brak**, **czeka** (z drugą jednostką: „czeka · −10%”), **wstrzymane** (z powodem: zastaw, handel wstrzymany), błąd („Powyżej kursu 19,40” przy stop lossie, „Poniżej kursu …” przy take proficie). Domyślnie rozwinięta tylko grupa „Akcje i fundusze”, sektory zwinięte; stan rozwinięcia pamiętany do końca sesji.

## Testy DOM
- Suma wartości grup = suma pozycji w panelu; suma sektorów = grupa „Akcje i fundusze”; to samo dla wyniku.
- `aria-expanded` zgodne z `hidden` sterowanych `tbody`; Enter i Spacja działają, fokus zostaje na przycisku po przerysowaniu.
- „Zamknij” otwiera szufladę z liczbą sztuk całej pozycji i niczego nie sprzedaje; wyłączony przy blokadzie, zastawie i startupie, z powodem w tekście.
- Próg w złym kierunku daje `aria-invalid` i nie zapisuje zlecenia; zmiana jednostki przelicza wartość bez zmiany progu.
- Po sprzedaży całości nie ma znaczników zleceń. Konto prywatne ma tylko swoje grupy. Brak emoji.

## Dla czatu kodu
- Ceny zleceń są za akcję w PLN, a kursy spółek zagranicznych przelicza się jak w panelu. Przy pozycji częściowo zablokowanej „Zamknij” bierze wolne akcje, a wiersz pokazuje liczbę zablokowanych.
- Emoji PPP (`st.icon`) do zamiany na ikonę `umowa`.
- „Zamknij” musi też zadziałać, gdy wiersz spółki jest odfiltrowany na liście: najpierw pokaż spółkę, potem szufladę.
