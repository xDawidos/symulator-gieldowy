# 0.19.1 „Polityka i Społeczeństwo 2” — specyfikacja (2026-11-24, zatwierdzona przez użytkownika 2026-11-24)

Uzupełnia `plan_0.19.md` (sekcja 0.19.1: P0–P6, S1–S3, P5a, P5b, decyzje z 2026-10-25). Stan wyjściowy to `zmiany-AI` po 0.18.9 (882467f, dyrygent f954bcd). Makiety 31 (ustawy) i 32 (Ministerstwo Infrastruktury) są zaakceptowane. Liczby są startowe: chat kodu stroi je w kalibracji, a każdą zmianę wpisuje do raportu kontroli.

**Podział (decyzja użytkownika U1):** **0.19.1a Polityka** (P1–P5b, Ministerstwo Obrony, handel emisjami) i **0.19.1b Społeczeństwo** (S1–S3, Ministerstwa Zdrowia i Nauki). Każda wersja ma osobną kontrolę (`raporty/kontrola_0.19.1a.md`, `…b.md`) i osobny pomiar GIG. Numery 0.19.2+ się nie zmieniają.

## Decyzje użytkownika (2026-11-24)

| Nr | Decyzja | Część |
|---|---|---|
| U1 | 0.19.1 dzielimy: najpierw a = Polityka, potem b = Społeczeństwo. Po ruchu klas (b) wybory stroimy jeszcze raz | całość |
| U2 | Symulacje państw (decyzja 4 z 2026-10-28): **lekki model kraju**. Każdy otwarty kraj ma koniunkturę, saldo budżetu, partię rządzącą **z 3**, kadencję i nastawienie do Polski. Wymiana rządu to losowanie ważone gospodarką (bez głosowania klas). Wydarzenia P1 wynikają z tego stanu. Koszt 1–3 ms/kw. (**Zmiana użytkownika: 3 partie w kraju obcym zamiast 4 z planu**) | A8, A9 |
| U3 | Partie w kraju startowym: **pula 9 typów, 6 miejsc**. Obecne partie stają się typami, partie z marginesu wchodzą przy kryzysie, a partia z poparciem poniżej 5% w 2 kolejnych wyborach wypada. 6 wydarzeń na typ, najwyżej 3 maile na kwartał | A1, A7 |
| U4 | Handel emisjami (odłożony z 0.18.8 H1) wchodzi do 0.19.1a jako **krajowy ETS w postaci ustawy**. Limit emisji maleje co rok, cena uprawnień rośnie przy przekroczeniu, stare bloki węglowe przechodzą na gaz albo OZE. Handel uprawnieniami między krajami trafia do 0.19.4 | A3 |
| U5 | Nowe urzędy (P5): **trzy, czyli Zdrowia, Nauki i Obrony** (oprócz Infrastruktury z P5a) | A2, B3 |
| U6 | Błędy z gry zgłoszone 2026-11-24 (10 pozycji) poprawić w tej wersji | AP |
| U7 | Bezpieczeństwo liczy też policję: **Ministerstwo Obrony i Bezpieczeństwa** (obrona i policja; w 0.19.2 policja w miastach) | A2 |
| U8 | Ministerstwa mają **własne budżety**, mogą proponować **upaństwowienie** strategicznych spółek i tworzyć **programy finansowania** nowych spółek sektora (z regulacją) | A10 |
| U9 | **Czarny rynek uprawnień do emisji:** lewe prawa zwiększają ich łączną ilość w obiegu | A11 |
| U10 | **Szara strefa na walnym:** ukrywanie wydatków, lewe uprawnienia, przekupstwo audytora, zatajanie pracowników na czarno w ESG, ukrywanie danych; robią to spółki same albo gracz; planowanie może dodać kilka mechanik | A12 |
| U11 | Przyjęte propozycje: **prezesi z nadania partii**, **lobbing botów obniża G** | A13, A14 |
| U12 | Przyjęte do 0.19.1b: **nierówności (Gini)** i **nauka zasila startupy**; do 0.19.2: **wybory samorządowe** | B1, B2, notatka 0.19.2 |
| U13 | Nowa wersja **Nauka 2** (system badań, łańcuchy i dobra kat. 3–4, nowe sektory po eurece, linie fabularne, superprojekty) — szkic w `plan_nauka_2.md` | osobna wersja |

## AP. Poprawki z gry (zgłoszenie użytkownika 2026-11-24)

Pierwsza część 0.19.1a, przed A0: baza A0 mierzy już grę po poprawkach. Każdy błąd ma osobny commit i test.

| Nr | Błąd | Gdzie (sprawdzone w kodzie) | Poprawka | Test |
|---|---|---|---|---|
| E1 | Oferta IPO dla banku, który już jest na giełdzie (Bank Hipotezy notowany od startu po 330 PLN). Gra nie sprawdza też, czy fundusz stać na zakup | `triggerBankIPOEvent` (`events.js:1256`) wybiera z `commercialBanks.filter(b => !b.isActive)`, a `bhi` ma `isActiveFromStart: true` (`companies.js:1276`). Prawdopodobnie flaga `isActive` banku i notowanie spółki (`getBankSymbol`) się rozjeżdżają | wykluczyć banki, których symbol jest już w `stocks`, i naprawić źródło rozjazdu flagi (sprawdzić `createBankFromDef`, `companies.js:2655`, i wczytanie zapisu). Oferta tylko wtedy, gdy `playerCash ≥ offerCost × 0,2`, a w oknie pokazać „stać Cię na N akcji” | żaden notowany bank nie dostaje oferty IPO, także po wczytaniu zapisu; oferta bez gotówki się nie pojawia |
| E2 | Ranking RateU sortuje po punktach, a nie po pokazanej literze: B stoi przed A, a C trafia do pierwszej piątki | `getRateURanking` (`esg.js:471`) sortuje po `getEsgScoreOf` (punkty z filarów), a lista pokazuje literę oceny publicznej (z szumem audytora) | sortowanie najpierw po literze publicznej (A > B > C > D), potem po punktach. Pierwsza dziesiątka ma tylko spółki o literze nie gorszej niż każda spółka poza nią | test: lista posortowana po literze jest monotoniczna; w top nie ma C, gdy są ≥ 10 spółek z A–B |
| E3 | Wymuszona sprzedaż pojedynczych akcji, żeby zebrać grosze (1 akcja za 1,98 PLN), za każdym razem z powiadomieniem | pętla wymuszonej sprzedaży (`player.js:2237–2256`) sprzedaje `ceil(needed / cena)` z każdej pozycji, także gdy `needed` to grosze | brak sprzedaży, gdy brakuje mniej niż 0,1% NAV albo 1 000 PLN (brak pokrywa saldo gotówki do zera albo debet techniczny do końca kwartału); jedno zbiorcze powiadomienie na kwartał zamiast jednego na pozycję | test: brak 5 PLN nie wywołuje sprzedaży; trzy sprzedaże w kwartale dają 1 powiadomienie |
| E4 | Emoji w UI: tematy maili (⚠ 📉 ✅), wpisy wiadomości (❄️ ⏳ 💡 🏛️), buźki relacji w oknie Firma, 🏦 w powiadomieniu | m.in. `openBankIPOOfferModal` (`ui.js:5770`), tematy `addMail`, `logEvent` w wielu plikach, okno Firma | wspólna funkcja zamiany emoji na ikonę SVG (`uiIcon`) dla tematów maili, wpisów dziennika i wiadomości oraz powiadomień; buźki relacji jako ikona i słowo. Nowe teksty 0.19.1a już bez emoji | test: skan DOM poczty, wiadomości, powiadomień i okna Firma nie znajduje emoji (wyrażenie `\p{Extended_Pictographic}`) |
| E5 | Prawdziwa marka wśród zmyślonych spółek: „PKP Cargo” | `companies.js:2245` (symbol PKC), `core.js:2055` | zmiana nazwy na zmyśloną, np. „PolKolej Cargo” (symbol PKC zostaje, więc zapis się nie zmienia); przegląd listy spółek pod kątem innych prawdziwych marek, wynik w raporcie | test: nazwa nie zawiera „PKP” |
| E6 | Liczby bez odstępu tysięcy w pasku wiadomości („5000,00 PLN”), a w oknach z odstępem | pasek wiadomości (tekst wpisów budowany bez `formatZl`) | kwoty w pasku przez `formatZl` / `formatNumberPl`; poprawić miejsca, które wstawiają `toFixed` do tekstu | test: wpisy paska z kwotą ≥ 1 000 mają odstęp tysięcy |
| E7 | Nieaktualne dane: NAV w nagłówku odświeża się dopiero po następnej akcji, a „Wartość ~2280 PLN” w zleceniu nie zmienia się razem z kursem | nagłówek i szuflada zlecenia | odświeżanie NAV w nagłówku po każdym ticku ceny (z ograniczeniem do 1 na klatkę) i przeliczanie wartości w otwartej szufladzie zlecenia przy zmianie kursu | test: po zmianie ceny i ticku nagłówek i szuflada pokazują nową wartość |
| E8 | Na szerokości 800 px tabela RateU przewija się w bok, a kolumna audytora jest ucięta | RateU (`internet.js`, `style.css`) | układ wąski: audytor i data w drugiej linii wiersza poniżej 860 px (próg jak w makiecie 32) | zrzut przy 800 px bez przewijania w bok |
| E9 | Okno oferty IPO nie zatrzymuje gry, a komunikat o przejęciu giełdy zatrzymuje | oferta IPO (`showBankIPOOfferModal`) | oferta IPO zatrzymuje grę tak samo jak przejęcie giełdy (ta sama pauza), a po zamknięciu gra wznawia się | test: otwarcie oferty ustawia pauzę, zamknięcie ją zdejmuje |
| E10 | Fundusz etyczny pokazuje uwagę o klientach etycznych, choć w funduszu nie ma żadnego takiego klienta | okno „O funduszu” (fundusz etyczny 0.18.9 G6) | uwagę pokazywać tylko, gdy jest ≥ 1 klient `ethical`; bez klientów zdanie „klienci etyczni przychodzą 2 × częściej” | test DOM: 0 klientów etycznych → brak uwagi |

