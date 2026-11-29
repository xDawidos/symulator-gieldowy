# 0.19.3 „Usługi i projekty” — specyfikacja (2026-11-29, do zatwierdzenia)

Źródła: szkic w `plan_0.19.md` (sekcja 0.19.3: PR0–PR4, PR7 spółek, PR8, Turystyka, usługi cyfrowe) i dopiski użytkownika z 2026-11-29 (1f14cfe). PR5, PR6 i karta projektu miejskiego są w 0.19.2c. Stan wyjściowy: `zmiany-AI` po scaleniu 0.19.2d (zapis v33). Liczby są startowe; chat kodu stroi je w kalibracji i wpisuje zmiany do raportu.

**Zasady serii:** 900 ms/kw., GIG 20 lat 10–13%, marże 0 ± 0,3 pp, commit po części; **nowa wersja = nowy zapis** (bez migracji i bez testów starych zapisów, numer wersji rośnie); **kontrola prosta** (sprawdza tylko nowe rzeczy); ikony SVG, PLN, ciemny motyw, bez nowych okien modalnych, bez objaśnień mechaniki w interfejsie, kolor nigdy jedynym nośnikiem.

**Propozycja podziału (do decyzji dyrygenta, pytanie P1):**

| Wersja | Zakres | Zapis |
|---|---|---|
| **0.19.3a Projekty spółek** | PR0–PR4, PR7 spółek, granty ESG (E1), strojenia (T1–T2), kontrola | v34 |
| **0.19.3b Ścieżki branżowe** | górnictwo (ryzyko złoża, koncesje), transport, fabryki i koncerny paliwowe, recykling z ziemiami rzadkimi, ceny spot w Łańcuchach | v35 |
| **0.19.3c Usługi i ludzie** | Turystyka, usługi cyfrowe, wybór pracodawcy przez obywateli | v36 |

Kolejność a → b → c: ścieżki z b korzystają z wyboru według zwrotu, skali i wsadu z grafu (PR2–PR4), a wybór pracodawcy z komfortu pracy z 0.19.2d BD1.

## Stan w kodzie (`zmiany-AI` 38d2795, 2026-11-29)

| Mechanika | Stan | Wniosek |
|---|---|---|
| Katalog projektów | `INVESTMENT_CATALOG` (`companies.js:2394`): **71 pozycji w 17 grupach** (`general` + 16 sektorów). Brak grup: Alkohole, Motoryzacja, Rybołówstwo, Nieruchomości, Obronność; podsektory z 0.18 tylko z katalogu sektora | PR1 |
| Koszt | `getInvestmentCostForCompany` (`companies.js:8003`): koszt absolutny, jedyna zniżka −10% od poziomu rozwoju 3 | PR3 |
| Wybór botów | `startRandomInvestment` (`companies.js:8170`): `getRandomElement` z pozycji spełniających poziom, bez oceny zwrotu i gotówki; `general` zawsze dostępny | PR2 |
| Realizacja | `startCompanyInvestment` (8103), wyposażenie po budowie (`onConstructionCompleted`, 8180+), wynik `processOperatingInvestments` (9322) | bez zmian w mechanice, nowe dane |
| Emoji | 136 pól `icon: '…'` w `companies.js`, 31 w `state.js` | PR1: ikony SVG |
| Graf | brak popytu inwestycyjnego na stal, tarcicę i maszyny; zapas `z` z celem 0,5 kw. i mnożnikiem magazynów 0,6–1,6 (`chains.js:17, 36`) | PR4, ścieżka transportu |
| Geolog | zlecenia `deposit` i `site` (`energy.js:37–38`), `stock.energyOrder` (310–361) | wchłania je ścieżka górnicza |
| ESG | projekty `ESG_PROJECTS` (`esg.js:237`); bot wybiera już według „zysk oceny / koszt” (`pickEsgProject`, 265), szansa roczna z presją i progiem giełdy (`processEsgProjects`, 302); brak grantów | E1 |
| Bezpieczniki | progi −10 / −13 / −20% od **początku tygodnia** (`checkCircuitBreakers`, `core.js:3279`), raz na tydzień każdy | T1 |
| Rozwodnienie | emisja nowych akcji tylko w kilku ścieżkach (np. `ma.js:826` −3% przy wymianie akcji, decyzje emisji w `ma.js:1769`) | T1: pomiar, potem korekta |
| Dominacja | Orzeł Telekom (`ORT`, `companies.js:1841`) startuje na Szmaragdowej z 3,6 mld; jedyna spółka podsektora Telekomunikacja (`listedOnly`); podwykonawcy: kary obciążenia i drift reputacji (`subcontractors.js:21`) | T2 |
| Koncerny | status `concern` (`companies.js:12347–12420`): górne 15% kapitalizacji z segmentami albo ≥ 2 córkami | koncern paliwowy jako odmiana (P4) |
| Turystyka | sektor z profilem (`core.js:1869`) i elastycznością 1,5 (5543), bez dobra w grafie; REIT `hospitality` (`reits.js:30`) | S1 |
| Usługi cyfrowe | Media, Gaming i Technologia tylko kupują (papier, chipy) | S2 |
| Rynek pracy | koszt pracy `getLaborCostIndex` (`companies.js:10628`), rotacja, płace grup, podkupowanie prezesów (10862) i specjalistów, niedobór specjalistów (`core.js:6066`) | S3 |
| Ceny w Łańcuchach | indeks ceny wewnętrznej dobra „cena ±x%” (`chains_ui.js:30, 88`), bez ceny w PLN | B5 |
| Kawa | 9. kontrakt (`commodities.js:18`) bez odbiorcy w grafie | 0.19.5b (bez zmian tutaj) |

