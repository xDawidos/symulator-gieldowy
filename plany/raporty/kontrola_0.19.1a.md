# Kontrola 0.19.1a — Polityka (AK)

Gałąź `claude/impl-0191a-polityka-f40d7d` (nie scalona). Specyfikacja: `plany/plan_0.19.1_specyfikacja.md`. Makiety 31, 32, 37–42, 45, 46. Diagnoza A0: `raporty/diagnoza_polityka_0.19.1a.md` (baza po AP, 084fe52).

Testy: **1226/1226** po rundzie etapu 2 (1221/1221 przy serii końcowej) (baza przed wersją 1140). Zapis v26 → v27.

**Serie:**
- baza (A0): 48 gier × 6,5 roku, 20 × 20 lat;
- **k1, seria końcowa** (kod 7cb3e37): 48 × 6,5 roku, 24 × 20 lat. Zaplanowano 30 gier 20-letnich; po 6 grach na proces zabrakło miejsca w localStorage strony serii (5 MB) i 6 gier przepadło bez wpływu na pozostałe;
- g1 (pierwsza próba po poprawkach, reguła 0,85 na 2 kw., wezwanie bez drugiej rundy): 24 × 6,5 roku, 10 × 20 lat. „razem” niżej = g1 + k1;
- off (5ff24aa z wyłączoną modernizacją emitentów): 20 × 20 lat;
- n1 (5ff24aa, sprawdzenie maili): 16 × 6,5 roku.

Po k1 zmienił się tylko limit maili (5ff24aa: wszystkie wiadomości OBSER w limicie), bez wpływu na gospodarkę.

## Bramki

| Kryterium | Widełki | Wynik | Ocena |
|---|---|---|---|
| GIG 20 lat | 10–13% i ±0,3 pp | k1 10,66% (+0,13 pp, SE 0,54); razem 10,38% (−0,15) | OK |
| GIG 6,5 roku | ±0,3 pp | k1 9,49% (−0,13 pp, SE 0,82) | OK |
| Marże, średnia odchyłek sektorów | 0 ± 0,3 pp | k1: 6,5 roku −0,38 (SE 0,18), 20 lat +0,51 (SE 0,40); razem −0,20 (SE 0,16) i +0,41 (SE 0,36) | **poza o 0,1–0,2 pp, znaki przeciwne; 6,5 roku 2,1 SE, 20 lat 1,3 SE; 6,5 roku łącznie w widełkach**. Marża końcowa ważona −0,56 (SE 0,38) / −1,02 (SE 1,02) |
| Marże sektorów z polityką sektorową | ±1,5 pp | 6,5 roku wszystkie w widełkach poza Gamingiem na granicy (razem −1,54, SE 0,65); 20 lat poza: Badania +3,8 (SE 1,8), Nieruchomości +3,9 (1,9), Technologia −3,8 (1,5), Finanse −2,9 (1,6) | **20 lat poza, 4 sektory ok. 2 SE** (więcej, niż zwykle daje szum: obserwować w następnej serii) |
| Rządzi: Koalicja Rynkowa / Blok / Ludowcy | ±8 pp | 6,5 roku 54,8 / 38,8 / 6,4 → 60,4 / 34,8 / 4,2; 20 lat 52,2 / 38,5 / 8,4 → 54,7 / 34,7 / 7,8 | OK |
| Reelekcja | ±5 pp | 20 lat 28,0 → 27,3%; 6,5 roku 19,3 → 28,6% (SE ok. 6); łącznie 23,9 → 27,9% | 20 lat i łącznie OK, **6,5 roku poza w szumie** (88–91 wyborów) |
| Partie spoza rdzenia u władzy | 10–30% kwartałów | 24,8% / 42,3% (baza 33,2% / 46,0%) | 6,5 roku OK; **20 lat poza: widełki do zmiany, nie kod** (baza też poza, diagnoza, wniosek 1) |
| Zmiana składu sceny w 20 lat | 60–90% gier | k1 75%; razem 67,6% | OK |
| Poziom infrastruktury | ±0,3 od A0 | 6,5 roku 2,153 → 1,905 (−0,25); 20 lat 2,413 → 2,410 | OK |
| Udział obronny | ±0,002 | 2,657 → 2,546% (−0,0011); 2,641 → 2,461% (−0,0018) | OK |
| Zanieczyszczenie, ETS ≥ 1 przez ≥ 8 lat | 55–65 | k1 58,0 (6 gier); razem 50,7 (9 gier) | **nierozstrzygnięte, mała próba** |
| Zanieczyszczenie, średnia 20 lat | ≤ 66 | k1 52,4 (SE 5,1; baza 69,1) | OK |
| Maile polityczne (rzeczywista skrzynka) | ≤ 3 na kw. w 100% kwartałów | k1: 5 z 3312 kwartałów miało 4 (wiadomości OBSER spoza kategorii „state”); po poprawce 5ff24aa: n1 i off **0 z 2088**, najwięcej 3 | OK |
| Czas kroku (szeregowo) | ≤ 900 ms/kw. (6,5 roku), wzrost ≤ 20 ms | 6,5 roku 693 → 693 ms (10 i 10 gier); 20 lat 1029 → 1116 ms (6 i 6 gier, rozrzut 975–1199). Profil 30 s końcówki gry 20-letniej: cały nowy kod polityki ok. 0,4% czasu (ok. 4 ms/kw.) | 6,5 roku OK; **20 lat nierozstrzygnięte, pomiar parami w B0 0.19.1b** |
| Zapis | +≤ 3% | +2,6% (6,5 roku), −1,3% (20 lat); v26 → v27 test, 0 błędów po wczytaniu | OK |
| Błędy | 0 | 0 błędów JS, 0 kroków z błędem, 0 naruszeń niezmienników w 142 grach (g1, k1, off, n1) | OK |
| E1–E10 | z testem, 0 emoji | testy E1–E10 i test na DOM poczty, historii wiadomości, TeamedUP, Tied i okna Firma | OK |
| Afery szarej strefy | 3–8% spółek na rok | 4,2% / 4,1% | OK |
| Lewe uprawnienia przy UEiE ≥ 3 | ≤ 10% obiegu | 0,2–0,4% całego obiegu | OK |
| Upaństwowienia na 20 lat | 0–3 | śr. 1,17, najwięcej 3 (0: 7, 1: 8, 2: 7, 3: 2 gier) | OK |
| ESG publiczne 20 lat A / B / C / D | 10–25 / 30–45 / 25–40 / 5–15% | k1 22,9 / 36,3 / 25,3 / 15,5; razem 22,7 / 37,8 / 24,6 / 14,9 | **na granicy**: D (k1 +0,5 pp) albo C (razem −0,4 pp) |
| Udział cech prezesów (A13) | ±3 pp | etyk 6,9 / ignorant 7,2 / ekolog 6,6 / konserwatysta 8,3% (baza 7,7 / 6,6 / 6,4 / 7,4) | OK |