## P0. Inwentaryzacja (kod `zmiany-AI`, 2026-11-24)

| Mechanika z listy | Stan w kodzie | Wniosek |
|---|---|---|
| Partie i wybory | 5 partii w `RULING_PARTIES` (`core.js:4824`): Rynkowa, Blok Państwowy, Ludowcy, Socjaldemokraci, Zieloni. W wyborach liczą się 4 miejsca (`PARTY_IDS`, `core.js:5388`), a 4. miejsce to Socjaldemokraci albo Zieloni (`syncFourthParty`, `core.js:5394`). Poparcie z klas (`CLASS_VOTE`, `core.js:5386`, tablice 4-kolumnowe) i koalicja przy < 40% (`resolveElection`, `core.js:6077`) | **Rozbudowa** (A1): miejsca 4 → 6, `CLASS_VOTE` jako obiekt `klasa → partia` |
| Zieloni (0.17.2) | Start z szansą 25%, zamiana przy zanieczyszczeniu ≥ 60, a przy presji ≥ 60 już od 50 (`maybeSwapGreens`, `core.js:5397`) | **Zostaje** jako reguła wejścia typu „Zieloni” w puli A1 |
| Programy partii | `PARTY_PROGRAMS` (`core.js:5378`) przesuwa ustawy, a `RULING_PARTIES` niesie prywatyzację, nacjonalizację, dotacje, `stateMood` i `defenseShare` | **Rozbudowa** (A1): program ekonomiczny (sektory, bank, handel) |
| Ustawy | 11 ustaw w `SOCIAL_LAWS` (`core.js:5323`), zapowiedź kwartał wcześniej (`announceLawChange`, `core.js:5836`), zmiana co 4 kw. (`core.js:6021`) | Zostają. `infrastructure` przechodzi do ministerstwa (A2), `emissionTrading` dochodzi (A3), karta ustawy według makiety 31 (A4) |
| Sponsoring | Darowizna w kampanii, limit 2% aktywów, podejrzliwość i zaufanie (`supportElectionCampaign`, `core.js:5086`). Przychylność po wyborach przez 2 lata (`settlePoliticalFavor`, `core.js:5108`). **Darowizna nie zmienia poparcia** | **Rozbudowa** (A5): pakiety +5% poparcia |
| Lobbing | Brak (`grep lobb` = 0 trafień) | **Nowe** (A5) |
| Polityki wzmacniające i osłabiające spółki | Zdarzenia spółek państwowych `STATE_COMPANY_EVENTS` (`core.js:5157`), skutki zapowiedzi `LAW_ANNOUNCEMENT_EFFECTS`. Brak polityk sektorowych (np. podatek cukrowy) | **Nowe** (A5): `SECTOR_POLICIES` |
| Nepotyzm | Tylko poziom 1, czyli dostęp do spółek Skarbu Państwa (`player.js:203`, blokada `player.js:301`) | **Rozbudowa** (A6): poziomy 2–4 |
| Szósty zmysł | `triggerSixthSenseEvent` (`core.js:5243`, `events.js:657`): przeczucie cyklu sektora, bez spółek państwowych | Bez zmian. Nepotyzm 3 daje wiedzę o ruchach rządu |
| Wydarzenia państw obcych | Kraje (`countries_data.js`, 10 krajów) mają fazę rynku (`advanceCountryRegime`, `countries.js:357`), stopę, `security` i zdarzenia **spółek** (`applySpecialEvents`, `countries.js:499`). Zarażanie kryzysem (`countries.js:1290–1330`). Brak polityki, budżetu i wydarzeń kraju | **Nowe** (A8, A9) |
| Populacja i klasy | 6 klas (`SOCIETY_CLASSES`, `core.js:5278`), ruch `applyClassMobility` (`core.js:5532`) z **powrotem do struktury startowej 3% na kwartał** (`CLASS_REVERSION`, `core.js:5290`), limit ±0,8% (`getClassMobilityShift`, `core.js:5556`) | **Diagnoza S1** (B0): powrót 3%/kw. (ok. 11,5% na rok) zjada każdy awans. Wyjaśnia to wynik z 0.17.1 (24 → 23%) |
| Programy socjalne (0.15.4 P7) | `SOCIAL_PROGRAMS` (`core.js:5984`): rodziny 40%, oświata 30%, zdrowie 30%, z nadwyżki skarbu (`settleSocialPrograms`) | Rodziny zostają programem, a oświata i zdrowie przechodzą do ministerstw (B3) |
| Presja ekologiczna (0.18.6 O5) | `ECO_PRESSURE_RULES` (`energy.js:457`), presja ≥ 70 zaostrza politykę klimatyczną (`energy.js:483`) | Zostaje. Presja popycha też ETS (A3) |
| Opłata klimatyczna, fundusz energii | `CLIMATE_FEES` (`energy.js:441`), `collectClimateFee` (`energy.js:590`), dopłaty OZE z funduszu (`payOzeSubsidies`, `energy.js:741`) | Zostaje. ETS korzysta z tej samej pętli i funduszu (A3) |
| Konwersja węgla | Tylko przy incydencie: `energy.js:994` (węgiel → OZE z szansą `ecoHeat`) | **Rozbudowa** (A3): konwersja z ceny uprawnień |
| Obronność | `security.js:9–110`: budżet = wpływy × `defenseShare` partii, zamówienia według kapitalizacji, ×1,5 po embargu, kraje obce stałe 2,5% | **Przejmuje Ministerstwo Obrony** (A2). Kraje obce dostają udział od partii (A8) |
| Infrastruktura | `SOCIAL_LAWS.infrastructure`, `INFRA_LEVELS` (`infrastructure.js:20`), `settleInfraBudget` (`infrastructure.js:352`), `processInfraQuarterly` (`infrastructure.js:366`) | **Ministerstwo Infrastruktury** (A2, P5a) |
| Poziom życia (0.17.2) | `getLifeFactors` (`energy.js:703`): konsumpcja, zdrowie, bezpieczeństwo, edukacja, informacja. Wpływa na migrację, populację i głosy (`getLifeVoteAdj`) | **Rozbudowa** (B4): zdrowie i edukacja z indeksów S2, konsumpcja z klas S1 |
| Zdrowie, szpitale, nauka | Łańcuch `health` (`goods.js:131`: leki, sprzęt medyczny). Megaprojekt „Szpital kliniczny” (`state.js:711`) staje się spółką państwową SZK (`state.js:926`). Edukacja 0–100 z priorytetem partii (`core.js:5615`). Brak wskaźników zdrowia i nauki | **Nowe** (B1, B2) |
| Czas kroku | Kontrola 0.18.9: 6,5 roku **788 ms/kw.**, 20 lat **1189 ms/kw.** (baza 1110) | Budżet patrz H2 |
| Zapis | `SAVE_FORMAT_VERSION = 26` (`main.js:32`) | a → 27, b → 28 |

**Skreślone jako duplikaty:** programy socjalne (są od 0.15.4), wejście Zielonych (jest od 0.17.2 i 0.18.6), presja ekologiczna (jest od 0.18.6), szósty zmysł (bez zmian), łącza jako 4. tryb szlaków (decyzja planu P5a: w 0.19.2).

---

# 0.19.1a Polityka

## Model

### Partie w kraju startowym (A1, U3)

| Typ (`id`) | Dziś | Program ekonomiczny (nowe pola) | Wejście do puli / wyjście |
|---|---|---|---|
| liberalna (`market`) | Koalicja Rynkowa | prywatyzacja, niższe ustawy socjalne; sektory + Finanse, Technologia; bank: neutralny; handel: wolny | na start |
| centrum (`state`) | Blok Państwowy | nacjonalizacja, infrastruktura; sektory + Energia, Budowlany; bank: gołębi; handel: umiarkowany | na start |
| populistyczna (`people`) | Ludowcy | płaca minimalna, zasiłki, mieszkania; sektory + Żywność, Usługi; bank: gołębi; handel: protekcjonizm | na start |
| socjaldemokracja (`social`) | Socjaldemokraci | progi CIT, antymonopol; + Medycyna; bank: neutralny | na start |
| technokraci (`tech`) | **nowa** | edukacja wysoka, infrastruktura, ulga B+R; + Badania, Technologia; bank: jastrzębi (niezależność); handel: wolny | na start |
| Zieloni (`green`) | Zieloni | polityka klimatyczna, ETS, OZE; + OZE; − Energetyka węglowa | szóste miejsce na start z szansą 25% (`GREENS_START_CHANCE`), inaczej przez zanieczyszczenie (`maybeSwapGreens`) |
| libertariańska (`libert`) | **nowa** | wszystko w dół, deregulacja, niższe podatki; + Finanse; bank: jastrzębi; handel: wolny | szóste miejsce na start, gdy nie ma Zielonych; albo wejście przy deficycie ≥ 4 kw. |
| komunistyczna (`commie`) | **nowa** | nacjonalizacja ×2, prawa pracownicze, zasiłki; − Finanse, Nieruchomości; bank: gołębi; handel: autarkia | wejście przy bezrobociu ≥ 10% albo w kryzysie (etap ≥ 2 linii kryzysu) |
| anarchistyczna (`anarch`) | **nowa** | antysystemowa: nigdy nie rządzi sama, w koalicji blokuje zmiany ustaw (0 zmian w kadencji); + 0 | wejście przy korupcji ≥ 60 albo zaufaniu do państwa < 30; najwyżej 8% poparcia |