---

# 0.19.3a Projekty spółek

## Model

- **PR1 Katalog:** po 2–4 pozycje dla Alkoholi, Motoryzacji, Rybołówstwa, Nieruchomości, Obronności i podsektorów z grafu 0.18 (Hutnictwo, Maszyny, Stocznie, Chemia polimerowa, Papiernie, Baterie, Lotnictwo). Przegląd nonsensów: pozycja bez związku z sektorem, dublująca się albo z premią bez utrzymania jest usuwana (lista w raporcie). Ikony SVG (`uiIcon`) zamiast emoji w katalogach i `state.js`.
- **PR2 Wybór według zwrotu:** ocena pozycji = (premia przychodu × przychód spółki − utrzymanie) / koszt × potrzeba (niska kondycja → szkolenia i restrukturyzacja; pełna zdolność ogniwa w grafie, b > 1,1 → fabryka nie; niedobór, b < 0,9 → fabryka tak) × cechy prezesa (`wizjoner` ×1,3, `ksiegowy` ×0,8). Warunek gotówki: koszt ≤ gotówka + wolny kredyt. Losowanie ważone oceną; `general` bez przewagi (waga jak sektorowe).
- **PR3 Skala:** koszt, wartość aktywa, utrzymanie i premie jako udział rocznego przychodu spółki (widełki: koszt 1–25% przychodu, utrzymanie 0,2–2% na kw.) i z inflacją (`society.priceLevel`). Zniżka od poziomu rozwoju 3 zostaje.
- **PR4 Graf:** projekty z budową mają wsad: stal, tarcica, cement (przez Budowlany), maszyny dla fabryk; to **popyt inwestycyjny** w bilansie dobra. Niedobór stali (b < 0,9) wydłuża budowę o (1 − b) × 100% i podnosi koszt wyposażenia o połowę tego. Obiekty z 0.19.2c i 0.19.2d mają ten sam wsad.
- **PR7 Karta projektu spółki:** koszt, czas, wsad z grafu, premia słowem i liczbą, utrzymanie, zwrot (lata), stan; wpis w Gazecie przy starcie i odbiorze dużych projektów (≥ 10% przychodu).
- **E1 Granty ESG (decyzja użytkownika 2026-11-29):** UEiE z poziomu ≥ 3 płaci **grant 25% kosztu** projektu ESG, który podniósł ocenę o ≥ 1 stopień, z puli 10% budżetu UEiE na kwartał (kolejka według wzrostu oceny). Spółka poniżej progu ESG giełdy, na którą by awansowała, ma szansę projektu ×2 (dziś `gateChance`). Grant zmniejsza koszt w ocenie `pickEsgProject`, więc boty wybierają projekty częściej bez nowej reguły. Progi giełd bez zmian.
- **T1 Bezpieczniki i rozwodnienie (decyzja użytkownika):** najpierw pomiar przyczyny w PR0. Propozycja: próg 1. stopnia od **wartości z poprzedniego tygodnia z wygładzeniem** (średnia 2 tygodni) zamiast od początku tygodnia; cel ≤ 2 poza krachem w 20 latach. Rozwodnienie: emisje spółek (kapitał na inwestycje, ratunek) zmniejszają udział akcjonariuszy proporcjonalnie, a cena reaguje według wyceny; cel: rozwodnienie > 0 w ≥ 50% gier, GIG ±0,3 pp.
- **T2 Dominacja:** Orzeł Telekom: hamulec dominacji (`getDominanceGrowthDrag`) także dla jedynej spółki podsektora i drugi operator telekomunikacyjny jako debiut możliwy od roku 3; cel top 3 w ≤ 30% gier. Podwykonawcy: limit udziału jednej firmy w specjalności 50% w 8 kw. (kara obciążenia rośnie powyżej 40%); cel ≤ 50%.