Seria `kraje-gig` (6 gier, 0 błędów) wykonana na kodzie d1, po poprawkach kontroli nie powtórzona (nie zmieniały krajów poza nazwą jednej spółki).

## Kontrola niezależna: punkt po punkcie

Wszystkie znaleziska potwierdziły się przy czytaniu kodu; nieprawdziwych nie było.

### Blokujące (osobne commity)

| Punkt | Commit | Co zrobione, test |
|---|---|---|
| B1 | 55218d8 | Uchwała gracza trwa o kwartał dłużej w liczniku (`until = q + 1 + n`), bo walne jest przed `macro.quarter++`; dotyczy wszystkich decyzji, także lewych uprawnień. Test: `submitShadyProposal` → `holdAgm` → `macro.quarter++` → `getShadyEarnings`, koniec po jednym raporcie; bot bez zmian |
| B2 | 79014e5 | `lobbyUntil` osobno dla poziomu i policji: program rządu nie obniża przez 8 kw. (`LOBBY_RULES.holdQ`); podniesienia i reguła stanu działają. Test: 8 × `processMinistriesQuarterly` |
| B3 | f02e912 | `processEts` obsługuje konwersje także przy poziomie 0, nowych nie zaczyna; `payConversion` w terminie dopłaca resztę. Test: ustawa 1 → konwersja → 0 → termin |
| B4 | 4372322 | Nadawca bez emoji, zajawka i treść przez `stripEmoji`/`iconText`, historia wiadomości z odstępem tysięcy. Test na DOM poczty (wszystkie foldery i nadawcy), `#news-history`, TeamedUP, Tied, Firma |

### Ważne

