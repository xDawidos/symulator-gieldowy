# 0.19.1c „Porządki z gry” — specyfikacja (2026-11-24, zatwierdzona przez użytkownika 2026-11-24)

Źródło: lista użytkownika z 2026-11-24 (`lista_2026-11-24.md`, numery L… w nawiasach). Decyzja użytkownika: drobne zmiany idą do osobnej małej wersji **po 0.19.1b, przed 0.19.2a**, żeby nie kolidować z trwającym kodem 0.19.1a. Stan wyjściowy to `zmiany-AI` po scaleniu 0.19.1b. Bez nowych systemów, poza stop lossem i take profitem.

## Decyzje

| Nr | Decyzja | Kto |
|---|---|---|
| Q1 | Inflacja, bezrobocie, PKB r/r, stopa referencyjna, indeks popytu i niedobór specjalistów znikają z głównych widoków. Trafiają do „Więcej informacji” z jednym zdaniem o skutku. **Mechanika zostaje.** Uzupełnienie planowania: **stopa referencyjna zostaje też w Banku** (od niej zależą lokaty i kredyty gracza) | użytkownik |
| Q2 | Zakładka Finanse spółki zostaje jak jest (bez rocznego raportu) | użytkownik |
| Q3 | Włoska Giełda (PRV) do usunięcia | użytkownik |
| Q4 | Giełdy wspólne dostają **własne nazwy tworzone przez grę** (użytkownik 2026-11-25 przy makiecie 62: „zamiast giełda daj nazwę giełdy - trzeba dopisać mechanikę tworzenia się nowych nazw dla giełd wspólnych”). Szczegóły w Z5 to propozycja designu | użytkownik |
| h6 | Z makiet 61–63 (dyrygent 2026-11-25): z paska Nadzoru znikają też „Wpływy mafii” (skoro znika karta); panel kryzysu w lewym dolnym rogu, bo prawy zajmuje `.notif-bar`; „Zamknij” przy częściowej blokadzie bierze wolne akcje; z karty „Nauka” (43) znika „Niedobór specjalistów” (Q1), a znacznik reguły w 44 zostaje | dyrygent |
| h7 | Z rdzeni nazw wypada „Wspólnica” (po polsku: współsprawczyni). Pozostałe rdzenie kod sprawdza pod kątem prawdziwych marek, jak w E5 | dyrygent |
| h1 | Usunięcie PRV obniży liczbę oszustw, bo tam szansa jest 5 razy większa (`PRV_FRAUD_FACTOR`). Nie dokładamy ich gdzie indziej, tylko mierzymy i zapisujemy w raporcie | planowanie |
| h2 | Zjednoczona giełda blokuje przejęcie naszej giełdy: gdy istnieje giełda międzynarodowa (`exchangeLinks.intl`) albo wspólnota europejska, waga `taken` = 0 | planowanie |
| h3 | Wojny PR zostają w Nadzorze do 0.21b, gdzie dostaną nową mechanikę. Znika tylko „Ostatnie wykrycia” i okienko mafii | planowanie |
| h4 | Stop loss i take profit dla akcji i ETF w funduszu i na koncie prywatnym (jeśli handel nim jest dozwolony). Bez kontraktów i forexu, które mają własne zasady depozytu | planowanie |
| h5 | „Pilne” przy parabankach liczy akcje spółki powiązanej z aferą (parabank i bank). Lokata w tym banku nie uruchamia „Pilne”, ale nadal wysyła zwykły mail | planowanie |

## Części