## Części 0.19.3a

| Część | Zakres | Test i bramka |
|---|---|---|
| **PR0** | Pomiar: wybory projektów (pozycje, częstość, zwrot, udział `general`), bezpieczniki poza krachem i ich przyczyna, rozwodnienie, dominacja ORT i podwykonawców, obsadzenie Rubinowej i Szmaragdowej | raport `raporty/diagnoza_projekty_0.19.3.md` |
| **PR1** | Katalog, przegląd, ikony SVG | każdy sektor i podsektor grafu ma ≥ 2 pozycje; 0 emoji w katalogach |
| **PR2** | Wybór według zwrotu i potrzeb | żadna pozycja > 20% wyborów; GIG i marże ±0,3 pp |
| **PR3** | Skala w długiej grze | koszt projektu / przychód w latach 15–20 = lata 1–5 ± 20% |
| **PR4** | Wsad z grafu | `b = 1` na starcie; stal −20% wydłuża budowy o 10–30% |
| **PR7** | Karta projektu spółki, Gazeta | test DOM; brak emoji |
| **E1** | Granty ESG | grant tylko po podniesieniu oceny; pula ≤ 10% budżetu UEiE; seria: Rubinowa i Szmaragdowa obsadzone ≥ 85% |
| **T1** | Bezpieczniki i rozwodnienie | ≤ 2 bezpieczniki poza krachem na 20 lat; rozwodnienie w ≥ 50% gier |
| **T2** | Dominacja | ORT w top 3 w ≤ 30% gier; podwykonawca ≤ 50% specjalności |
| **PR8** | Kontrola `raporty/kontrola_0.19.3a.md`, wiersz w mapie | GIG 20 lat 10–13% i ±0,3 pp od PR0; marże 0 ± 0,3 pp; czas kroku ≤ 900 ms/kw., wzrost ≤ 20 ms; zapis v34 |

---

# 0.19.3b Ścieżki branżowe

## Model