| Punkt | Commit | Co zrobione |
|---|---|---|
| W1 | 4e5cc71 | `detectFakePermits` i `revealBribedRating` ujawniają aktywną decyzję przez `revealShadyAct` (kara, afera, zaufanie raz); decyzja bez skutku (wygasłe lewe uprawnienia, unieważniona ocena, nieużyte ukrycie raportu) nie daje afery. Licznik afer już nie miesza przypadków |
| W2 | 4e5cc71 | Ujawnienie przez Inspekcję Pracy nie woła jej drugi raz |
| W3 | e0e41e2, 3334e13, d91be5f | Flaga państwowa od 50% udziału. **Pomiar:** przed poprawką wezwania kończyły się na 0–30% (9 wezwań w próbie f1), bo sprzedawali tylko duzi posiadacze. Teraz sprzedają też drobni akcjonariusze (40–80% wolnego obrotu), a na końcu wezwania jest druga runda. k1: **35 z 40 wezwań do 51%** (6,5 roku 11 z 14, 20 lat 24 z 26), pozostałe 13–50,5%, śr. 49% |
| W4 | e0e41e2 | Część proporcjonalna gracza zarezerwowana do końca wezwania; po wyczerpaniu bez przycisku w karcie i mailu, bez „0 PLN” |
| W5 | 6f4ef91 | Esc przez `closeVisibleModals` zamyka ofertę IPO i zdejmuje pauzę; test ze zdarzeniem klawisza |
| W6 | 6f4ef91 | Zakaz sprawdzany przy składaniu oferty i w wyborze zwycięzcy; jedyny oferent z zakazem nie wygrywa |
| W7 | 7c7d3fa, 3334e13, 5ff24aa | Testy B1, B2, B3, W1, W2 idą przez kwartał. Maile: sonda liczy rzeczywistą skrzynkę po kwartale gry. Pierwszy pomiar dał do 5–7 maili w kwartale, więc afery, lewe uprawnienia, lobbing botów, afera nepotyzmu oraz **wszystkie wiadomości OBSER** (państwo, wybory, prywatyzacje) idą przez wspólny limit. Nadmiar zwykłych trafia do wydania gazety, priorytetowych (wezwania, oferty, afery) do następnego kwartału. Skutek uboczny: wiadomość gospodarcza OBSER może przejść do wydania zamiast osobnego maila. Nazwa testu konwersji poprawiona na 0,8% |
| W8 | 55218d8 | `.claude/launch.json` jak w 2bbc258 |

### Drobne

| Punkt | Stan |
|---|---|
| 1 | Do funduszu energii idzie tylko część prawdziwa (`getEtsFundRate`) |
| 2 | Niewydana pula programu wraca do salda ministerstwa |
| 3 | Dotacja tylko dla startupów z Inkubatora (`maintainStartupCount`) |
| 4 | Bez zmiany: `fx.money` dwóch wydarzeń partii (+5% i +8% bazy podatkowej) nie ma drugiej strony. Poprawka wymaga pobrania gotówki ze spółek, do decyzji |
| 5 | Licznik i kolejka maili w `society.politicalMail` (zapis), priorytetowe czekają na następny kwartał zamiast przepadać |
| 6 | Sugerowany jest tylko przetarg ogłoszony przez tę inwestycję |
| 7 | `noteNepotismTrade` i `noteShadySale` po zrealizowanym zleceniu (także z konta prywatnego) |
| 8 | Przy poziomie 4 wpis mówi „są już na najwyższym poziomie”, bez znacznika „tymczasowo” |
| 9 | Bez zmiany: sprzedaż z pakietu 51% może zdjąć status spółki państwowej; informacja w karcie „Wpływy” to nowy element makiety 39 |
| 10 | `canSuggestStateSale` sprawdza bezpiecznik, zawieszenie handlu, blokadę organów i dostęp do giełdy |
| 11 | Bez zmiany w regule (insider trading tylko, gdy decyzję podjął gracz); po B1 kara jest osiągalna |
| 12 | `stock.affairLog` (5 wpisów) i lista „Afery” w karcie spółki (Walne): decyzja, wykrywający, kwartał, kara, spadek kursu, zaufanie, podejrzenia; zostaje po zniknięciu znacznika |
| 13 | Karta MI: „Mapa szlaków”, „Przetargi: Budownictwo”, uwaga „zagrożony cięciem przy deficycie” przy ostatniej pozycji planu; w Budżecie państwa odnośnik do kart ministerstw. Uwaga „przetarg ogłoszony” nie ma zastosowania (pozycja w dniu ogłoszenia wypada z planu do projektów w toku), zdań objaśniających z makiety 32 nie ma (zasada „bez objaśnień w UI”) |
| 14 | Identyfikatory przycisków wezwania z nazwą ministerstwa |
| 15 | Powód policji: „korupcja N” albo „mafia” |
| 16 | Ukryty wynik jest ogłaszany w następnym raporcie (korekta o ukrytą różnicę, wpis w dzienniku); wykryte „Ukrywanie wydatków” koryguje wynik o sumę zawyżeń. Suma raportów zgadza się z prawdziwym wynikiem |
| 17 | `dropWatch` aktualizowany także przy wejściu Zielonych |
| 18 | Bez zmiany: lista pokazuje pierwszą decyzję po zniknięciu celu, przycisk jest wyłączony z powodem |
| 19 | Bez zmiany: teksty „do Polski”; inne kraje startowe są dziś wyłączone |
| 20 | „Albatros Aerospace” (zapisy zamieniane przez `LEGACY_COMPANY_NAMES`), komentarze w `core.js` bez marek |