- **6 miejsc**, `PARTY_IDS` zastępuje `macro.election.parties` (lista 6 `id`). Pozostałe typy czekają w puli.
- **Wyjście:** partia poza rządem z poparciem < 5% w 2 kolejnych wyborach. **Wejście:** na wolne miejsce wchodzi jeden typ z puli, którego warunek jest spełniony (przy kilku losowanie). Najwyżej 1 zmiana na wybory, wpis w Gazecie i dzienniku. Liberalna, centrum i populistyczna nie wypadają nigdy (rdzeń sceny, H3).
- **Poparcie:** `CLASS_VOTE[klasa][partia]` (obiekt zamiast tablicy). Nowe typy dostają wagi tak, żeby przy starcie zabierały poparcie proporcjonalnie (technokraci 6–9%, libertarianie 4–6%, komuniści 3–5%, anarchiści 2–4%). Reszta jak dziś: zmęczenie kadencją, zła koniunktura, poziom życia, presja dla Zielonych.
- **Program ekonomiczny** (`RULING_PARTIES[id].econ`): `sectors` (± premia wyceny 1–2% dla sektorów lubianych i nielubianych, liczona względem średniej, więc **średnia zero** dla rynku), `bank` (−1, 0, +1: przesunięcie celu stopy banku centralnego o ±0,25 pp w decyzji banku), `trade` (`free`, `mixed`, `protect`, `autarky`). W 0.19.1a ten ostatni parametr jest tylko zapisywany i pokazywany. Doktryny handlowe czyta 0.19.4.
- **Dzisiejsze ruchy partii** w `PARTY_PROGRAMS` zostają (nowe typy dostają własne listy). Ruchy `infrastructure` i obrona przechodzą na ministrów (A2).

### Urzędy: Ministerstwo Infrastruktury (P5a) i Ministerstwo Obrony i Bezpieczeństwa (A2, U5, U7)

Wspólny wzór `MINISTRIES` (`ministries.js`, nowy plik bez DOM). Ministerstwo ma `level` 0–4, `minister` (nazwisko z generatora, partia rządząca albo koalicjant), `lastChange`, `plan[]` i `lobby`. Co kwartał minister może zmienić poziom o 1 według programu partii. Reguła stanu działa najwyżej raz na rok. Ustawa znika z listy ustaw i staje się „polityką ministerstwa” (grupa „Polityki ministerstw” w makiecie 31).

| Ministerstwo | Poziomy | Program | Reguła stanu | Budżet i skutki |
|---|---|---|---|---|
| **Infrastruktury** | `INFRA_LEVELS` bez zmian (start 2) | ruchy `infrastructure` z dzisiejszych programów (centrum i populiści +1, liberałowie −1, technokraci +1) | przepustowość któregoś trybu < 0,85 → +1 | jak `plan_0.19.md` P5a: udział wpływów + raty; **plan inwestycji na 4 kw.** (z `pickInfraType`, ogłoszenia z planu); deficyt skarbu 2 kw. → minus jedna pozycja planu |
| **Obrony i Bezpieczeństwa** (MOiB, zmiana użytkownika U7) | udział wpływów na obronę 1,5 / 2,0 / 2,5 / 3,0 / 3,5% (start według partii rządzącej: dzisiejsze `defenseShare` 0,015–0,035 to poziomy 0–4) oraz **finansowanie policji** (dziś Policja dostaje budżet w pętli instytucji, `state.js:1821–1824`) | liberałowie 1, centrum 3, populiści 1, socjaldemokraci 0, technokraci 2, Zieloni 0, libertarianie 1, komuniści 3, anarchiści 0; policja: centrum, populiści i komuniści +1, libertarianie i anarchiści −1 | szok geopolityczny (`noteGeopoliticalShock`) → obrona +1 na 4–8 kw. zamiast dzisiejszego ×1,5; korupcja ≥ 60 albo mafia aktywna → policja +1 | `settleDefenseBudget` czyta poziom ministerstwa zamiast `defenseShare` partii; budżet policji płynie z ministerstwa (te same kwoty co dziś przy poziomie startowym); **plan zamówień** (3 największe zamówienia kwartału ze spółką i kwotą); bezpieczeństwo (`getHomeSecurityLevel`) dalej z obrony i policji; kontrakty MON z przychylności (`settlePoliticalFavor`) bez zmian. W 0.19.2 policja dzieli budżet na miasta |

Minister podnosi poziom przy lobbingu (A5) z szansą lobbingu. Nepotyzm 3 (A6) pokazuje plan obu ministerstw kwartał wcześniej.

### Ministerstwa: własne budżety, upaństwowienie i programy sektorowe (A10, U8)

- **Własny budżet:** ministerstwo dostaje co kwartał przydział (udział wpływów według poziomu). Niewydana część przechodzi na następny kwartał, najwyżej do 4 przydziałów, a nadwyżka wraca do skarbu. Przy deficycie skarbu przez 2 kw. przydział spada o 10% (wtedy MI tnie plan jak w P5a). Saldo widać w karcie ministerstwa, a w Budżecie państwa jest jedna linia na ministerstwo.
- **Upaństwowienie spółki strategicznej** (pomysł użytkownika): ministerstwo może zaproponować wezwanie Skarbu Państwa na spółkę ze swojej dziedziny (MOiB: Obronność; MI: Budowlany, Transport i logistyka; w 0.19.1b Zdrowie: Medycyna). Warunki: partia rządząca ma `nationalization ≥ 1,3`, a spółka jest strategiczna, czyli jest największa w podsektorze albo grozi jej przejęcie przez kapitał zagraniczny (Gigant, wezwanie obcego) albo upadłość (`financialHealth ≤ −3`). Wezwanie do 51% z premią 10–20% płaci budżet ministerstwa plus skarb. Akcjonariusze, w tym gracz, mogą odpowiedzieć na wezwanie. Limit: 1 na ministerstwo na 8 kw. Wezwanie blokuje ustawa antymonopolowa „surowa”, gdy po nim państwo miałoby > 50% sektora. Liberałowie i libertarianie w rządzie robią odwrotnie: prywatyzacja z `PARTY_EVENTS`.
- **Program finansowania nowych spółek sektora** (pomysł użytkownika, ocena planowania: ma sens, jeśli są limity): ministerstwo ogłasza program na 8 kw. dla sektora ze swojej dziedziny (MOiB: Obronność i cyberbezpieczeństwo; MI: Budowlany i Transport; Zdrowie i Nauka w 0.19.1b). Skutek: startupy tego sektora w Inkubatorze mają szansę sukcesu +10 pp i dotację 10–20% rundy, a debiut z sektora jest 1,5 × częstszy. **Regulacja:** najwyżej 1 program na ministerstwo, koszt ≤ 15% budżetu ministerstwa, istniejący limit udziału sektora na giełdzie 40% (`sectorShareCap`) obowiązuje, a startup z dotacją nie może przez 4 kw. po debiucie przejść do spółki gracza (antynadużycie).

### Czarny rynek uprawnień do emisji (A11, U9)

- Przy ETS ≥ 1 spółka emitująca może kupić **lewe uprawnienia** za 40% ceny rynkowej. Pokrywają one jej koszt, ale nie zmniejszają emisji, więc **łączna liczba uprawnień w obiegu rośnie** (`society.ets.fake`). Zanieczyszczenie liczy się z prawdziwych emisji, a cena uprawnień z emisji względem limitu powiększonego o lewe uprawnienia (rynek „widzi” więcej uprawnień, więc cena spada dla wszystkich).
- **Kto kupuje:** boty z cechą `ignorant` albo polityką `exploit`, przy cenie uprawnień > 1% przychodu i słabej kontroli UEiE (poziom ≤ 2), z szansą 5–15% na kwartał. Gracz robi to uchwałą „szarej strefy” na walnym (A12).
- **Wykrycie:** co kwartał UEiE sprawdza spółki z szansą `checks` (`ENERGY_OFFICE_RULES.checks`, `energy.js:445`) × 1,5. Przy wykryciu kara 3 × wartość lewych uprawnień, ich unieważnienie, ESG G −30 na 8 kw., kurs −8–15% i wpis w Gazecie. Przy UEiE ≥ 4 raz w roku audyt obiegu: lewe uprawnienia powyżej 5% obiegu dają ogólną kontrolę (szansa wykrycia ×2 przez 4 kw.).

### Szara strefa na walnym zgromadzeniu (A12, U10)

Nowa grupa uchwał „Szara strefa” w walnym (tajna: nie trafia do dziennika ani newsów, dopóki jej nie ujawnią). Gracz ma do niej dostęp w spółce, którą kontroluje (większość albo kontrola WZA). Boty podejmują te decyzje same (szansa według cech CEO z 0.18.9: `ignorant` × 2, `etyk` × 0; polityki `exploit`; presji gotówki; spadków kursu). Każda spółka ma **licznik ryzyka** `stock.shady` (0–100), który rośnie z każdą decyzją, a co kwartał spada o 5. Szansa wykrycia na kwartał = `shady` / 400 × skuteczność instytucji (KNF, Policja, UEiE, audytor) + dziennikarze FLESZ 2%.