- **B1 Górnictwo (wieloetapowe):** koncesja (0,5% rocznego przychodu, 1 kw.) → poszukiwania (1%, 2–4 kw.; zastępują zlecenia `deposit` i `site` z `energy.js:37`) → odwierty (1%, 2 kw.) ujawniające **ryzyko złoża 1–5** → kopalnia (8–15%, 6–10 kw., wsad z PR4) → rozwój (szyby, automatyzacja, odpylanie: moduły jak w B3). **Próg ryzyka spółki:** ostrożny prezes ≤ 2, zwykły ≤ 3, agresywny ≤ 4, poziom 5 tylko agresywny z gotówką ≥ 2 × koszt; za ryzykowne złoże spółka sprzedaje koncesję bardziej agresywnej spółce (oferta jak zwykła transakcja). Ryzyko złoża zmienia szansę awarii i wydajność (poziom 1: 0,5% awarii na kw., poziom 5: 4%, wydajność 100% → 70%).
- **Koncesje kraju:** złoża się nie wyczerpują; każdy kraj ma **limit aktywnych koncesji na surowiec** i rozkład ryzyka (propozycja PL: węgiel 6, miedź 3, siarka 2, gaz 2, srebro 2, złoto 1, ropa 1, ziemie rzadkie 1, uran 1, żelazo 2). Po wyczerpaniu limitu spółka czeka albo kupuje koncesję od innej; ekspansja za granicę w 0.23 (P3). Nowa kopalnia dodaje zdolność `c_j` ogniwa Wydobycie kraju; kalibracja `b = 1` na starcie z istniejącymi kopalniami.
- **B2 Transport i logistyka:** zajezdnia (flota +10%) → magazyn albo terminal (podnosi mnożnik zaplecza magazynowego kraju w granicach `warehouse` 0,6–1,6, czyli cel i pojemność zapasu `z`) → centrum logistyczne w mieście z tagiem Węzeł kolejowy albo Port (fracht −2% dla spółek z siedzibą w mieście).
- **B3 Fabryki i koncerny paliwowe:** fabryka ma **wariant**: masowa (koszt jednostkowy −5%, bez zmiany asortymentu), modułowa (zmiana produkowanego dobra w 2 kw., koszt +3%), precyzyjna (tylko w mieście z nauką ≥ 50, marża +2 pp dla kat. 4); i do 3 **modułów**: odzysk ciepła i surowców (prąd zakładu −10%, filar E +3), kontrola jakości i R&D (tempo badań +5%), bocznica (fracht lądowy −5%, w mieście z koleją). **Koncern paliwowy:** spółka z segmentami Wydobycie (ropa albo gaz) + Rafinerie + dystrybucja dostaje status koncernu (odmiana `concern`, P4) i może podpisać do 4 umów: partner płaci o 3–6% mniej za paliwo i transport, koncern dostaje połowę oszczędności jako opłatę. Średnia odchyłek marż 0 ± 0,3 pp.
- **B4 Recykling (Usługi/Recykling):** 3–4 spółki (część państwowych, część prywatnych z dopłatą), każda działa przez oddziały w miastach i obniża zanieczyszczenie miasta o 1–6 punktów (z G2a), kupuje pojazdy (`trucks`), daje wtórną podaż stali, miedzi, papieru i **ziem rzadkich** (2–4% podaży kraju). Przychód: opłata z budżetu miasta (decyzja miasta), dofinansowanie Ministerstwa Infrastruktury i sprzedaż surowca wtórnego.
- **B5 Ceny spot:** w Państwo → Łańcuchy tabela dóbr **bez kontraktu**: cena w PLN za jednostkę umowną = cena startowa × indeks ceny wewnętrznej (`v.P`), zmiana w kwartale i w roku słowem i liczbą.

## Części 0.19.3b

| Część | Zakres | Test i bramka |
|---|---|---|
| **B0** | Baza po 0.19.3a; sonda wydobycia, zapasów i frachtu | raport `raporty/diagnoza_sciezki_0.19.3b.md` |
| **B1** | Ścieżka górnicza, koncesje kraju | testy: etapy w kolejności; ryzyko ujawnia się dopiero po odwiertach; limit koncesji nieprzekraczalny; seria: `b` wydobycia 0,9–1,1 przez 20 lat |
| **B2** | Transport | testy: mnożnik magazynów w granicach 0,6–1,6; seria: fracht ±5% od B0 |
| **B3** | Fabryki, moduły, koncerny paliwowe | testy: precyzyjna tylko przy nauce ≥ 50; ≤ 4 umowy koncernu; seria: marże 0 ± 0,3 pp |
| **B4** | Recykling | testy: wymaga oddziału w mieście; zanieczyszczenie miasta ≥ 0; masa grafu zachowana |
| **B5** | Ceny spot | test DOM: każde dobro bez kontraktu ma cenę w PLN |
| **BK** | UI (makiety 65–67), Akademia, kontrola `raporty/kontrola_0.19.3b.md` | GIG 20 lat 10–13% i ±0,3 pp; marże 0 ± 0,3 pp; wzrost czasu kroku ≤ 20 ms; zapis v35 |

---

# 0.19.3c Usługi i ludzie

## Model

