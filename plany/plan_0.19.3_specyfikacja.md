# 0.19.3 „Usługi i projekty” — specyfikacja (2026-11-29, decyzje dyrygenta i użytkownika z 2026-11-29)

Źródła: szkic w `plan_0.19.md` (sekcja 0.19.3: PR0–PR4, PR7 spółek, PR8, Turystyka, usługi cyfrowe) i dopiski użytkownika z 2026-11-29 (1f14cfe). PR5, PR6 i karta projektu miejskiego są w 0.19.2c. Stan wyjściowy: `zmiany-AI` po scaleniu 0.19.2d (zapis v33). Liczby są startowe; chat kodu stroi je w kalibracji i wpisuje zmiany do raportu.

**Zasady serii:** 900 ms/kw., GIG 20 lat 10–13%, marże 0 ± 0,3 pp, commit po części; **nowa wersja = nowy zapis** (bez migracji i bez testów starych zapisów, numer wersji rośnie); **kontrola prosta** (sprawdza tylko nowe rzeczy); ikony SVG, PLN, ciemny motyw, bez nowych okien modalnych, bez objaśnień mechaniki w interfejsie, kolor nigdy jedynym nośnikiem.

## Decyzje użytkownika (2026-11-29)

| Nr | Decyzja |
|---|---|
| Q1 (P1) | Podział na osobne wersje. Po Q2–Q4 zostały dwie (J8) |
| Q2 (P2) | **Ścieżki branżowe razem z Sektorami 2:** górnictwo z ryzykiem złoża, transport, fabryki z wariantami i modułami przechodzą do 0.19.5c (`plan_0.19.5_sektory_2.md`), budowane od razu na nowym drzewie |
| Q3 (P3) | „W grze złoża na razie się nie kończą”: **bez wyczerpywania złóż i bez limitów koncesji** |
| Q4 (P4) | Koncern paliwowy do 0.20.3 jako „koncern pionowy” (K16 w `plan_0.20_korporacje_2.md`) |

| Wersja | Zakres | Zapis |
|---|---|---|
| **0.19.3a Projekty spółek** | PR0–PR4, PR7 spółek, granty ESG (E1), strojenia (T1–T2), kontrola | v34 |
| **0.19.3b Usługi i ludzie** | recykling z ziemiami rzadkimi, ceny spot w Łańcuchach, Turystyka, usługi cyfrowe, wybór pracodawcy | v35 |

0.19.3b po 0.19.3a: recykling korzysta ze skali i wsadu z grafu (PR3–PR4), wybór pracodawcy z komfortu pracy z 0.19.2d BD1.

## Stan w kodzie (`zmiany-AI` 38d2795, 2026-11-29)