| Decyzja | Skutek | Kto wykrywa | Kara po ujawnieniu | `shady` |
|---|---|---|---|---|
| **Ukrywanie wydatków** | raportowany zysk +5–15% przez 1–4 kw. (koszty przesunięte poza bilans) | audytor przy audycie, KNF | korekta wyniku, kurs −15–30%, kara KNF 1–2% przychodu | +20 |
| **Lewe uprawnienia do emisji** | jak A11 | UEiE | jak A11 | +15 |
| **Przekupstwo audytora** | ocena kredytowa +2 stopnie (dziś boty robią to losowo, `listings.js:635`; gracz zleca świadomie u małego audytora) | ujawnienie jak dziś (`listings.js:664`), Policja | jak dziś: kurs, kara, audytor traci licencję; G −30 | +25 |
| **Zatajanie pracowników na czarno** | szara strefa (`getGreyShare`) nie wchodzi do filaru S w ocenie publicznej ESG | inspekcja pracy (dzisiejsze kontrole szarej strefy), audytor ESG | S −25 i G −20 na 8 kw., kurs −5–10%, kara za szarą strefę jak dziś | +15 |
| **Ukrywanie złych danych** | zły raport kwartalny ogłoszony 1 kw. później (kurs nie spada od razu) | KNF | kurs −10–20% przy ujawnieniu, a jeśli ktoś sprzedał w tym czasie akcje: podejrzenie insider tradingu (gracz: podejrzliwość +30) | +20 |
| *propozycja planowania:* **Zmowa przetargowa** | spółka budowlana umawia się z inną na wyższą cenę oferty w przetargu państwa (+10% marży kontraktu) | urząd przez ustawę antymonopolową (szansa ×1,5 przy „surowej”) | kara 3% przychodu, zakaz przetargów państwa na 8 kw. | +20 |
| *propozycja planowania:* **Transfer zysków za granicę** | CIT spółki −3 pp przez spółkę zależną za granicą (gdy ją ma) | skarbówka (KNF + Policja), rząd liberałów mniej uważny | zaległy podatek × 2, G −15 | +10 |

- **Gracz:** każda jego decyzja dodaje też podejrzliwość (`getRecord('player').suspicion`, +5–15) i przy wykryciu kosztuje zaufanie funduszu (−3–8). Spółka z ujawnioną aferą dostaje w karcie wpis „afera: …” na 8 kw.
- **Limity:** ≤ 2 decyzje szarej strefy na spółkę na rok. W serii afery w 3–8% spółek na rok.

### Prezesi z nadania partii (A13, U11)

Po zmianie władzy każda spółka państwowa z szansą 50% dostaje nowego prezesa (wpis „karuzela kadrowa”, jak dziś zdarzenie `st_politics`). Cecha nowego CEO zależy od partii: Zieloni → `ekolog`, centrum i komuniści → `konserwatysta`, populiści → `ignorant` (50%), technokraci → `etyk` i +10% tempa badań, liberałowie i libertarianie → bez cechy, ale +20% szansy prywatyzacji. Cechy działają jak w 0.18.9 G3. Zmiana prezesa daje kurs ±2% (rynek ocenia cechę).

### Lobbing botów obniża G (A14, U11)

Duże spółki (top 10% kapitalizacji) prowadzą kampanie lobbingu za swoimi politykami sektorowymi (propozycja PP1 przyjęta): 1 kampania na sektor naraz. Gracz widzi je w karcie ustawy („Chcą zmiany: …”). Aktywna kampania obniża filar G spółki o 5, a sponsoring partii o 10. Dziennikarze ujawniają kampanię z szansą 10% na kwartał: kurs −3–6% i G −15 na 4 kw.

### Handel emisjami (A3, U4)

- **Ustawa** `emissionTrading` w grupie Energia i klimat: poziomy `brak`, `pilotaż`, `pełny`, `zaostrzony` (0–3, start 0). Ikona `emisje`. W programach: Zieloni +1, socjaldemokraci +1, technokraci +1, liberałowie −1, libertarianie −1, populiści −1. Przy presji ≥ 70 i polityce klimatycznej na maksimum rząd zapowiada ETS +1 z tą samą szansą 8% (`ECO_PRESSURE_RULES.lawChance`).
- **Limit:** przy wejściu na poziom 1 `cap0` = emisje kraju z ostatnich 4 kw. Co rok limit maleje o 2 / 4 / 6% (poziomy 1–3). Na poziomie 1 30% uprawnień jest darmowych (H6).
- **Cena uprawnienia** `P = P0 × (emisje / limit)^3`, przycięta do widełek [0,2; 4] × `P0`. `P0` liczymy tak, żeby przy emisjach równych limitowi koszt wynosił 0,5% przychodu przy emisyjności 1, czyli tyle co poziom „Niska” opłaty klimatycznej. **Koszt dla spółki** = przychód × emisyjność × P (bez części darmowej), w tej samej pętli co `collectClimateFee`. Wpływy trafiają do funduszu energii, więc saldo budżetu się nie zmienia (jak dziś).
- **Konwersja bloków:** spółka z `power.type = coal`, która przez 4 kolejne kwartały płaci za uprawnienia > 1,5% przychodu, zleca konwersję: gaz (6–8 kw., koszt 0,6 rocznego przychodu segmentu) albo OZE (gdy CEO jest ekologiem z 0.18.9 albo presja ≥ 60). Konwersja zmienia `power.type` po ukończeniu. Tylko 1 konwersja w spółce naraz. Bot bez gotówki odkłada konwersję i płaci dalej.
- **Cel:** zanieczyszczenie po 20 latach **55–65** w grach, w których ETS był ≥ 1 przez ≥ 8 lat. Średnia wszystkich gier ≤ 66.

### Sponsoring, lobbing i polityki sektorowe (A5, P3)

- **Sponsoring (pakiety):** w kampanii gracz kupuje pakiet dla partii. Pakiet kosztuje 0,25% aktywów funduszu (co najmniej 50 000 PLN) i daje **+5% względnego poparcia** tej partii (np. 20% → 21%) w wyborach. Najwyżej 3 pakiety na partię i 2% aktywów łącznie (dzisiejszy limit). Podejrzliwość i zaufanie liczymy jak dziś. Przychylność po wyborach liczymy jak dziś (`settlePoliticalFavor`).
- **Lobbing** (`lobby.js` albo sekcja w `ministries.js`; przycisk „Lobbing” z makiety 32): cel to (a) kierunek ustawy, (b) poziom ministerstwa albo konkretna pozycja planu inwestycji, (c) polityka sektorowa. Koszt kwartalny to 0,1% aktywów, a kampania trwa 1–4 kw. Każdy kwartał daje szansę: baza 15%, +10% przy zgodności z programem partii rządzącej, −10% przy sprzeczności, +10% przy przychylności (`getPoliticalFavor` > 0), −10% przy niechęci. Sukces zwiększa wagę ruchu ×3 w `pickLawChange` przy najbliższej zmianie albo daje decyzję ministra +1. Najwyżej 1 kampania lobbingu naraz (2 od nepotyzmu 2). Podejrzliwość +2 na kwartał.
- **Polityki sektorowe** `SECTOR_POLICIES` (decydują partie, zmiana jak ustawa z zapowiedzią): podatek cukrowy (Żywność −1 pp marży, Medycyna +0,3 pp), akcyza na alkohol (Alkohole −1,5 pp), dopłaty rolnicze (Rolnictwo +1 pp), ulga B+R (Badania i Technologia +0,8 pp), podatek bankowy (Bankowość −1 pp), podatek cyfrowy (Technologia, Media, Gaming −0,7 pp), dopłaty do aut elektrycznych (Motoryzacja +0,6 pp), ulga mieszkaniowa (Budowlany i Nieruchomości +0,6 pp). Skutek dochodzi do marży przez `getSocietyGrowthAdj`, a zapowiedź daje impuls ceny jak `LAW_ANNOUNCEMENT_EFFECTS`. Na starcie wszystkie są wyłączone. Partie mają je w ruchach (populiści: ulga mieszkaniowa, dopłaty rolnicze; Zieloni: auta elektryczne; socjaldemokraci: podatek bankowy; technokraci: ulga B+R; liberałowie znoszą podatki). W karcie ustaw to grupa „Polityki sektorowe”.

### Nepotyzm 2–4 (A6, P4; decyzja 3 z 2026-10-25)

| Poziom | Koszt (pkt) | Działanie | Ryzyko |
|---|---|---|---|
| 1 (jest) | 1 200 | dostęp do spółek Skarbu Państwa | — |
| 2 | 3 500 | **Sugestia sprzedaży:** raz na rok gracz prosi spółkę państwową o sprzedaż funduszowi do 3% akcji z pakietu Skarbu Państwa po kursie −2% (zgoda z szansą 60% przy przychylności, 30% bez niej, 10% przy niechęci); druga kampania lobbingu | afera nepotyzmu: 4% na użycie |
| 3 | 8 000 | **Poufne informacje:** kwartał wcześniej zapowiedź ustawy (zanim ją ogłoszą), plan obu ministerstw i najbliższe zdarzenie spółek państwowych (`triggerStateCompanyEventCycle` losuje je z wyprzedzeniem). Mail „Szwagier w ministerstwie” | afera: 2% na kwartał, gdy gracz handluje spółką, której dotyczy informacja |
| 4 | 15 000 | **Sugerowanie inwestycji:** raz na rok gracz wskazuje spółce państwowej projekt z `INVESTMENT_CATALOG` albo pozycję w planie ministerstwa. Spółka gracza w przetargu na tę pozycję dostaje +10% oceny oferty | afera: 6% na użycie |

**Afera nepotyzmu:** wpis w Gazecie, KNF (podejrzliwość +20), zaufanie −5, utrata najwyższego poziomu nepotyzmu (bez zwrotu punktów). Przy przychylności po wyborach szansa afery ×0,7.