- **S1 Turystyka:** dobro `tourism` (klasa Z; wyjazdy zagraniczne i hotele premium L, jak herbata z klasą według kraju): wsad paliwa (przez transport), żywność, prąd; popyt obywateli z klas (część L mocniej spada w recesji) i z miast (atrakcyjność, zanieczyszczenie obniża popyt, Kurort podnosi). REIT `hospitality` dostaje czynsz z tego popytu.
- **S2 Usługi cyfrowe:** dobro `digital` (Z; producenci Media, Gaming, Technologia/SI, Telekomunikacja): popyt obywateli (rozrywka, informacja; łącza z 0.19.2b podnoszą popyt miasta) i firm (2–4% kosztów sektorów usługowych i finansowych). Bez zapasu i frachtu, import tylko cyfrowy.
- **S3 Wybór pracodawcy:** atrakcyjność spółki jako pracodawcy = 0,5 × płaca (`payMult` względem sektora) + 0,3 × komfort pracy (0.19.2d BD1) + 0,2 × opinia i filar S w ESG, liczona względem średniej (średnia zero). Wyższa niż średnia: niższa rotacja i premia płacowa potrzebna do pozyskania specjalistów (do −10% `payMult`), niższa: wyższa rotacja i braki (do +10%). Afery biurowe obniżają ją na 4 kw.
- Zasada grafu: odchylenie o średniej zero, `b = 1` na starcie.

## Części 0.19.3c

| Część | Zakres | Test i bramka |
|---|---|---|
| **S0** | Baza po 0.19.3b; sonda marż Turystyki, Mediów, Gamingu, Technologii, rotacji i płac | raport `raporty/diagnoza_uslugi_0.19.3c.md` |
| **S1** | Turystyka, REIT hotele | marże Turystyki ±1 pp; w recesji spadek popytu L ≥ 2 × Z; CAGR REIT `hospitality` ±1 pp od S0 |
| **S2** | Usługi cyfrowe | marże Mediów, Gamingu, Technologii ±1 pp; łącza podnoszą popyt miasta |
| **S3** | Wybór pracodawcy | średnia zmiana kosztu pracy 0 ± 0,2 pp; spółka z wysokim komfortem ma rotację niższą od średniej |
| **SK** | UI (makiety 68–69), Akademia, kontrola `raporty/kontrola_0.19.3c.md` | GIG 20 lat 10–13% i ±0,3 pp; marże 0 ± 0,3 pp; wzrost kroku ≤ 20 ms; zapis v36 |

---

## Decyzje planowania (drobne)

| Nr | Decyzja | Uzasadnienie |
|---|---|---|
| J1 | Koszty projektów jako udział przychodu z widełkami | PR3; absolutne koszty tracą sens w długiej grze |
| J2 | Grant ESG 25% kosztu, pula 10% budżetu UEiE, tylko po podniesieniu oceny | motywacja bez darmowych punktów; bot reaguje przez istniejący wybór „zysk / koszt” |
| J3 | Bezpieczniki liczone od wygładzonej wartości tygodniowej, po pomiarze | pomiar ma wskazać przyczynę 8–9 zdarzeń |
| J4 | Ryzyko złoża zmienia awarie i wydajność, nie istnienie złoża | złoża się nie wyczerpują (dopisek użytkownika) |
| J5 | Koncern paliwowy oddaje partnerowi połowę oszczędności jako opłatę dla siebie | obie strony mają powód; średnia marż zero |
| J6 | Atrakcyjność pracodawcy liczona względem średniej | koszt pracy w kraju się nie przesuwa |
| J7 | Ceny spot w PLN z indeksu `v.P` | bez nowego modelu cen |

## Ryzyka

- **GIG:** projekty według zwrotu (PR2), granty ESG i koncerny podnoszą zyski; każda część z serią i bramką ±0,3 pp.
- **Graf:** popyt inwestycyjny, nowe kopalnie, recykling i dwa nowe dobra zmieniają bilans; kalibracja `b = 1` i `checkChainMass` po każdej części.
- **Czas kroku:** ścieżki etapowe to kilka pól na spółkę; atrakcyjność pracodawcy liczona raz na kwartał.
- **Zakres:** 0.19.3b dotyka tych samych branż co 0.19.5c (Sektory 2), stąd P2.

## Zlecenie dla designu (numery od 64)

| Makieta | Wersja / część | Co pokazuje |
|---|---|---|
| **64 Katalog i karta projektu spółki** | a / PR1, PR2, PR7 | katalog w Zarządzaniu (koszt jako udział przychodu, zwrot w latach, wsad z grafu), karta projektu w toku i po odbiorze |
| **65 Ścieżka górnicza** | b / B1 | etapy z czasem i kosztem, ryzyko złoża 1–5 słowem i liczbą po odwiertach, koncesje kraju na surowiec („2 z 3”), oferta sprzedaży koncesji |
| **66 Fabryka, moduły i koncern paliwowy** | b / B2, B3 | wariant zakładu, sloty modułów, transport (zajezdnia, magazyn, centrum), umowy koncernu paliwowego z partnerami |
| **67 Recykling i ceny spot** | b / B4, B5 | recykling w karcie miasta (52, zanieczyszczenie), tabela cen spot w Łańcuchach |
| **68 Turystyka i usługi cyfrowe** | c / S1, S2 | nowe dobra w Łańcuchach, popyt miasta, REIT hotele |
| **69 Pracodawca** | c / S3 | w karcie spółki atrakcyjność jako pracodawca (płaca, komfort, opinia), rotacja |
| **70 Granty ESG** | a / E1 | w UEiE pula grantów i przyznane granty; w karcie spółki grant przy projekcie ESG |