| Mechanika | Stan | Wniosek |
|---|---|---|
| Katalog projektów | `INVESTMENT_CATALOG` (`companies.js:2394`): **71 pozycji w 17 grupach** (`general` + 16 sektorów). Brak grup: Alkohole, Motoryzacja, Rybołówstwo, Nieruchomości, Obronność; podsektory z 0.18 tylko z katalogu sektora | PR1 |
| Koszt | `getInvestmentCostForCompany` (`companies.js:8003`): koszt absolutny, jedyna zniżka −10% od poziomu rozwoju 3 | PR3 |
| Wybór botów | `startRandomInvestment` (`companies.js:8170`): `getRandomElement` z pozycji spełniających poziom, bez oceny zwrotu i gotówki; `general` zawsze dostępny | PR2 |
| Realizacja | `startCompanyInvestment` (8103), wyposażenie po budowie (`onConstructionCompleted`, 8180+), wynik `processOperatingInvestments` (9322) | bez zmian w mechanice, nowe dane |
| Emoji | 136 pól `icon: '…'` w `companies.js`, 31 w `state.js` | PR1: ikony SVG |
| Graf | brak popytu inwestycyjnego na stal, tarcicę i maszyny; zapas `z` z celem 0,5 kw. i mnożnikiem magazynów 0,6–1,6 (`chains.js:17, 36`) | PR4, ścieżka transportu |
| Geolog | zlecenia `deposit` i `site` (`energy.js:37–38`), `stock.energyOrder` (310–361) | wchłania je ścieżka górnicza w 0.19.5c (Q2) |
| ESG | projekty `ESG_PROJECTS` (`esg.js:237`); bot wybiera już według „zysk oceny / koszt” (`pickEsgProject`, 265), szansa roczna z presją i progiem giełdy (`processEsgProjects`, 302); brak grantów | E1 |
| Bezpieczniki | progi −10 / −13 / −20% od **początku tygodnia** (`checkCircuitBreakers`, `core.js:3279`), raz na tydzień każdy | T1 |
| Rozwodnienie | emisja nowych akcji tylko w kilku ścieżkach (np. `ma.js:826` −3% przy wymianie akcji, decyzje emisji w `ma.js:1769`) | T1: pomiar, potem korekta |
| Dominacja | Orzeł Telekom (`ORT`, `companies.js:1841`) startuje na Szmaragdowej z 3,6 mld; jedyna spółka podsektora Telekomunikacja (`listedOnly`); podwykonawcy: kary obciążenia i drift reputacji (`subcontractors.js:21`) | T2 |
| Koncerny | status `concern` (`companies.js:12347–12420`): górne 15% kapitalizacji z segmentami albo ≥ 2 córkami | koncern paliwowy w 0.20.3 K16 (Q4) |
| Turystyka | sektor z profilem (`core.js:1869`) i elastycznością 1,5 (5543), bez dobra w grafie; REIT `hospitality` (`reits.js:30`) | S1 |
| Usługi cyfrowe | Media, Gaming i Technologia tylko kupują (papier, chipy) | S2 |
| Rynek pracy | koszt pracy `getLaborCostIndex` (`companies.js:10628`), rotacja, płace grup, podkupowanie prezesów (10862) i specjalistów, niedobór specjalistów (`core.js:6066`) | S3 |
| Ceny w Łańcuchach | indeks ceny wewnętrznej dobra „cena ±x%” (`chains_ui.js:30, 88`), bez ceny w PLN | R2 (0.19.3b) |
| Kawa | 9. kontrakt (`commodities.js:18`) bez odbiorcy w grafie | 0.19.5b (bez zmian tutaj) |

---

# 0.19.3a Projekty spółek

## Model

- **PR1 Katalog:** po 2–4 pozycje dla Alkoholi, Motoryzacji, Rybołówstwa, Nieruchomości, Obronności i podsektorów z grafu 0.18 (Hutnictwo, Maszyny, Stocznie, Chemia polimerowa, Papiernie, Baterie, Lotnictwo). Przegląd nonsensów: pozycja bez związku z sektorem, dublująca się albo z premią bez utrzymania jest usuwana (lista w raporcie). Ikony SVG (`uiIcon`) zamiast emoji w katalogach i `state.js`.
- **PR2 Wybór według zwrotu:** ocena pozycji = (premia przychodu × przychód spółki − utrzymanie) / koszt × potrzeba (niska kondycja → szkolenia i restrukturyzacja; pełna zdolność ogniwa w grafie, b > 1,1 → fabryka nie; niedobór, b < 0,9 → fabryka tak) × cechy prezesa (`wizjoner` ×1,3, `ksiegowy` ×0,8). Warunek gotówki: koszt ≤ gotówka + wolny kredyt. Losowanie ważone oceną; `general` bez przewagi (waga jak sektorowe).
- **PR3 Skala:** koszt, wartość aktywa, utrzymanie i premie jako udział rocznego przychodu spółki (widełki: koszt 1–25% przychodu, utrzymanie 0,2–2% na kw.) i z inflacją (`society.priceLevel`). Zniżka od poziomu rozwoju 3 zostaje.
- **PR4 Graf:** projekty z budową mają wsad: stal, tarcica, cement (przez Budowlany), maszyny dla fabryk; to **popyt inwestycyjny** w bilansie dobra. Niedobór stali (b < 0,9) wydłuża budowę o (1 − b) × 100% i podnosi koszt wyposażenia o połowę tego. Obiekty z 0.19.2c i 0.19.2d mają ten sam wsad, a ścieżki branżowe z 0.19.5c korzystają z PR2–PR4.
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

# 0.19.3b Usługi i ludzie

## Model