### Kraje obce: lekki model (A8, U2) i wydarzenia (A9, P1)

- **Stan** `countryState[id].pol = { econ, budget, ruling, parties[3], termLeft, stance, lastEvent }` tylko dla krajów otwartych (`getJoinedCountries`):
  - `econ` −1…1 z fazy i premii rynku kraju (`marketRegimes[id]`),
  - `budget` (saldo w % PKB): co kwartał dryf w stronę `−1% + 2 × econ`, minus wydatki partii (populiści i komuniści −0,5 pp), plus przypadkowy szok,
  - `parties`: 3 typy z profilu kraju (`COUNTRY_POLITICS` w `countries_data.js`: DE centrum, socjaldemokracja, Zieloni; US liberalna, populistyczna, libertariańska; CZ centrum, liberalna, populistyczna; SE socjaldemokracja, liberalna, Zieloni; CH liberalna, centrum, Zieloni; FR centrum, socjaldemokracja, populistyczna; JP centrum, liberalna, technokraci; TW liberalna, centrum, technokraci; CN komunistyczna jako stała, `fixed: true`; IN populistyczna, centrum, liberalna),
  - `termLeft`: kadencja 16 kw. (US 16, JP 12, reszta 16; CN bez wyborów). Na końcu kadencji rząd zostaje z szansą `0,5 + 0,3 × econ + 0,1 × sign(budget)`, a inaczej wygrywa jedna z dwóch pozostałych partii (wagi 50/50),
  - `stance` −100…100 do Polski: start 0 (dla UE +20). Spada przy dużych udziałach gracza w spółkach państwowych kraju (> 10%), przy przejęciach i przy protekcjonistycznym rządzie. Rośnie przy wolnym handlu i umowach (0.19.4).
- **Skutki:** partia rządząca przesuwa cel premii rynku kraju o program ekonomiczny (±0,5 pp rocznie, średnia zero po krajach), stopę kraju o `bank` (±0,25 pp do `rateMean`) i udział obronny (`getGlobalDefenseIndex` bierze udział partii zamiast stałych 2,5%, średnio nadal 2,5%). `stance` zmienia cenę biletu (`getTicketPrice`) ±20% i szansę zgody nadzoru kraju na wezwanie.
- **Wydarzenia państw obcych** `FOREIGN_POLITICAL_EVENTS` (12 typów, każdy z warunkiem stanu i wagą profilu): prezydent-celebryta („prezydent idiota”: premia −2 pp na 4 kw., waluta −3%), zamknięcie granicy (brak nowych biletów i debiutów przez 2–4 kw., `stance` −15), ucieczka ludzi (kraj: `econ` −0,2; Polska: napływ imigrantów +0,3% populacji do klasy biednej), dofinansowania sektora (premia sektora +3% na 4 kw.), nacjonalizacja spółki (spółka `kind: 'state'` odkupuje akcje po kursie −10%, posiadacze dostają gotówkę), reforma podatkowa (premia ±2 pp), wybory przedterminowe (`termLeft = 1`), strajk generalny, skandal korupcyjny, kryzys budżetowy (przy `budget` < −5%: stopa +1 pp, waluta −5%), umowa z Polską (`stance` +20), sankcje na spółkę (jak dzisiejsze `sanctions`). **Limit:** ≤ 1 wydarzenie na kraj na rok i ≤ 2 na kwartał łącznie. Mail tylko posiadaczowi akcji kraju (reguła z 0.18, toast Giganta). Pozostałe trafiają do dziennika i newsów.

### Wydarzenia partii (A7, P2: 6 na typ)

`PARTY_EVENTS[typ]` to 6 wydarzeń na typ: 4 dla partii w rządzie i 2 dla opozycji. 9 typów daje 54 wydarzenia. Przykłady: populiści „13. emerytura” (zasiłki o 1 w górę poza harmonogramem, Usługi +), liberałowie „prywatyzacja pakietu” (spółka państwowa sprzedaje 10% na rynku), technokraci „reforma cyfrowa państwa” (Technologia +2%, informacja +3 w poziomie życia), komuniści „renacjonalizacja” (po prywatyzacji kurs −8%), anarchiści „blokada sejmu” (brak zmiany ustaw przez 1 kw.), Zieloni „zakaz nowych bloków węglowych” (energetyka węglowa −4%), opozycja „wotum nieufności” (szansa wyborów przedterminowych 20%). Losowanie: 1 próba na kwartał, szansa 15%, wagi według typu partii rządzącej i koalicjanta. **Wspólny limit 3 maili na kwartał** z wydarzeniami spółek państwowych, ustawami i ministerstwami. Nadmiar idzie do dziennika.

## Części 0.19.1a

| Część | Plan | Zakres | Test i bramka |
|---|---|---|---|
| **A0** | P0 | **Baza:** seria 24 × 6,5 roku i 10 × 20 lat na `zmiany-AI` (882467f). GIG, marże, czas kroku, zanieczyszczenie, wybory (udział kwartałów u władzy według partii, reelekcja, koalicje), `defenseShare`, poziom infrastruktury. Sonda `politics` w `tests/przebiegi.html` | raport `raporty/diagnoza_polityka_0.19.1a.md`; liczby bazowe do bramek AK |
| **A1** | P2 | Partie: 6 miejsc, pula 9 typów, `macro.election.parties`, `CLASS_VOTE` jako obiekt, wejście i wyjście, program ekonomiczny (`econ`: sektory ze średnią zero, bank, handel). Migracja: 4 miejsca → 6 (dodaje `tech` i `green` albo `libert`), darowizny według `id` | testy: start ma 6 partii; wyjście po 2 wyborach < 5% (nie z rządu, nie rdzeń); wejście komunistów przy bezrobociu ≥ 10%; średni wpływ `econ.sectors` na rynek 0 ± 0,1%; seria: udział kwartałów u władzy liberałów, centrum i populistów ±8 pp od A0, reelekcja ±5 pp |
| **A2** | P5, P5a | `ministries.js`: Ministerstwo Infrastruktury (P5a z planu: poziom, plan na 4 kw., reguła 0,85, cięcie przy deficycie) i Obrony (poziomy udziału, reguła szoku, plan zamówień). `infrastructure` i obrona wypadają z ruchów partii i przechodzą do ministrów. Migracja: `society.laws.infrastructure` → `society.ministries.infra.level`, `defenseShare` partii → `ministries.defense.level` | testy: bez zmiany partii poziom infrastruktury w serii ±0,3 od A0 i udział obronny ±0,002; reguła 0,85 najwyżej raz na rok; plan ≤ 4 pozycje i zgodny z ogłoszonymi projektami; szok → MON +1 na 4–8 kw.; GIG i marże ±0,3 pp |
| **A3** | (0.18.8 H1) | ETS: ustawa, limit, cena, koszt w pętli opłaty klimatycznej, fundusz, konwersja bloków, ruchy partii, reakcja na presję | testy: cena rośnie przy emisjach > limitu; koszt 0 przy emisjach ≤ części darmowej; konwersja po 4 kw. > 1,5%; saldo budżetu bez zmian; seria 20 lat: zanieczyszczenie 55–65 w grach z ETS ≥ 1 przez ≥ 8 lat, średnia ≤ 66; marże 0 ± 0,3 pp |
| **A4** | P5b | Karta ustawy według makiety 31: jedna funkcja `renderLawCard`, grupy (Praca i socjal, Rynek i spółki, Energia i klimat z ETS, Polityki ministerstw: infrastruktura i obrona, Polityki sektorowe), skrót 4 ustaw w Kraju, pełna lista w Prawie, pole `effects` przy `SOCIAL_LAWS`, ikony SVG | testy z makiety 31 (brak emoji, jedna funkcja w obu miejscach, te same liczby i poziomy, unikalne id); karta ministerstwa infrastruktury według makiety 32 |
| **A5** | P3 | Sponsoring (pakiety +5%), lobbing (cele, szanse, koszt), `SECTOR_POLICIES` (8 polityk z zapowiedzią i ruchami partii) | testy: pakiet podnosi poparcie o 5% względnie, limit 3 pakiety i 2% aktywów; szansa lobbingu na krańcach (5–45%); polityka zmienia marże sektora o wpisaną wartość; seria: GIG ±0,3 pp, marże 0 ± 0,3 pp |
| **A6** | P4 | Nepotyzm 2, potem 3, potem 4 (osobne commity), afera | testy: poziom 2 sprzedaje ≤ 3% po kursie −2%, raz na rok; poziom 3 pokazuje zapowiedź przed `announceLawChange`; afera odbiera najwyższy poziom; 6. zmysł nadal pomija spółki państwowe |
| **A7** | P2 | `PARTY_EVENTS` (54) i wspólny limit 3 maili na kwartał | testy: każdy typ ma 6 wydarzeń (4 + 2); w serii ≤ 3 maile polityczne na kwartał w 100% kwartałów; GIG ±0,3 pp |
| **A8** | decyzja 4, U2 | Kraje obce: `pol` (econ, budget, 3 partie, kadencja, stance), `COUNTRY_POLITICS`, skutki dla premii, stopy, obronności i biletów | testy: CN bez wyborów; wymiana rządu częstsza przy `econ` < 0; średni wpływ programów na premię krajów 0 ± 0,2 pp; czas ≤ 3 ms/kw. przy 10 krajach |
| **A9** | P1 | `FOREIGN_POLITICAL_EVENTS` (12) z limitami | testy: ≤ 1 na kraj na rok, ≤ 2 na kwartał; mail tylko posiadaczowi; nacjonalizacja wypłaca posiadaczom gotówkę; GIG ±0,3 pp |
| **A10** | P5, U8 | Budżety ministerstw (przydział, przeniesienie, linie budżetu), upaństwowienie spółek strategicznych, programy finansowania sektora | testy: przeniesienie ≤ 4 przydziały; wezwanie tylko przy warunkach i ≤ 1 na 8 kw.; blokada antymonopolowa; program podnosi szansę startupów o 10 pp i nie łamie limitu 40%; seria: 0–3 upaństwowienia na 20 lat, GIG ±0,3 pp |
| **A11** | U9 | Czarny rynek uprawnień: zakup, wpływ na cenę i obieg, wykrycie przez UEiE, kary | testy: lewe uprawnienia zwiększają obieg i obniżają cenę; zanieczyszczenie z prawdziwych emisji; wykrycie z karą 3 ×; seria: lewe ≤ 10% obiegu przy UEiE ≥ 3, zanieczyszczenie dalej w bramce A3 |
| **A12** | U10 | Szara strefa na walnym: 5 decyzji użytkownika + 2 propozycje planowania, licznik `shady`, wykrycie, kary, decyzje botów | testy: każda decyzja daje opisany skutek i `shady`; tajność (brak wpisu do ujawnienia); wykrycie rośnie z `shady` i instytucjami; `etyk` nigdy nie decyduje; seria: afery w 3–8% spółek na rok, marże 0 ± 0,3 pp |
| **A13** | U11 | Prezesi z nadania partii | test: po zmianie władzy ≈ 50% spółek państwowych ma nowego CEO z cechą partii; seria: rozkład cech CEO ogółem ±2 pp od 0.18.9 |
| **A14** | U11, PP1 | Lobbing botów i jego wpływ na G | testy: ≤ 1 kampania na sektor; kampania −5 G, ujawnienie −15 G i kurs; seria: rozkład ocen ESG w widełkach 0.18.9 G11 |
| **AK** | P6 | Reszta UI według makiet 37–42 i 45–46, Akademia (hasła: partie, lobbing, nepotyzm, ETS, ministerstwa, polityka krajów), zapis v27, kontrola i raport `raporty/kontrola_0.19.1a.md`, wiersz w mapie | bramki niżej |