| Część | Zakres | Test i bramka |
|---|---|---|
| **Z1** | **Misje (L6):** nagrody zadań (`tasks.js`, 50–200 PLN), mentora (`MENTOR_REWARD` 150) i quizów (60) × 0,5; pułap premii za cel (`CORPORATE_GOAL_PAY_CAP` 3 000) → 1 500. Najpierw sonda: udział nagród we wpływach konta prywatnego w 2 pierwszych latach | po zmianie nagrody ≤ 25% wpływów konta prywatnego w 2 latach; test kwot |
| **Z2** | **Pozycje funduszu (L7):** grupy w tabeli (Akcje i fundusze, Lokaty, Obligacje…) rozwijane przyciskiem, z sumą i wynikiem w nagłówku; w grupie „Akcje” drugi poziom według sektora z listą spółek. Przy wyniku przycisk „Zamknij”: otwiera szufladę zlecenia sprzedaży z całą pozycją (bez natychmiastowej sprzedaży). Startup, akcje z blokadą i zastaw: przycisk nieaktywny z powodem | test DOM: suma grup = suma pozycji; „Zamknij” wypełnia szufladę; klawiatura i `aria-expanded` |
| **Z3** | **Stop loss i take profit (L12):** w szufladzie zlecenia i w pozycji dwa pola (cena albo procent od średniego kosztu). Zlecenie czeka w stanie `holding.sl`, `holding.tp`, sprawdzane w tym samym miejscu co tygodniowy tick ceny; wykonanie po bieżącym kursie (przy luce po kursie gorszym niż próg, jak na prawdziwym rynku) ze zwykłą prowizją i zasadami wpływu na kurs. Sprzedaż całości znosi zlecenie. Powiadomienie o wykonaniu. Hasło w Akademii: luka cenowa | testy: wykonanie powyżej i poniżej progu, luka, blokada i zastaw, split (próg dzieli się razem z kursem), wczytanie zapisu; boty bez zmian; GIG ±0,3 pp |
| **Z4** | **„Pilne” i kryzys (L8):** każdy `showBreakingNews` sprawdza, czy fundusz albo konto prywatne ma akcje spółki. Bez akcji: zwykłe powiadomienie i mail. Termin Pana Gato (`state.js:2304`) to zwykłe powiadomienie, nie „Pilne”. Kryzys: stały, mały panel w rogu (nie modalny) z nazwą, etapem i skutkiem, zwijany do plakietki, na podstawie `showCrisisBanner`; znika po zakończeniu; listy sektorów ▼ i ▲ jako dane przy `CRISIS_LINES` (dziś tylko zdania `CRISIS_BANNER_HINTS`), stan zwinięcia w ustawieniach | test: bez akcji brak paska „Pilne”; panel kryzysu widoczny przez cały kryzys i po wczytaniu |
| **Z5** | **Przejęcie giełdy (L9):** tekst „Giełda Bourse de Paris (CAC) przejmuje naszą i dołącza ją na swoich warunkach: wyższe opłaty za notowanie, kurs GPW spada o ok. 8%.” (bez „wariant B”, nazwy kraju i „w 2 kwartały”); tak samo alert w `countries_ui.js:211`. Reguła h2. Zjednoczona giełda dostaje kartę z grafiką (makieta 62). **Nazwy giełd wspólnych (Q4):** raz, przy powstaniu giełdy międzynarodowej i wspólnoty europejskiej, losowany rdzeń z regionu krajów założycielskich i końcówka, plus 4-literowy skrót (listy i miejsca użycia w `design/62_zjednoczona_gielda_rynki.md`, bez rdzenia z h7). Zapis `exchangeLinks.intl.name` / `.short` i `communityName` / `communityShort`; stary zapis z istniejącą giełdą losuje nazwę raz przy wczytaniu. Do tabeli i grafiki: `countryState[id].linkQ` (stary zapis: kwartał z `history` albo `startedQ`) i `COUNTRY_DEFS.city` | test: przy `intl` albo wspólnocie `pickLinkKind` nigdy nie zwraca `taken`; tekst bez słów „wariant B”; nazwa giełdy wspólnej nie zmienia się po dołączeniu kraju ani po wczytaniu i nie powtarza operatora, giełdy kraju, spółki ani drugiej giełdy wspólnej; stary zapis z `intl` dostaje nazwę |
| **Z6** | **Zakładki Państwa (L19–L30):** „Działania państwa” → „Historia działań”; projekty specjalne z okna Miasto (`city-content-special`) → Państwo → „Projekty specjalne”; Q1 (**zakładka Makro znika, ale jej pozostałe treści nie giną:** posiedzenia Banku Centralnego → Bank, polityka i wybory → Prawo → Kraj, cykle sektorów → Przegląd); migracja, edukacja i populacja schowane w Kraju, na dole rozwijana tabelka „Więcej informacji”; Nadzór bez okienka mafii (`renderMafiaStateCard`) i bez „Ostatnie wykrycia”; opis policji: „Ściga korupcję i mafię. Co jakiś czas prowadzi śledztwa, rekwiruje nielegalne aktywa i walczy z szarą strefą. Oby sama nie stała się skorumpowana”. Wejście do Szarej strefy zostaje w dotychczasowym przycisku menu | test DOM zakładek; linki i Akademia prowadzą do nowych miejsc; 0 błędów w konsoli |
| **Z7** | **Rynki (L25, L26):** sekcja „Połączone rynki” (kraj, rodzaj połączenia, od kiedy); bez „Kurs operatora” i bez łącznej prowizji (przenosi się do wyników finansowych spółki-operatora); zielona kropka aktywnej spółki pulsuje (z `prefers-reduced-motion`), obok zostaje słowo „aktywny”; „Ścieżka spółki i wymogi wejścia” (`renderListingPathPanel`) tylko w trybie debug | test DOM; debug pokazuje ścieżkę |
| **Z8** | **Usunięcie Włoskiej Giełdy (L24, Q3):** PRV znika z `MARKET_OPERATOR_DEFS`, `LISTING_REQUIREMENTS`, ścieżki NH (zamiast niej istniejące wyjście z giełdy jako firma prywatna) i Akademii. Migracja: spółki PRV spełniające wymogi NH przechodzą na NH, pozostałe wychodzą z giełdy istniejącą ścieżką, a fundusz dostaje rozliczenie po kursie. Limit 20% NAV (`PRV_PLAYER_LIMIT`) znika. Przy okazji „Euronext” (`finance.js:1774`) dostaje zmyśloną nazwę, bo to prawdziwa marka; klucz `EURONEXT` zostaje | testy (`tests.js` ma 39 odwołań do PRV); migracja starego zapisu; seria: oszustwa i upadłości przed i po w raporcie; GIG ±0,3 pp |
| **Z9** | **Cechy prezesów (L5):** 3 cechy przejrzystości: **jawny** (publikuje ocenę ESG i pełny raport, niższy rozrzut oczekiwań przed wynikami), **oszczędny w słowach** (ukrywa ESG, pokazuje tylko przychód i zysk), **propagandysta** (zawyża prognozy, a po wynikach większa reakcja kursu). Wpływ tylko na to, co widać, i na rozrzut reakcji (średnia zero), bez wpływu na zyski | test: ukryty ESG w karcie spółki; średni efekt kursu w serii 0 ± 0,1 pp |
| **ZK** | Akademia, zapis **v29** (`sl`, `tp`, migracja PRV, nazwy giełd wspólnych, `linkQ`), kontrola `raporty/kontrola_0.19.1c.md`, wiersz w mapie | GIG 20 lat 10–13% i ±0,3 pp od bazy; marże 0 ± 0,3 pp; czas kroku ≤ 900 ms/kw. i wzrost ≤ 5 ms; 0 błędów |