- **R1 Recykling (Usługi/Recykling):** 3–4 spółki (część państwowych, część prywatnych z dopłatą), każda działa przez oddziały w miastach i obniża zanieczyszczenie miasta o 1–6 punktów (G2a z 0.19.2b), kupuje pojazdy (`trucks`) i daje wtórną podaż stali, miedzi, papieru i **ziem rzadkich** (2–4% podaży kraju). Przychód: opłata z budżetu miasta (decyzja miasta), dofinansowanie Ministerstwa Infrastruktury i sprzedaż surowca wtórnego.
- **R2 Ceny spot:** w Państwo → Łańcuchy tabela dóbr **bez kontraktu**: cena w PLN za jednostkę umowną = cena startowa × indeks ceny wewnętrznej (`v.P`), zmiana w kwartale i w roku słowem i liczbą.
- **S1 Turystyka:** dobro `tourism` (klasa Z; wyjazdy zagraniczne i hotele premium L, jak herbata z klasą według kraju): wsad paliwa (przez transport), żywność, prąd; popyt obywateli z klas (część L mocniej spada w recesji) i z miast (atrakcyjność, zanieczyszczenie obniża popyt, Kurort podnosi). REIT `hospitality` dostaje czynsz z tego popytu.
- **S2 Usługi cyfrowe:** dobro `digital` (Z; producenci Media, Gaming, Technologia/SI, Telekomunikacja): popyt obywateli (rozrywka, informacja; łącza z 0.19.2b podnoszą popyt miasta) i firm (2–4% kosztów sektorów usługowych i finansowych). Bez zapasu i frachtu, import tylko cyfrowy.
- **S3 Wybór pracodawcy:** atrakcyjność spółki jako pracodawcy = 0,5 × płaca (`payMult` względem sektora) + 0,3 × komfort pracy (0.19.2d BD1) + 0,2 × opinia i filar S w ESG, liczona względem średniej (średnia zero). Wyższa niż średnia: niższa rotacja i premia płacowa potrzebna do pozyskania specjalistów (do −10% `payMult`), niższa: wyższa rotacja i braki (do +10%). Afery biurowe obniżają ją na 4 kw.
- Zasada grafu: odchylenie o średniej zero, `b = 1` na starcie.

## Części 0.19.3b

| Część | Zakres | Test i bramka |
|---|---|---|
| **S0** | Baza po 0.19.3a; sonda marż Turystyki, Mediów, Gamingu, Technologii, rotacji, płac i podaży surowców wtórnych | raport `raporty/diagnoza_uslugi_0.19.3b.md` |
| **R1** | Recykling | testy: wymaga oddziału w mieście; zanieczyszczenie miasta ≥ 0; masa grafu zachowana (`checkChainMass`) |
| **R2** | Ceny spot | test DOM: każde dobro bez kontraktu ma cenę w PLN |
| **S1** | Turystyka, REIT hotele | marże Turystyki ±1 pp; w recesji spadek popytu L ≥ 2 × Z; CAGR REIT `hospitality` ±1 pp od S0 |
| **S2** | Usługi cyfrowe | marże Mediów, Gamingu, Technologii ±1 pp; łącza podnoszą popyt miasta |
| **S3** | Wybór pracodawcy | średnia zmiana kosztu pracy 0 ± 0,2 pp; spółka z wysokim komfortem ma rotację niższą od średniej |
| **SK** | UI (makiety 67–69), Akademia, kontrola `raporty/kontrola_0.19.3b.md`, wiersz w mapie | GIG 20 lat 10–13% i ±0,3 pp; marże 0 ± 0,3 pp; wzrost kroku ≤ 20 ms; zapis v35 |

---

## Decyzje planowania (drobne)

| Nr | Decyzja | Uzasadnienie |
|---|---|---|
| J1 | Koszty projektów jako udział przychodu z widełkami | PR3; absolutne koszty tracą sens w długiej grze |
| J2 | Grant ESG 25% kosztu, pula 10% budżetu UEiE, tylko po podniesieniu oceny | motywacja bez darmowych punktów; bot reaguje przez istniejący wybór „zysk / koszt” |
| J3 | Bezpieczniki liczone od wygładzonej wartości tygodniowej, po pomiarze | pomiar ma wskazać przyczynę 8–9 zdarzeń |
| J6 | Atrakcyjność pracodawcy liczona względem średniej | koszt pracy w kraju się nie przesuwa |
| J7 | Ceny spot w PLN z indeksu `v.P` | bez nowego modelu cen |
| J8 | Po przeniesieniach (Q2–Q4) recykling i ceny spot łączą się z Turystyką, usługami cyfrowymi i wyborem pracodawcy w **0.19.3b**; dawnej 0.19.3c nie ma, zapis a v34, b v35 | dwie małe części nie uzasadniają osobnej kontroli |