**Kolejność:** AP (E1–E10) → A0 → A1 → A2 → A10 → A3 → A11 → A4 → A5 → A14 → A6 → A7 → A13 → A12 → A8 → A9 → AK. Partie idą pierwsze, bo ich programy czytają ministrowie, ETS, lobbing i wydarzenia. Budżety ministerstw (A10) zaraz po A2, a czarny rynek (A11) zaraz po ETS. A4 idzie po A2, A10, A3 i A11, bo karta pokazuje ETS i polityki ministerstw. Szara strefa (A12) po prezesach (A13), bo decyzje botów zależą od cech CEO. Commit po każdej części, a w A6 po każdym poziomie.

**Pliki:** `core.js` (partie, `CLASS_VOTE`, programy, ustawy `emissionTrading`, `SECTOR_POLICIES`, sponsoring, wydarzenia partii, limit maili), `ministries.js` (nowy: ministerstwa, plan, lobbing), `infrastructure.js` (poziom z ministerstwa, plan inwestycji), `security.js` (udział z MON, kraje obce od partii), `energy.js` (ETS, konwersja bloków), `countries.js` i `countries_data.js` (`pol`, `COUNTRY_POLITICS`, wydarzenia), `player.js` (nepotyzm 2–4), `ui.js`, `countries_ui.js`, `energy_ui.js`, `style.css` (karty, panel polityczny), `learning.js` (Akademia), `main.js` (zapis v27, migracje), `index.html` (skrypt `ministries.js`), `img/` (ikony), `tests/tests.js`, `tests/przebiegi.html` (sondy `politics`, `ets`, `foreign`).

**Zapis v27** (`SAVE_FORMAT_VERSION` 26 → 27): `macro.election.parties`, `dropWatch` (liczniki < 5%), `donations` według `id`, `society.ministries.{infra, defense}` (z `budget`, `program`, `lastNationalization`), `society.laws.emissionTrading`, `society.ets = { cap, cap0, price, free, fake }`, `stock.shady`, `stock.shadyActs[]`, `stock.fakePermits`, `stock.lobby`, `society.sectorPolicies`, `stock.power.conversion`, `playerProfile.lobby`, `playerProfile.nepotism = { lastSale, lastSuggest }`, `countryState[id].pol`. **Migracja:** 4 miejsca → 6, `laws.infrastructure` → ministerstwo (pole usunięte), `defenseShare` partii rządzącej → poziom MON, brak `pol` w kraju → stan z profilu przy pierwszym kwartale. Test wczytania zapisu v26 z każdą z 5 dzisiejszych partii u władzy.

**Czas kroku (szacunek):** A1 ≈ 0 (wybory co kilka lat), A2 < 1 ms, A3 1–2 ms (ta sama pętla co opłata klimatyczna), A5 < 1 ms, A7 < 1 ms, A8 + A9 1–3 ms, A10 < 1 ms, A11 i A12 1–2 ms (jedna pętla po spółkach na kwartał dla wykrycia), A13–A14 < 1 ms. Razem ≤ 12 ms/kw.

**Wielkość:** z dodatkami A10–A14 wersja 0.19.1a jest duża (L–XL). Jeśli kod po A9 przekroczy budżet czasu albo bramki, A12 (szara strefa) można wydzielić jako 0.19.1c przed 0.19.1b. To decyzja dyrygenta z użytkownikiem po kontroli częściowej.

## Bramki kontroli 0.19.1a (AK)

| Kryterium | Widełki |
|---|---|
| GIG 20 lat | 10–13% i ±0,3 pp od A0 |
| Marże (średnia odchyłek) | 0 ± 0,3 pp; sektory z polityką sektorową ±1,5 pp od A0 |
| Wybory | udział kwartałów u władzy liberałów, centrum i populistów ±8 pp od A0; reelekcja ±5 pp; partie spoza rdzenia u władzy (także w koalicji) 10–30% kwartałów; ≥ 1 zmiana składu sceny w 60–90% gier 20-letnich |
| Ministerstwa | poziom infrastruktury ±0,3 od A0; udział obronny ±0,002 od A0 |
| Zanieczyszczenie 20 lat | 55–65 w grach z ETS ≥ 1 przez ≥ 8 lat; średnia wszystkich ≤ 66 (0.18.9: ok. 66–69) |
| Komunikaty | ≤ 3 maile polityczne na kwartał w 100% kwartałów |
| Czas kroku | 6,5 roku ≤ 900 ms/kw.; wzrost względem A0 ≤ 20 ms w obu seriach (H2) |
| Zapis | v26 → v27 bez błędów; rozmiar +≤ 3% |
| Błędy | 0 w 34 grach |
| Poprawki z gry | E1–E10 z testem, 0 emoji w poczcie, wiadomościach, powiadomieniach i oknie Firma |
| Szara strefa | afery w 3–8% spółek na rok; lewe uprawnienia ≤ 10% obiegu przy UEiE ≥ 3 |
| Upaństwowienia | 0–3 na grę 20-letnią |
| ESG po A12–A14 | rozkład ocen publicznych w widełkach 0.18.9 (A 10–25%, B 30–45%, C 25–40%, D 5–15%) |

---

# 0.19.1b Społeczeństwo

Startuje po kontroli 0.19.1a i scaleniu jej do `zmiany-AI`.

## Model

- **S1 ruch klas (B0, B1):** dziś `applyClassMobility` co kwartał przyciąga udziały do `cls.start` o 3%, więc przy realnym wzroście 3% rocznie równowaga przesuwa się o ułamek punktu. Zmiana: **cel struktury** `society.classTarget` przesuwa się z realnym dochodem (indeks płac realnych × PKB na mieszkańca względem startu, wygładzony 8 kw.). Powrót 3% → 1% na kwartał idzie do celu, a nie do startu. Ruch w górę zależy też od edukacji (S2) i programu „Wsparcie rodzin”, a w dół od bezrobocia i inflacji (jak dziś, limit ±0,8% zostaje). Najpierw B0 sprawdza, czemu realna gospodarka nie rośnie (PKB, płace realne, `demandIndex` w serii 20 lat).
- **S2 zdrowie i nauka (B2):** dwa indeksy 0–100 w `society`:
  - **zdrowie:** finansowanie Ministerstwa Zdrowia, konsumpcja leków i sprzętu medycznego z łańcucha `health` (bilans z 0.18), liczba szpitali (megaprojekt i spółka SZK, w 0.19.2 szpitale miast), zanieczyszczenie. Skutki: przyrost populacji, wydajność pracy (płace −/+ 1%), popyt Medycyny, czynnik „zdrowie” poziomu życia;
  - **nauka:** finansowanie Ministerstwa Nauki, uczelnie (kampus, spółki Badania), edukacja, technologie spółek. Skutki: podaż specjalistów (`society.shortage`), tempo badań spółek (±10%), czynnik „edukacja i nauka” poziomu życia. W 0.19.2 indeks nauki staje się warunkiem produkcji zaawansowanej kat. 4.