### Decyzje dyrygenta

1. **Limit 3 upaństwowień na 20 lat** zostaje.
2. **Reguła 0,85 „najwyżej raz na rok” przywrócona.** Podniesienie trwa 3 kw. (`stateQuarters: 3`, `stateEvery: 4`). Przy 2 kw. 20 lat dawało 2,315, przy 3 kw. 2,410 wobec 2,413 w bazie. Test reguły wrócił do „raz na rok”.
3. **Modernizacja emitentów** (`processEtsAbatement`, spoza specyfikacji) włączona, jeden przełącznik `ETS_RULES.abate.on`. Emitent z kosztem uprawnień > 0,4% przychodu z szansą od 3% na kwartał obniża emisje o 6 pp za 2% przychodu kwartału.

| Zanieczyszczenie po 20 latach | z modernizacją (k1, 24 gry) | bez (off, 20 gier) | baza |
|---|---|---|---|
| gry z ETS ≥ 1 przez ≥ 8 lat | 58,0 (6 gier) | 71,2 (9 gier) | – |
| średnia wszystkich | 52,4 (SE 5,1) | 65,7 (SE 5,2) | 69,1 (SE 4,9) |
| konwersje / modernizacje na grę | 1,9 / 10,9 | 3,5 / 0 | 0 |

Bez niej bramka 55–65 jest przekroczona o ok. 6 pkt, średnia mieści się w ≤ 66 na granicy. **Decyzja użytkownika (2026-11-25): modernizacja zostaje włączona.**

## Odchylenia od specyfikacji

- **Kolejność:** A5 przed A4, sonda A0 w jednym commicie z A1; polityki sektorowe w `society.laws` (wspólny tor ustaw).
- **Wybory:** szum sondażu mały partii skalowany, „zaufanie do państwa” = poziom życia, waga Ligi 4,4%.
- **ETS:** P0 0,5%, próg konwersji 0,8% przychodu (spec 1,5%: konwersje nie ruszały), presja → ustawa od „Średniej” opłaty, modernizacja emitentów.
- **Szara strefa:** dzielnik wykrycia 250 (spec 400: afery 1,9% spółek na rok), `botChance` 0,045; transfer zysków i zmowa w uproszczonej postaci.
- **Ministerstwa:** rezerwa 15% przydziału, limit 3 upaństwowień, drobni akcjonariusze i druga runda w wezwaniu.
- **Lobbing:** minimum 5 000 PLN za kwartał (0,1% aktywów małego funduszu to 10 PLN).
- **Umiejętności:** rozwijany układ wszystkich umiejętności (makieta 39) w osobnym commicie; Nepotyzm 1 200 / 3 500 / 8 000 / 15 000 PLN.
- **Nazwy E5:** PolKolej Cargo, Energix Pomorze, Taurus Energia, Uniwersytet Nadmorski, Gama Med Research, Albatros Aerospace. Pozostałe nazwy-parodie zostają.
- **Pliki:** nowe `ministries.js` i `politics_ui.js`; zakładka Prawo → Ustawy.
- **Testy zmienione przy poprawkach kontroli** (bo zmieniło się zachowanie, nie bramka): reguła 0,85 (z „raz na 6 lat” na „raz na rok”), drugie wywołanie `getShadyEarnings` po ukryciu raportu (0 → zaległa strata), dwa testy wezwań (drobni akcjonariusze kupowani pierwsi), testy licznika maili (`politicalMailLog` → `society.politicalMail`).

## Niespełnione albo na granicy