## Polecenie dla chatu kodu

> Jesteś czatem KODU wersji **0.19.3a „Projekty spółek”** gry Capital Quest (JS bez bundlera). Odpowiadaj po polsku. Osobny worktree, gałąź `claude/impl-0193a-projekty` od `zmiany-AI` **po scaleniu 0.19.2d**. Nie scalaj do `zmiany-AI`. Pliki w `plany/` czytasz, a zmieniasz tylko raport kontroli i wiersz w mapie.
>
> Przeczytaj `plany/plan_0.19.3_specyfikacja.md` (część 0.19.3a, decyzje J1–J3) i makiety 64 i 70, gdy będą zaakceptowane; bez nich logika bez DOM, UI na koniec. Kolejność PR0 → PR1 → PR2 → PR3 → PR4 → PR7 → E1 → T1 → T2 → PR8, **commit po każdej części**.
>
> Zasady: nowa wersja = nowy zapis (v34, bez migracji i bez testów starych zapisów); ikony SVG zamiast emoji; PLN, „udział”, „konto prywatne”; bez nowych okien modalnych i bez objaśnień mechaniki w UI; kolor nie jest jedynym nośnikiem; liczby ze specyfikacji są startowe, zmiany wpisujesz do raportu. Drobne decyzje podejmujesz sam i zapisujesz w raporcie, duże zgłaszasz dyrygentowi jednym pytaniem.
>
> Weryfikacja: po każdej części `tests/tests.html` (0 błędów, nowe testy z kolumny „Test i bramka”). Po PR2, PR3, PR4, E1, T1 i T2 seria 24 × 6,5 roku w `tests/przebiegi.html`, na końcu także 10 × 20 lat. Bazę PR0 i nową wersję mierzysz po kolei, w tych samych warunkach. Kontrola prosta: sprawdzasz tylko nowe rzeczy. Raport `plany/raporty/kontrola_0.19.3a.md`, wiersz w `plany/plan_0.13-0.16_mapa.md`. W raporcie końcowym: gałąź, hash, odchylenia.

Dla 0.19.3b: gałąź `claude/impl-0193b-sciezki` od `zmiany-AI` po scaleniu 0.19.3a, kolejność B0 → B5 → BK, zapis v35, makiety 65–67, decyzje J4, J5, J7. Dla 0.19.3c: gałąź `claude/impl-0193c-uslugi` po scaleniu 0.19.3b, S0 → S3 → SK, zapis v36, makiety 68–69, decyzja J6.

## Pytania do dyrygenta (duże decyzje)

1. **P1 Podział:** (a) trzy wersje a / b / c jak wyżej (rekomendacja); (b) dwie: a = projekty spółek, b = ścieżki z usługami i ludźmi; (c) jedna wersja 0.19.3.
2. **P2 Ścieżki branżowe a Sektory 2:** (a) ścieżki w 0.19.3b na dzisiejszych kluczach sektorów, a 0.19.5c tylko przenosi je w drzewie (rekomendacja); (b) ścieżki przenieść do 0.19.5c razem z nowym drzewem.
3. **P3 Koncesje przed 0.23:** (a) limit każdego surowca w kraju startowym ≥ 1, po wyczerpaniu czekanie albo zakup koncesji, ekspansja za granicę w 0.23 (rekomendacja); (b) już w 0.19.3b uproszczona koncesja w kraju obcym przez spółkę zależną (nowa mechanika).
4. **P4 Koncern paliwowy:** (a) odmiana istniejącego statusu `concern` w 0.19.3b (rekomendacja); (b) przenieść do 0.20.3 jako typ grupy „koncern pionowy” (K16), żeby nie budować dwa razy.