- **Ministerstwa Zdrowia i Nauki (B3, U5):** ten sam wzór co A2. Poziomy finansowania 0–4 jako udział wpływów, ruchy z programów partii. Reguła stanu: zdrowie < 40 → +1, niedobór specjalistów > 1,1 → +1, najwyżej raz na rok. **Przejmują** udziały „Ochrona zdrowia” i „Oświata” z `SOCIAL_PROGRAMS`. „Wsparcie rodzin” zostaje programem z nadwyżki skarbu. Budżet: wydatek z wpływów (nowe linie w Budżecie państwa), więc państwo ma na co wydawać (zgłoszenie z gry 9.1 pkt 16). Lobbing i nepotyzm 3 działają jak w A2.
- **Nierówności (B1, U12):** wskaźnik Giniego 0–1 liczony z udziałów 6 klas i ich wag dochodu (`SOCIETY_CLASSES.weight`), start ok. 0,30. Wysoki (> 0,38) podnosi poparcie populistów i komunistów (+0,5 pp na każde 0,01 ponad próg), szansę strajków (`union` ×1,2) i warunek wejścia komunistów. Niski (< 0,28) daje rządowi +1 pp. Widać go w oknie Państwa słowem i liczbą.
- **Nauka zasila startupy (B2, U12):** indeks nauki ≥ 60 podnosi szansę sukcesu startupów w Inkubatorze (+0,1 pp na punkt ponad 60, najwyżej +4 pp) i liczbę ofert z sektorów Badania, Technologia i Medycyna. Uczelnie (kampus, spółki Badań) mają raz w roku szansę 10% na **spin-off**: nowy startup z ich sektora z dopiskiem „z uczelni”. Program finansowania Ministerstwa Nauki (wzór A10) to główne narzędzie gracza i lobbingu.
- **S3 poziom życia (B4):** `getLifeFactors` bierze zdrowie i edukację z indeksów S2, konsumpcję ze struktury klas S1 (udział klas średnich i wyższych), bezpieczeństwo z MON (już dziś przez `getHomeSecurityLevel`) i karę za zużycie infrastruktury (poziom 0–1 ministerstwa przez ≥ 4 kw.: −3). Skutki jak dziś (migracja, populacja, głosy). W 0.19.2 poziom życia przechodzi na miasta.

## Części 0.19.1b

| Część | Zakres | Test i bramka |
|---|---|---|
| **B0** | **Diagnoza:** seria 10 × 20 lat po 0.19.1a: udziały klas co rok, PKB, płace realne, `demandIndex`, edukacja; sprawdzenie, czemu realna gospodarka nie rośnie, i rozbicie wpływu `CLASS_REVERSION` | raport `raporty/diagnoza_spoleczenstwo_0.19.1b.md` |
| **B1** | S1: `classTarget`, powrót do celu, ruch z edukacji i programów; ponowne strojenie `CLASS_VOTE` na ruchomej strukturze; wskaźnik Giniego i jego skutki | seria 20 lat przy średnim PKB ≥ 2,5%: klasy średnia, wyższa średnia i zamożna razem +3–8 pp; przy recesji ≥ 2 lata spadek; wybory: bramki AK ±3 pp od wyniku 0.19.1a |
| **B2** | S2: indeksy zdrowia i nauki, skutki; nauka → startupy i spin-offy | testy: indeks rośnie z finansowaniem i spada z zanieczyszczeniem; nauka obniża niedobór specjalistów; nauka 80 daje +2 pp sukcesu startupu; spin-off ≤ 1 na uczelnię na rok; marże Medycyny i Badań ±1 pp |
| **B3** | Ministerstwa Zdrowia i Nauki, przejęcie programów oświaty i zdrowia, linie budżetu | testy: suma wydatków ministerstw + rodzin w serii = dzisiejsze programy ±10% na starcie; reguły stanu raz na rok; budżet bez ujemnego skarbu z powodu ministerstw |
| **B4** | S3: poziom życia z S1–S2 i infrastruktury | testy: czynniki z nowych źródeł; głosy z poziomu życia w limicie `voteMax` |
| **B5** | UI (makiety 43–44), Akademia (hasła: klasy, zdrowie, nauka, ministerstwa), zapis v28, kontrola `raporty/kontrola_0.19.1b.md`, wiersz w mapie | bramki niżej |

**Pliki:** `core.js` (klasy, `CLASS_VOTE`, programy), `ministries.js` (zdrowie, nauka), `energy.js` (poziom życia), `companies.js` (tempo badań), `chains.js` (popyt na leki i sprzęt w indeksie), `ui.js`, `style.css`, `learning.js`, `main.js` (v28), `tests/`.

**Zapis v28:** `society.classTarget`, `society.health`, `society.science`, `society.ministries.{health, science}`. Migracja: indeksy z bieżących czynników poziomu życia, poziomy ministerstw z udziału programów.

**Czas kroku:** B1 ≈ 0, B2 1–2 ms (liczniki sektorów z pamięcią na kwartał), B3 < 1 ms. Razem ≤ 4 ms/kw.

**Bramki 0.19.1b:** Gini w 20 latach 0,25–0,40 w 95% kwartałów; GIG 20 lat 10–13% i ±0,3 pp od 0.19.1a; marże 0 ± 0,3 pp; ruch klas jak B1; wybory ±3 pp od 0.19.1a; poziom życia w 20 latach rośnie w 60–85% gier; czas kroku jak H2; 0 błędów.

---

## Decyzje planowania (drobne)

| Nr | Decyzja | Uzasadnienie |
|---|---|---|
| H1 | Ministerstwo Obrony w 0.19.1a, a Zdrowia i Nauki w 0.19.1b | MON przejmuje parametr partii (`defenseShare`) i działa z przychylnością i zamówieniami (blok polityczny). Zdrowie i nauka potrzebują indeksów S2 |
| H2 | Budżet czasu: 6,5 roku ≤ 900 ms/kw. i wzrost ≤ 20 ms względem bazy wersji w seriach 6,5 i 20 lat | seria 20 lat ma już 1189 ms w bazie 0.18.9 (`kontrola_0.18.9.md:46`), więc w 0.19.1 trzymamy wzrost, a nie próg. Porządki wydajności to sprawa dla 0.19.5 albo osobnej wersji (do dyrygenta) |
| H3 | Liberalna, centrum i populistyczna nie wypadają ze sceny | bez nich wybory tracą kalibrację z 0.13–0.17.1; wymiana dotyczy 3 miejsc |
| H4 | Obecne partie stają się typami z tym samym `id` (`market`, `state`, `people`, `social`, `green`) | zapis i testy działają bez mapy nazw; nazwy partii zostają |
| H5 | Sponsoring „+5% za każdy” = +5% **względnego** poparcia za pakiet, najwyżej 3 pakiety | +5 pp za pakiet przy limicie 2% aktywów pozwalałoby kupić wybory |
| H6 | ETS: limit −2/−4/−6% rocznie, na pilotażu 30% darmowych uprawnień, cena widełki 0,2–4 × P0, konwersja po 4 kw. > 1,5% przychodu | najprostszy model, który dociera do starych bloków (przyczyna z 0.18.8) i nie dubluje opłaty klimatycznej |
| H7 | Kraje obce: wydarzenia i `pol` tylko dla krajów otwartych | czas kroku i brak skutków dla krajów, których gracz nie widzi |
| H8 | Kadencja w kraju obcym 16 kw. (JP 12), CN bez wyborów | uproszczenie profili (U2) |
| H9 | Wspólny limit 3 maili politycznych na kwartał | miara z 0.13 (`plan_0.19.md`, ryzyka) |
| H10 | Nepotyzm: koszty 3 500 / 8 000 / 15 000 pkt, afera odbiera najwyższy poziom | skala jak inne drzewka (Raj podatkowy 2 000–100 000); kara bez utraty całego drzewka |
| H11 | Polityki sektorowe: 8 pozycji, skutek ±0,3–1,5 pp marży, start wyłączone | daje lobbingowi cel (pomysł „podatek cukrowy”), a zero na starcie trzyma kalibrację |
| H12 | Program ekonomiczny partii: sektory ze średnią zero, bank ±0,25 pp, handel tylko zapisany do 0.19.4 | GIG ±0,3 pp; doktryny handlowe są w zakresie 0.19.4 |
| H13 | Makiety numerowane od 37 (33–36 zajęte przez 0.18.9) | ciągłość numeracji `plany/design/` |

## Propozycje planowania (dodatki, poza listą użytkownika)

- **Propozycja planowania PP1 (przyjęta 2026-11-24 jako A14):** duże spółki (top 10% kapitalizacji) też lobbują za swoimi polityk sektorowymi (1 kampania na sektor naraz), więc gracz widzi „kto chce zmiany” w karcie ustawy (makieta 31 ma już to pole).
- **Propozycja planowania PP2:** Gazeta przed wyborami publikuje sondaż 6 partii (z błędem ±2 pp), a po wyborach pokazuje skład koalicji. Na stronie Internetu bez nowej strony, w istniejącym OBSER.
- **Propozycja planowania PP3:** zadania w `tasks.js`: „Przeprowadź pierwszą kampanię lobbingu”, „Wesprzyj zwycięską partię” (premie w limicie E2).
- **Propozycja planowania PP4:** `stance` kraju obcego widać na mapie szlaków (makieta 16) jako słowo („przychylny”, „neutralny”, „chłodny”). Bez koloru jako jedynego nośnika.

## Do kolejnych wersji (notatki dla planowania 0.19.2 i dalej)

- **0.19.2 Mapa kraju: wybory samorządowe (U12).** Burmistrzowie i rady pochodzą z tych samych 6 partii. Wybory lokalne odbywają się w połowie kadencji Sejmu, a zwycięska partia wybiera 1–2 polityki miejskie ze swojego programu. Do tego policja MOiB dzieli budżet na miasta (bezpieczeństwo miasta), a programy sektorowe ministerstw mogą mieć miasto docelowe.
- **0.19.4 Handel światowy:** `stance` krajów i `econ.trade` partii (A1, A8) są wejściem dla doktryn, umów i sankcji; ETS dostaje handel uprawnieniami między krajami (U4).
- **Nauka 2 (U13):** szkic w `plan_nauka_2.md`; korzysta z indeksu nauki (B2), miast (0.19.2) i powtarzalnych superprojektów (0.19.3 PR6).