1. Marże: średnia odchyłek −0,38 / +0,51 pp (SE 0,18 / 0,40; 6,5 roku 2,1 SE), sektory z polityką w 20 latach ok. 2 SE od bazy.
2. Reelekcja w serii 6,5 roku (+9 pp, SE 6); w 20 latach i łącznie w widełkach.
3. Partie spoza rdzenia u władzy w 20 latach 42% (baza 46%): widełki do zmiany, nie kod.
4. ESG: D 15,5% (k1) przy widełkach do 15%.
5. Czas kroku w 20 latach: +87 ms w pomiarze 6 wobec 6 gier przy ok. 4 ms z nowego kodu według profilu; reszta to skład gry (spółki, pakiety zagraniczne) i rozrzut. W serii k1 (4 procesy) czas był niższy niż w bazie (1404 wobec 1688 ms), więc sprawa jest nierozstrzygnięta: pomiar parami w B0 0.19.1b.
6. Zanieczyszczenie przy ETS ≥ 8 lat: nierozstrzygnięte, mała próba (6 gier k1, 9 gier razem).

Niepoprawione punkty kontroli: drobne 4, 9, 11, 18, 19 (opisane wyżej, zgodnie z decyzją dyrygenta).

## Etap 2 kontroli (runda po przeglądzie 485701a)

Bez nowej serii; liczby w tabeli bramek są z kodu sprzed tej rundy.

| Punkt | Commit | Co zrobione, test |
|---|---|---|
| B5 | fd81798 | Wiadomości OBSER nie biorą trzeciego, priorytetowego miejsca (nadmiar, także ważności 3, do wydania gazety). `triggerStatePrivatizationEvent` przy liczniku na limicie wraca przed zmianą stanu i wpisem. Test: pełny limit → brak oferty, maila, kolejki i wpisu; wolny → oferta z mailem od razu |
| W9 | 9836851 | Kategoria `city` poza limitem, osobny mail jak dawniej. Kampania i wynik wyborów prezydenta miasta mają kategorię `city` (`state.js:232`, `291`). Test. Sonda serii nie liczy wyborów miejskich jako politycznych |
| drobne 1 | 5cc14b6 | „Wydane” nie schodzi poniżej zera, zwrot puli w osobnym wierszu „Zwrot z programu”; saldo bez zmian |
| drobne 2 | 5cc14b6 | Mail wezwania podaje kwartał końca; mail z terminem staje pierwszy w kolejce i nie wychodzi po terminie (`untilQ`). Przy okazji: wezwanie państwa trwało o kwartał dłużej, niż mówiła karta i mail, bo krok jest przed `macro.quarter++`. Kończy się teraz z końcem kwartału z treści. Wezwania spółek (0.14) bez zmian |
| drobne 3 | 5cc14b6 | „Szwagier w ministerstwie” korzysta z miejsca priorytetowego, a informacje bieżącego kwartału są też w karcie umiejętności Nepotyzm (poziom 3+) |
| drobne 4, 5 | – | Bez zmian, zgodnie z decyzją dyrygenta |

**Przejrzane maile przez `politicalMail`** (wszystkie wywołania i akcje w mailach):

| Mail | Termin i akcja | Wniosek |
|---|---|---|
| Oferta prywatyzacyjna (`state.js`) | tydzień, zapis tylko w mailu | jedyny z terminem krótszym niż kwartał; poprawione (B5) |
| Wezwanie Skarbu Państwa (`ministries.js`) | koniec następnego kwartału, sprzedaż także w karcie ministerstwa | poprawione (drobne 2) |
| „Szwagier w ministerstwie” | informacja na kwartał, bez decyzji | poprawione (drobne 3) |
| Wynik wspartej partii (`core.js`) | bez decyzji | kolejka bezpieczna |
| Wydarzenia partii i wpisy polityczne przez `logPolitics` (`core.js`, `countries.js`) | bez decyzji, bez kolejki | bez zmian; żadne wywołanie nie ustawia `action` z terminem |
| Afera spółki, lewe uprawnienia (`ma.js`, `energy.js`), afera nepotyzmu | bez decyzji | kolejka bezpieczna |

Oferty PPP i projekty czasowe miasta idą poza limitem (W9); pozostałe maile z akcją (`vip`, `agm`, `rescue`, `buyoutOffer`, `takeover`, `unionDemand`, `bankBlock` i inne) wysyła bezpośrednio `addMail`, więc limit ich nie dotyczy.

**Próba:** 1 gra bez presetu ×50, 28 kwartałów, rzeczywista skrzynka: najwyżej 3 maile polityczne w kwartale, 0 błędów, 0 naruszeń niezmienników.
