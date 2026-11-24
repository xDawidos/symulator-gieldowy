# 62. Zjednoczona giełda i Rynki (Państwo → Rynki; 0.19.1c Z5, Z7, Z8) — zaakceptowana 2026-11-25 (z poprawką: własne nazwy giełd wspólnych)

Makieta: [makiety/62_zjednoczona_gielda_rynki.html](makiety/62_zjednoczona_gielda_rynki.html) (samodzielna). Spec: `plany/plan_0.19.1c_specyfikacja.md`.

## Co pokazuje
| Część | Treść | Dane | Markup / ARIA |
|---|---|---|---|
| Karta zjednoczonej giełdy | grafika SVG (w środku giełda podpisana **własną nazwą**, dookoła giełdy członków z miastem i walutą), nazwa, rodzaj („giełda międzynarodowa” albo „wspólnota europejska giełd”), „aktywna od R6 kw.2”, giełdy, spółki, kapitalizacja, prowizja; jest przy giełdzie międzynarodowej albo wspólnocie europejskiej (przy obu dwie karty) | `exchangeLinks.intl.name`, `exchangeLinks.communityName` (nowe) | `article.ux[aria-labelledby]`, `svg[role=img][aria-label]` z listą miast |
| Połączone rynki | tabela: kraj, połączenie (ikona i słowo: rodzaj albo nazwa giełdy wspólnej), od kiedy; nagłówek „4 z 10 krajów” albo „brak połączeń” | `countryState[id].link`, `exchangeLinks.history` | `table.lk`, `th[scope=row]` |
| Nasza giełda przejęta | alert „Giełda … przejęła naszą. Opłaty za notowanie ×1,5.” | `exchangeLinks.takenBy` | `.note.warn` |
| Operator | prowizja, spółki, opłata minimalna, „Pokaż spółki”; kropka i słowo „aktywny” | `MARKET_OPERATOR_DEFS` bez PRV | `.live` |
| Kropka | zielona, pulsuje 1,8 s tylko przy `prefers-reduced-motion: no-preference`; stan inny niż aktywny to pusta kropka i słowo | status operatora | `.live > i` (dekoracyjna) |
| Okno wydarzenia (istniejące) | ta sama grafika u góry; tytuł „Powstaje Karpatia Exchange”; przejęcie (w środku nazwa giełdy przejmującej): „Giełda Bourse de Paris (CAC) przejmuje naszą i dołącza ją na swoich warunkach: wyższe opłaty za notowanie, kurs GPW spada o ok. 8%.”, przycisk „Wznów grę” | `onLinkEvent` | `link-event-modal` |
| Finanse operatora | wiersze „Prowizje od transakcji” i „Opłaty za notowanie” w rachunku spółki | `commissionsTotal` | tabela Finansów |

Znika: „Kurs operatora”, „Prowizje łącznie”, Włoska Giełda, `renderListingPathPanel` (zostaje w debugu), „szansa na kolejne połączenie” i dopiski o bilecie i prowizji w karcie połączeń.

## Nazwy giełd wspólnych (decyzja użytkownika 2026-11-25; szczegóły są propozycją designu)
Użytkownik: w grafice nazwa giełdy zamiast „Giełda” i **nowa mechanika tworzenia nazw** giełd wspólnych. Nie ma jej w specyfikacji 0.19.1c, więc do dopisania w Z5.
- **Kiedy:** raz, przy powstaniu giełdy międzynarodowej i wspólnoty europejskiej. Nazwa zostaje, gdy dołączają kolejne kraje.
- **Jak:** rdzeń losowany z listy regionu krajów założycielskich (bez Polski; przy kilku regionach region najdalszego kraju) i końcówka losowana ze wspólnej listy.

| Region | Kraje | Rdzenie |
|---|---|---|
| Europa Środkowa i Zachodnia | DE, CZ, CH, FR | Karpatia, Meridia, Helwia, Kontynenta |
| Północ | SE | Norda, Borealia, Polaria |
| Ameryka | US | Atlantia, Transoceana, Nowy Ląd |
| Azja | JP, TW, CN, IN | Orienta, Pacyfika, Jedwabia |
| wspólnota europejska | — | Konkordia, Europia, Wspólnica |

Końcówki: Exchange, Bourse, Markets, Parkiet. Przykłady: Karpatia Exchange, Konkordia Bourse, Pacyfika Markets.
- **Skrót** (do wąskich miejsc): 4 litery z rdzenia i końcówki, np. KARX, KONB.
- **Unikalność:** nazwa i skrót nie powtarzają operatora, giełdy kraju, spółki ani drugiej giełdy wspólnej. Lista bez prawdziwych marek (przegląd jak w E5).
- **Gdzie widać:** grafika, karta, okno wydarzenia, wiadomości i dziennik („Powstaje Karpatia Exchange”), tabela „Połączone rynki” (w kolumnie Połączenie nazwa zamiast „giełda międzynarodowa”).
- **Zapis:** `exchangeLinks.intl.name` i `.short`, `exchangeLinks.communityName` i `communityShort` (w ramach v29). Stary zapis z istniejącą giełdą: nazwa losowana raz przy wczytaniu.

## Testy DOM
- Środek grafiki, nagłówek karty i tytuł okna mają tę samą nazwę; nazwa nie zmienia się po dołączeniu kraju ani po wczytaniu; wczytany stary zapis z `intl` dostaje nazwę.
- Karta zjednoczonej giełdy tylko przy `intl` albo wspólnocie; `aria-label` grafiki wymienia wszystkich członków.
- Liczba wierszy „Połączonych rynków” = `getLinkedCountries().length`; każdy ma rodzaj albo nazwę giełdy wspólnej i datę.
- W całym panelu nie ma „Kurs operatora”, „Prowizje łącznie”, „Włoska Giełda”, „wariant B”; ścieżka spółki tylko w debugu.
- Każda kropka ma obok słowo; przy ograniczonym ruchu brak animacji. Brak emoji.

## Dla czatu kodu
- Grafika rysowana z listy członków (funkcja `art` w makiecie: 1–5 członków, hub pośrodku). Przy większej liczbie: pierwsze 5 i napis „+N”.
- Miasta giełd: dopisz pole `city` w `COUNTRY_DEFS` (Warszawa, Frankfurt, Nowy Jork, Praga, Sztokholm, Zurych, Paryż, Tokio, Tajpej, Szanghaj, Bombaj).
- „Od kiedy” dla kraju dołączonego powoli do `intl` nie jest dziś zapisane: potrzebne `countryState[id].linkQ` (stary zapis: kwartał z `history` albo `startedQ`).
- Status operatora innego niż aktywny dziś nie jest rysowany; pusta kropka jest na wypadek „w budowie”.
- Nazwa „Euronext” w `MARKET_OPERATOR_DEFS` to prawdziwa marka (uśpiona na stałe). Do przeglądu w E5 albo przy Z8.