## Ryzyka

- **Wybory po 6 miejscach:** rozdrobnienie zmienia koalicje i czas u władzy. Dlatego bramka ±8 pp i rdzeń 3 partii (H3), a po ruchu klas (B1) drugie strojenie.
- **ETS a marże energetyki:** koszt uprawnień uderza w węgiel. Średnia odchyłek całego rynku musi zostać 0 ± 0,3 pp, a fundusz energii oddaje pieniądze OZE (dziś tak samo).
- **Ministerstwa a kalibracja z 0.17:** poziomy i budżety zostają te same, zmienia się tylko decydent. Bramka „bez zmiany partii jak dziś ±0,3”.
- **Treść:** 54 wydarzenia partii i 12 państw obcych to dużo tekstu. Teksty bez emoji, z ikoną SVG kategorii, i sprawdzenie limitu maili.
- **Szara strefa:** nowe drogi do zysku dla gracza mogą rozjechać balans (ukrywanie wydatków podbija kurs). Dlatego limit 2 decyzji na spółkę na rok, licznik ryzyka i kary większe od średniego zysku; bramka aferami 3–8%.
- **Zapis:** migracja partii i ministerstw dotyka `macro.election` i `society.laws`. Test wczytania v26 z każdą partią u władzy i z trwającą kampanią.

## Zlecenie dla designu

Ciemny motyw, ikony SVG, PLN, „udział”, kolor nigdy jedynym nośnikiem, bez nowych okien modalnych. Makiety 31 i 32 zostają bez zmian, z dwoma dopiskami: w 31 grupa „Energia i klimat” dostaje wiersz ETS, a „Polityki ministerstw” wiersz obrony; dochodzi też grupa „Polityki sektorowe”.

| Makieta | Wersja / część | Co pokazuje |
|---|---|---|
| **37 Scena polityczna** | a / A1, A7 | karta w Państwo → Kraj: 6 partii (nazwa, typ, poparcie słowem i liczbą, rząd i koalicja), program ekonomiczny partii rządzącej (sektory lubiane i nielubiane, bank, handel), pula partii poza sceną z warunkiem wejścia, partia zagrożona wyjściem (< 5%), ostatnie wydarzenie partii; stan kampanii z sondażem |
| **38 Sponsoring i lobbing** | a / A5 | panel z przycisku „Lobbing” (makieta 32) i karty kampanii: pakiety sponsoringu (koszt, +5%, limit 3 i 2% aktywów z paskiem), lobbing: wybór celu (ustawa, ministerstwo i pozycja planu, polityka sektorowa), szansa słowem i liczbą z rozbiciem (program, przychylność), koszt na kwartał, trwające kampanie, podejrzliwość |
| **39 Nepotyzm 2–4** | a / A6 | poziomy w drzewku umiejętności (koszt, działanie, ryzyko afery); akcja „Sugestia sprzedaży” w karcie spółki państwowej (do 3%, kurs −2%, szansa zgody); poufna informacja w poczcie (mail „Szwagier w ministerstwie”); stan po aferze |
| **40 Polityka kraju obcego** | a / A8, A9 | karta kraju (`countries_ui.js`): rząd i 3 partie, kadencja, koniunktura i saldo budżetu słowem i liczbą, nastawienie do Polski, wpływ programu na rynek i stopę, ostatnie wydarzenia; CN jako „bez wyborów” |
| **41 Handel emisjami** | a / A3 | rozwinięcie karty ustawy ETS: limit i emisje (pasek z kreską limitu), cena uprawnienia i trend, część darmowa, wpływy do funduszu; w zakładce Energia lista konwersji bloków (spółka, z → na, termin) |
| **42 Ministerstwo Obrony i Bezpieczeństwa** | a / A2 | karta w Gospodarka → Przegląd według wzoru 32: minister i partia, dwie polityki (obrona: udział ze skalą; policja: poziom finansowania), budżet kwartału, reguły (szok geopolityczny, korupcja), plan zamówień (3 największe), bezpieczeństwo słowem i liczbą z rozbiciem obrona/policja, przycisk Lobbing |
| **43 Klasy, zdrowie i nauka** | b / B1, B2, B4 | w oknie Państwa: struktura 6 klas z trendem (start, dziś, cel), wskaźnik Giniego słowem i liczbą, spin-offy uczelni, indeksy zdrowia i nauki z rozbiciem źródeł, poziom życia z 5 czynnikami i źródłami |
| **45 Szara strefa na walnym** | a / A12, A11 | grupa uchwał „Szara strefa” w walnym (każda decyzja: skutek, wzrost ryzyka, kto może wykryć, kara), licznik ryzyka spółki słowem i paskiem, ostrzeżenie o podejrzliwości gracza; wpis „afera: …” w karcie spółki po ujawnieniu; lewe uprawnienia w karcie ETS (obieg prawdziwy i lewy, tylko po audycie UEiE) |
| **46 Budżet ministerstwa, upaństwowienie, program sektora** | a / A10, A13 | dopisek do kart 32 i 42: saldo budżetu ministerstwa z przeniesieniem; propozycja upaństwowienia (spółka, powód strategiczny, premia, termin wezwania, przycisk „Odpowiedz na wezwanie”); aktywny program finansowania sektora (sektor, budżet, czas, skutek dla startupów); zmiana prezesa spółki państwowej z cechą |
| **44 Ministerstwa Zdrowia i Nauki** | b / B3 | dwie karty według wzoru 32: poziom finansowania, budżet, reguła stanu, skutki dla indeksów, odbiorcy (szpitale, uczelnie), przycisk Lobbing; linie w Budżecie państwa |

Kolejność dla designu: 37, 38, 41, 42, 46 przed A4–A5 (kod potrzebuje ich do UI w A4–AK), 39–40 i 45 przed A6–A12, a 43–44 równolegle z kodem 0.19.1a.

## Polecenie dla chatu kodu

> Jesteś czatem KODU wersji **0.19.1a „Polityka”** gry Capital Quest (JS bez bundlera). Odpowiadaj po polsku. Pracujesz w osobnym worktree na gałęzi `claude/impl-0191a-polityka` od `zmiany-AI`. Nie scalaj do `zmiany-AI` (robi to dyrygent po kontroli i zgodzie użytkownika). Pliki w `plany/` czytasz, a zmieniasz tylko raport kontroli i wiersz w mapie.
>
> **Warunki wstępne:** przeczytaj `plany/plan_0.19.1_specyfikacja.md` (część 0.19.1a, decyzje U1–U13 i H1–H13), `plany/plan_0.19.md` (P5a, P5b), makiety `plany/design/31_ustawy.md` i `32_ministerstwo_infrastruktury.md` z HTML w `plany/design/makiety/`, a do UI w A4–AK makiety 37–42 i 45–46, gdy będą zaakceptowane. Jeśli którejś brak, rób logikę bez DOM i zostaw UI na koniec.
>
> **Kolejność:** AP (błędy E1–E10, osobny commit na błąd) → A0 → A1 → A2 → A10 → A3 → A11 → A4 → A5 → A14 → A6 (poziomy 2, 3, 4 osobno) → A7 → A13 → A12 → A8 → A9 → AK. Po A9 krótka kontrola częściowa (seria 24 × 6,5 roku): jeśli czas albo bramki się sypią, zgłoś dyrygentowi możliwość wydzielenia A12 do 0.19.1c. **Commit po każdej części** (opis z numerem części i wynikiem bramki).
>
> **Zasady:** logika bez DOM w nowym `ministries.js` i w istniejących plikach według listy plików; ikony SVG zamiast emoji w nowych tekstach i kartach; PLN, „udział”, „konto prywatne”; bez nowych okien modalnych; kolor nie jest jedynym nośnikiem; nowe pola zapisu z migracją w `main.js` i `SAVE_FORMAT_VERSION` 26 → 27 (raz, w A1, z dopiskiem w komentarzu, co dochodzi w kolejnych częściach); zasada średniej zero dla programów ekonomicznych partii i krajów; liczby ze specyfikacji są startowe, a każdą zmianę wpisujesz do raportu. Drobne decyzje podejmujesz sam i zapisujesz w raporcie. Duże (zmiana zakresu, nowa mechanika, odrzucenie części) zgłaszasz dyrygentowi jednym pytaniem.
>
> **Weryfikacja:** po każdej części `tests/tests.html` (0 błędów, nowe testy z kolumny „Test i bramka”). Po A1, A2, A3, A5, A7 i A9 seria w `tests/przebiegi.html` (24 × 6,5 roku; po A3 także 10 × 20 lat dla zanieczyszczenia). Bazę A0 i nową wersję mierzysz po kolei, w tych samych warunkach. Czas kroku: 6,5 roku ≤ 900 ms/kw., wzrost ≤ 20 ms w obu seriach. Mało zrzutów: jeden zrzut na nową kartę UI. Na końcu (AK) seria 24 × 6,5 roku i 10 × 20 lat, raport `plany/raporty/kontrola_0.19.1a.md` z tabelą bramek ze specyfikacji i wiersz w `plany/plan_0.13-0.16_mapa.md`.
>
> **Gotowe:** wszystkie bramki 0.19.1a spełnione albo opisane w raporcie z powodem, testy zielone, commity na gałęzi. W raporcie końcowym podaj gałąź, hash ostatniego commitu i listę odchyleń.

Dla 0.19.1b polecenie jest takie samo, ale z gałęzią `claude/impl-0191b-spoleczenstwo` od `zmiany-AI` po scaleniu 0.19.1a, z kolejnością B0 → B1 → B2 → B3 → B4 → B5, zapisem v27 → v28, makietami 43–44 i bramkami 0.19.1b.