**Pliki:** `tasks.js`, `learning.js`, `player.js`, `ui.js`, `index.html`, `style.css`, `state.js`, `crises.js`, `exchange_links.js`, `countries_ui.js`, `finance.js`, `listings.js`, `companies.js` (cechy), `main.js` (v29), `tests/`.

## Skutki dla innych wersji

- Zapis: 0.19.1c zajmuje v29, więc 0.19.2a → v30, b → v31, c → v32, d → v33 (poprawione w specyfikacji 0.19.2).
- 0.19.2a przejmuje „Projekty specjalne” z Państwa przy karcie miasta, bez kolejnego przenoszenia.

## Zlecenie dla designu

| Makieta | Co pokazuje |
|---|---|
| **61 Pozycje funduszu** | grupy rozwijane, sektor → spółka, wynik i „Zamknij”, pola stop loss i take profit (także w szufladzie zlecenia), stan zlecenia słowem |
| **62 Zjednoczona giełda i Rynki** | karta zjednoczonej giełdy z grafiką, sekcja „Połączone rynki”, pulsująca kropka |
| **63 Państwo po porządkach i panel kryzysu** | nowe zakładki, „Więcej informacji”, Nadzór bez mafii, mały panel kryzysu i jego plakietka |

## Polecenie dla chatu kodu

> Jesteś czatem KODU wersji **0.19.1c „Porządki z gry”** gry Capital Quest (JS bez bundlera). Odpowiadaj po polsku. Osobny worktree, gałąź `claude/impl-0191c-porzadki` od `zmiany-AI` **po scaleniu 0.19.1b**. Pliki w `plany/` czytasz, a zmieniasz tylko raport kontroli i wiersz w mapie. Przeczytaj `plany/plan_0.19.1c_specyfikacja.md` i makiety 61–63. Kolejność Z1 → Z9 → ZK, commit po każdej części. Stop loss i take profit oraz usunięcie PRV wymagają serii 24 × 6,5 roku; na końcu także 10 × 20 lat. Ikony SVG, PLN, ciemny motyw, bez nowych okien modalnych, kolor nie jest jedynym nośnikiem. Drobne decyzje zapisujesz w raporcie, duże zgłaszasz dyrygentowi. W raporcie końcowym: gałąź, hash, odchylenia.