## Ryzyka

- **GIG:** projekty według zwrotu (PR2) i granty ESG podnoszą zyski; każda część z serią i bramką ±0,3 pp.
- **Graf:** popyt inwestycyjny, recykling i dwa nowe dobra zmieniają bilans; kalibracja `b = 1` i `checkChainMass` po każdej części.
- **Czas kroku:** atrakcyjność pracodawcy i recykling liczone raz na kwartał.

## Zlecenie dla designu (numery od 64)

| Makieta | Wersja / część | Co pokazuje |
|---|---|---|
| **64 Katalog i karta projektu spółki** | a / PR1, PR2, PR7 | katalog w Zarządzaniu (koszt jako udział przychodu, zwrot w latach, wsad z grafu), karta projektu w toku i po odbiorze |
| ~~65, 66~~ | — | ścieżka górnicza i fabryki przechodzą do 0.19.5c (Q2), numery zostają dla jej makiet; koncern paliwowy w 0.20.3 (Q4) |
| **67 Recykling i ceny spot** | b / R1, R2 | recykling w karcie miasta (52, zanieczyszczenie), tabela cen spot w Łańcuchach |
| **68 Turystyka i usługi cyfrowe** | b / S1, S2 | nowe dobra w Łańcuchach, popyt miasta, REIT hotele |
| **69 Pracodawca** | b / S3 | w karcie spółki atrakcyjność jako pracodawca (płaca, komfort, opinia), rotacja |
| **70 Granty ESG** | a / E1 | w UEiE pula grantów i przyznane granty; w karcie spółki grant przy projekcie ESG |

## Polecenie dla chatu kodu

> Jesteś czatem KODU wersji **0.19.3a „Projekty spółek”** gry Capital Quest (JS bez bundlera). Odpowiadaj po polsku. Osobny worktree, gałąź `claude/impl-0193a-projekty` od `zmiany-AI` **po scaleniu 0.19.2d**. Nie scalaj do `zmiany-AI`. Pliki w `plany/` czytasz, a zmieniasz tylko raport kontroli i wiersz w mapie.
>
> Przeczytaj `plany/plan_0.19.3_specyfikacja.md` (część 0.19.3a, decyzje J1–J3) i makiety 64 i 70, gdy będą zaakceptowane; bez nich logika bez DOM, UI na koniec. Kolejność PR0 → PR1 → PR2 → PR3 → PR4 → PR7 → E1 → T1 → T2 → PR8, **commit po każdej części**.
>
> Zasady: nowa wersja = nowy zapis (v34, bez migracji i bez testów starych zapisów); ikony SVG zamiast emoji; PLN, „udział”, „konto prywatne”; bez nowych okien modalnych i bez objaśnień mechaniki w UI; kolor nie jest jedynym nośnikiem; liczby ze specyfikacji są startowe, zmiany wpisujesz do raportu. Drobne decyzje podejmujesz sam i zapisujesz w raporcie, duże zgłaszasz dyrygentowi jednym pytaniem.
>
> Weryfikacja: po każdej części `tests/tests.html` (0 błędów, nowe testy z kolumny „Test i bramka”). Po PR2, PR3, PR4, E1, T1 i T2 seria 24 × 6,5 roku w `tests/przebiegi.html`, na końcu także 10 × 20 lat. Bazę PR0 i nową wersję mierzysz po kolei, w tych samych warunkach. Kontrola prosta: sprawdzasz tylko nowe rzeczy. Raport `plany/raporty/kontrola_0.19.3a.md`, wiersz w `plany/plan_0.13-0.16_mapa.md`. W raporcie końcowym: gałąź, hash, odchylenia.

Dla 0.19.3b: gałąź `claude/impl-0193b-uslugi` od `zmiany-AI` po scaleniu 0.19.3a, kolejność S0 → R1 → R2 → S1 → S2 → S3 → SK, zapis v35, makiety 67–69, decyzje J6–J8. Polecenie dla 0.19.3a bez zmian.

Pytania P1–P4 rozstrzygnięte (Q1–Q4).
