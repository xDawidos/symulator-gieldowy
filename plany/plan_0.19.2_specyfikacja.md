# 0.19.2 „Mapa kraju” — specyfikacja (2026-11-24, zatwierdzona przez użytkownika 2026-11-24)

Uzupełnia `plan_0.19.md` (sekcja 0.19.2: mapa na 3 szczeblach, model, zasady) i korzysta z wyjść 0.19.1a/b (`plan_0.19.1_specyfikacja.md`, sekcja „Do kolejnych wersji”). Stan wyjściowy to `zmiany-AI` po scaleniu 0.19.1c (Porządki z gry, zapis v29). Liczby są startowe: chat kodu stroi je w kalibracji, a każdą zmianę wpisuje do raportu kontroli.

**Podział (decyzja użytkownika M1):** **0.19.2a Miasta** (model, szczeble, otwieranie, tagi, polityki i wybory lokalne, migracja, zdarzenia, infrastruktura, policja i poziom życia na miasto, mapa), **0.19.2b Gospodarka miast** (siedziby i oddziały, pojemność, kategorie dóbr 0–4 na mapie, galerie jako ogniwo dystrybucji, REIT z najmu, indeksy zdrowia i nauki na miasto, prąd miast, łącza) i **0.19.2c Projekty i eventy miejskie** (dopisek użytkownika, M6: katalog projektów miejskich z limitami, eventy łączone, szpitale i uczelnie jako obiekty, Grupy Naukowe). Dopisek z listy 2026-11-24: **0.19.2d Budynki i działki** (M11). Każda wersja ma osobną kontrolę (`raporty/kontrola_0.19.2a.md`, `…b.md`, `…c.md`, `…d.md`) i osobny pomiar GIG.

## Decyzje użytkownika (2026-11-24)

| Nr | Decyzja | Część |
|---|---|---|
| M1 | 0.19.2 dzielimy: a = Miasta, b = Gospodarka miast (z M6 dochodzi c) | całość |
| M2 | Na start **Stolica + 4 wojewódzkie + 6 powiatowych** (11 miast), pozostałe 8 otwierają się w ciągu 10–15 lat, najwyżej 1 na rok. Miasta obejmują ok. 55% ludności kraju, reszta to „prowincja” bez mapy | C1, C2 |
| M3 | **Prawdziwe nazwy miast** kraju startowego (PL, DE, US, CZ). Spółki zostają zmyślone | C1 |
| M4 | **10 tagów specjalizacji**, a miasto może mieć **więcej niż 1 tag** (zmiana użytkownika: 1–3, patrz H3) | C3 |
| M5 | **8 polityk miejskich**, miasto ma 2. Partia zwycięska w wyborach lokalnych bierze polityki ze swojego programu | C4 |
| M6 | Projekty miejskie, eventy łączone i Grupy Naukowe to **nowa wersja 0.19.2c**. Przejmuje PR5 i PR6 z 0.19.3 | 0.19.2c |
| M7 | Część projektów specjalnych staje się **projektami miejskimi**: zamawia je miasto, państwo i inni, a **bonusy za większość z nich dostają tylko spółki z danego miasta** | D1–D3 |
| M8 | Limity: port kosmiczny najwyżej 3 na kraj, lotnisko 1 na miasto i 1 dodatkowe w Stolicy, dworzec najwyżej 4 na miasto; pozostałe dobiera planowanie. Na pewno „wieżowiec” i „obwodnica miejska” | D1 |
| M9 | Nie wszystkie miasta mają uczelnie, a państwo może finansować ich powstanie. **Grupy Naukowe tworzy państwo, potem część akcji trafia na giełdę** | D7, D8 |
| M10 | Liczba oddziałów **rośnie z poziomem rozwoju spółki** (mała 1, średnia 3, duża do 6 w kraju) | G1 |
| M11 | **Punkty infrastruktury:** miasto ma pulę punktów (Stolica 100), które zajmują budynki: biurowiec 2, fabryka 3, magazyn 2. Punkty zastępują wzór pojemności już w 0.19.2b (G2), a budynki, biura, działki, spółki miejskie i współfinansowanie przez spółki to **nowa 0.19.2d** | G2, 0.19.2d |
| M12 | **Ogólny cel zanieczyszczeń znika.** Każde miasto ma własny poziom i politykę, a tagi zmieniają wynik (np. Port −5, Zagłębie surowcowe +10) | C3, G2a |
| (0.19.1 U12) | Wybory samorządowe z tymi samymi partiami co Sejm, w połowie kadencji | C4 |

## Inwentaryzacja (kod `zmiany-AI`, 2026-11-24, przed 0.19.1)

| Mechanika | Stan w kodzie | Wniosek |
|---|---|---|
| Miasto | Jeden obiekt `city` (`player.js:24`): nazwa „Miasto”, ludność 25–45 tys., budżet 1 mln, `infrastructureLevel` 1,0, `baseExpenses` 50 000, burmistrz z polityką i wyborami co 4 lata, darowizny gracza (`state.js:10–290`) | Staje się **Stolicą** (migracja, C1). Skala ludności zmienia się na prawdziwą (H4), a budżet zostaje w skali gry (H5) |
| Ekonomia miasta | `runCityEconomy` (`state.js:108`): podatek 25 PLN na mieszkańca, wydatki, dotacja państwa 1% skarbu powyżej 10 mln, wzrost ludności 1–2% na rok z infrastrukturą | Wzór przechodzi na każde miasto (C1) |
| **`city.population` w rozliczeniach** (uzupełnienie 2026-11-24) | Poza `runCityEconomy` czyta ją: tygodniowy podatek obywateli do skarbu (0,1 PLN na mieszkańca, `core.js:4412`), wzrost z krajem (`growCityWithCountry`, `core.js:5627`), festyn (`player.js:1125`) i okna (`ui.js:5266, 8795`) | Przejście z ok. 35 tys. na miliony mieszkańców podniosłoby te wpływy ok. 100 razy. Dlatego liczba ekonomiczna i liczba mieszkańców są **osobne** (H4) |
| Podatek miejski spółek | `companies.js:3764–3776`: 0,5% ± polityka burmistrza, do `city.budget` | Od 0.19.2b do budżetu miasta siedziby, w 0.19.2a do Stolicy |
| Polityki burmistrza | `MAYOR_POLICIES` (`state.js:17`): infrastruktura, biznes, spółki miejskie; `runMayorPolicy` (`state.js:133`), przetargi miasta (`commissionCityTender`, `state.js:165`) | Rozbudowa do 8 polityk, 2 na miasto (C4) |
| Wybory burmistrza | `startElectionCampaign` (`state.js:217`), kandydaci z politykami, darowizny botów i gracza | Kandydaci z partii (C4) |
| Festyn, obligacje komunalne | `CITY_ATTRACTIONS` (`state.js:23`), `cityInvestment` (`state.js:64`), odblokowanie po 1 000 PLN darowizn (`CITY_UNLOCK_DONATION`, `state.js:34`) | Zostają przy Stolicy; obligacje komunalne także w wojewódzkich (C1) |
| Okno „Miasto” | `openCityInvestmentModal` (`ui.js:5227`) | Zastępuje je karta miasta (C8, makieta 48) |
| Spółki miejskie | `municipalCompanies` (`companies.js:5077–5100`): 9 spółek, w tym nazwa „EkoGdańsk”; 3–5 wchodzi na giełdę | Przypisane do Stolicy, a „EkoGdańsk” do Gdańska (H7) |
| Migracja | Tylko kraj: `advanceMigration` (`core.js:5762`) według `getCountryAttractiveness` (`core.js:5755`), fala emigracji | Migracja kraju rozkłada się na miasta i dochodzi migracja wewnętrzna (C5) |
| Klasy, poziom życia | `SOCIETY_CLASSES` (`core.js:5278`), `getLifeFactors` (`energy.js:704`), po 0.19.1b indeksy zdrowia i nauki, Gini | Na miasto przez odchylenie od kraju (C7) |
| Infrastruktura | Kraj: `society.infra.cap` 3 trybów, projekty `INFRA_TYPES` (`infrastructure.js:10`), po 0.19.1a Ministerstwo Infrastruktury z planem | Połączenia między miastami w planie MI (C2), infrastruktura miasta 0–100 (C7) |
| Policja, bezpieczeństwo | `oversight.police` (`state.js:1573`), po 0.19.1a w MOiB; `getHomeSecurityLevel` (`security.js:53`) | Budżet policji dzielony na miasta (C7) |
| Megaprojekty | `MEGA_PROJECTS` (`state.js:705`, 9 pozycji: m.in. metro, szpital, kampus, stadion), szpital i kampus stają się spółkami państwowymi (`state.js:923–926`) | Projekty miejskie w 0.19.2c (D1–D3) |
| REIT | `REIT_TYPES` (`reits.js:23`): `health` (najsłabszy, CAGR 1,0%), `retail`, `residential`, `office`, `hospitality` | Najem z popytu miasta (B5); hotele w 0.19.3 |
| Prąd | `getEnergyDemand` (`energy.js:177`): gospodarstwa domowe jako `householdShare` kraju | Udział domowy dzielony na miasta (B7) |
| Zapis | `city` i `cityInvestment` w `main.js:228, 279, 624, 691`; po 0.19.1c `SAVE_FORMAT_VERSION = 29` | a → 30, b → 31, c → 32, d → 33 |

**Uwaga o liczbach wierszy:** odnoszą się do `zmiany-AI` sprzed scalenia 0.19.1 i po nim się przesuną. Chat kodu szuka po nazwach funkcji.

**Wejścia z 0.19.1 (notatki „Do kolejnych wersji”):** wybory samorządowe (U12), policja MOiB na miasta, budżet Ministerstwa Infrastruktury na miasta i połączenia, programy sektorowe ministerstw z miastem docelowym, indeks nauki i zdrowia na miasto (B2), poziom życia na miasto (S3), łącza `broadband` (P5a).

---

# 0.19.2a Miasta

## Model

### Miasta i szczeble (C1, M2, M3)

- Nowy plik `cities.js` (logika bez DOM) i dane `cities_data.js`: `CITY_DEFS[kraj] = [{ id, name, tier, region, tags[], start: bool, opensBy }]`. Stan `cities[id] = { pop, classesAdj, infra, pollutionAdj, satisfaction, budget, mayor, policies[2], tags[], open, openedQ, events[], life, security }`.
- **Szczeble:** Stolica (1), wojewódzkie (6), powiatowe (12, po 2 na województwo). Udział ludności kraju na starcie: Stolica 12%, wojewódzkie średnio 5% (4–6%), powiatowe średnio 1,1% (0,8–1,4%). Miasta otwarte na start mają ok. 39% (12 + 20 + 6,6), a wszystkie 19 ok. 55% (12 + 30 + 13,2). *Poprawka 2026-11-24: poprzednie udziały sumowały się najwyżej do 53%.* Reszta to **prowincja**: liczy się w kraju, ale nie ma karty ani mapy.
- **Lista PL** (gwiazdka = otwarte na start):

| Województwo | Wojewódzkie | Powiatowe (2) |
|---|---|---|
| — | **Warszawa*** (Stolica: Centrum finansowe, Centrum technologiczne, Miasto akademickie) | — |
| małopolskie | **Kraków*** (Miasto akademickie, Kurort) | Zakopane* (Kurort), Tarnów (Zagłębie przemysłowe) |
| pomorskie | **Gdańsk*** (Port) | Gdynia* (Port), Elbląg (Zagłębie przemysłowe) |
| śląskie | **Katowice*** (Zagłębie przemysłowe, Węzeł kolejowy) | Rybnik* (Zagłębie surowcowe), Gliwice (Miasto akademickie, Centrum technologiczne) |
| wielkopolskie | **Poznań*** (Węzeł kolejowy, Agrocentrum) | Konin* (Miasto energetyczne), Leszno (Agrocentrum) |
| dolnośląskie | **Wrocław** (Centrum technologiczne, Miasto akademickie) | Legnica* (Zagłębie surowcowe: miedź; otwarte, choć województwo nie), Wałbrzych (Zagłębie przemysłowe) |
| łódzkie | **Łódź** (Zagłębie przemysłowe, Miasto akademickie) | Bełchatów* (Miasto energetyczne, Zagłębie surowcowe), Skierniewice (Agrocentrum) |

  Legnica i Bełchatów są otwarte na start, bo kopalnia i elektrownia są tam od początku gry. Ich wojewódzkie (Wrocław, Łódź) otwierają się później (H6), więc na start mają połączenia bezpośrednio z Poznaniem (Legnica) i Warszawą (Bełchatów).
- **DE:** Berlin (Stolica); Hamburg (Port), München (Centrum technologiczne, Kurort), Köln, Frankfurt (Centrum finansowe jako wyjątek poza Stolicą), Stuttgart (Zagłębie przemysłowe), Leipzig; powiatowe: Bremerhaven, Kiel, Ingolstadt, Garmisch-Partenkirchen, Leverkusen, Bonn, Darmstadt, Offenbach, Wolfsburg, Heilbronn, Halle, Chemnitz. **US:** Washington (Stolica); New York (Centrum finansowe jako wyjątek), Los Angeles, Chicago, Houston (Miasto energetyczne), Seattle, Boston; po 2 powiatowe w regionie. **CZ:** Praha (Stolica); Brno, Ostrava, Plzeň, Olomouc, Liberec, Hradec Králové; powiatowe: Zlín, Jihlava, Karviná, Opava, Klatovy, Karlovy Vary (Kurort), Přerov, Prostějov, Jablonec, Most, Pardubice, Trutnov. Tagi i miasta otwarte na start dla DE, US i CZ dobiera chat kodu według tych samych zasad (1 + 4 + 6) i wpisuje do raportu.
- **Migracja zapisu:** stary `city` staje się Stolicą (budżet, burmistrz, polityka jako pierwsza z 2, wybory, darowizny, festyn, `cityInvestment`). Pozostałe miasta tworzy pierwszy kwartał po wczytaniu.

### Otwieranie miast i połączeń (C2)

- **Połączenia:** graf dróg i kolei między miastami (`CITY_LINKS`: Stolica z każdym wojewódzkim, wojewódzkie z sąsiednimi, powiatowe ze swoim wojewódzkim). Na start istnieją połączenia między otwartymi miastami.
- **Ministerstwo Infrastruktury** (0.19.1a P5a) dostaje typy projektów `road_link` i `rail_link` (odcinki jak autostrada, przetargi i PPP jak dziś). Projekt otwiera połączenie, a miasto otwiera się, gdy ma połączenie z otwartym miastem i spełnia jeden warunek:
  - ludność kraju wzrosła o ≥ 2% od startu (dla wojewódzkiego) albo województwo ma ≥ 2 lata (dla powiatowego),
  - albo zdarzenie lokalne „odkrycie złoża” (C6).
- **Tempo:** najwyżej 1 nowe miasto na rok, wszystkie 19 w latach 10–15 (plan MI ma wtedy wagę połączeń). Otwarcie to wpis w Gazecie i mail OBSER. Nowe miasto przejmuje ludność z prowincji (nie z innych miast).

### Tagi specjalizacji (C3, M4)

10 tagów; miasto ma **1–3 tagi** (Stolica do 3, wojewódzkie do 2, powiatowe 1–2; H3). Skutki działają przez siedziby i oddziały (od 0.19.2b) oraz przez warunki miasta (już w 0.19.2a). **Zasada średniej zero:** skutki dla marż sumują się do zera po wszystkich miastach ważonych aktywnością.

| Tag | Skutek | Ograniczenie |
|---|---|---|
| Zagłębie surowcowe | wydobycie −3% kosztów, zanieczyszczenie +10 (M12) | może powstać po odkryciu złoża |
| Zagłębie przemysłowe | praca w kat. 1–2 −2% kosztów, zanieczyszczenie +4 | — |
| Węzeł kolejowy | fracht lądowy −5% dla spółek z siedzibą | — |
| Port | fracht morski −5%, import przez port, zanieczyszczenie −5 (M12) | tylko nad morzem |
| Miasto akademickie | Nauka i specjaliści +, Badania i Technologia +1% wzrostu | ≥ 1 uczelnia |
| Kurort | Turystyka +, **zakaz brudnego przemysłu** (brak oddziałów emitentów > średniej) | — |
| Centrum finansowe | Finanse i Bankowość +, siedziby spółek zagranicznych | tylko Stolica (wyjątki: Frankfurt, New York) |
| Agrocentrum | Rolnictwo i Żywność −2% kosztów | — |
| Centrum technologiczne | Technologia i Gaming +1% wzrostu, łącza (0.19.2b) tańsze | — |
| Miasto energetyczne | elektrownie z siedzibą: prąd tańszy na miejscu −3% dla spółek z siedzibą, zanieczyszczenie +3 (węgiel) albo 0 (OZE, atom) | — |

**Zmiana tagu:** odkrycie złoża dodaje „Zagłębie surowcowe”, budowa elektrowni w mieście może dodać „Miasto energetyczne”, a uczelnia (megaprojekt kampus) „Miasto akademickie”. Najwyżej 1 zmiana tagu na miasto na 5 lat.

### Polityki miejskie i wybory samorządowe (C4, M5)

| Polityka | Skutek | Partie, które ją lubią |
|---|---|---|
| Infrastruktura (jest) | przetargi z dotacją miasta, infrastruktura +0,05 na rok | centrum, technokraci |
| Biznes (jest) | podatek miejski −1 pp, wsparcie firm | liberałowie, libertarianie |
| Spółki miejskie (jest) | więcej pieniędzy i debiutów spółek miejskich | komuniści, socjaldemokraci |
| Strefa czystego powietrza | zanieczyszczenie miasta −5, produkcja kat. 1–2 w mieście +2% kosztów | Zieloni, socjaldemokraci |
| Budownictwo mieszkaniowe | popyt Budowlany i REIT mieszkania w mieście +, atrakcyjność +3 | populiści, centrum |
| Przyciąganie inwestorów | oddziały w mieście −30% kosztu otwarcia (0.19.2b), siedziby zagranicznych spółek + | liberałowie, technokraci |
| Bezpieczeństwo | policja miejska +1 poziom w mieście, korupcja lokalna −, budżet miasta −5% | centrum, populiści |
| Turystyka i kultura | Turystyka i hotele +, festyn w każdym mieście z tą polityką | populiści, Zieloni |

- **Wybory samorządowe** we wszystkich otwartych miastach naraz, w połowie kadencji Sejmu (8 kw. po wyborach do Sejmu). Kandydaci pochodzą z 6 partii na scenie (do 3 w mieście, wylosowanych z wagą poparcia). Poparcie w mieście = poparcie krajowe ± odchylenie miasta (klasy, Gini, poziom życia, zanieczyszczenie dla Zielonych). Zwycięzca wybiera 2 polityki: pierwszą ze swojego programu, drugą według stanu miasta (np. zanieczyszczenie > 60 → strefa czystego powietrza).
- **Kampania:** jak dziś (`startElectionCampaign`), ale w każdym mieście. Gracz wspiera kandydata darowizną (limit dzisiejszy na miasto, łącznie najwyżej 1% aktywów funduszu na wybory lokalne). Wynik daje przychylność miasta (przetargi miejskie +5% oceny oferty spółek gracza przez kadencję).
- **Ogólny klimat:** wynik wyborów lokalnych to sondaż dla Sejmu (partia wygrywająca ≥ 50% miast ma +1 pp w wyborach do Sejmu).

### Migracja wewnętrzna (C5)

- Raz na kwartał, **≤ 1% ludności miasta**, z miast o niższej atrakcyjności do wyższych (najwyżej 3 największe przepływy na kwartał w dzienniku). Atrakcyjność miasta = 0,3 × płace (indeks kraju × tag) + 0,25 × poziom życia miasta + 0,2 × (100 − zanieczyszczenie miasta) + 0,15 × mieszkania (polityka, REIT mieszkania) + 0,1 × bezpieczeństwo miasta.
- Migracja kraju (`advanceMigration`) rozkłada się na miasta według atrakcyjności (imigranci trafiają do klasy biednej miasta), a fala emigracji zabiera najpierw z miast o najniższej atrakcyjności.
- Skutek: zmiana ludności miasta, jego klas (napływ do klas średnich w wojewódzkich) i popytu lokalnego (0.19.2b: mieszkania, galerie).

### Zdarzenia lokalne (C6)

8 typów z istniejącego silnika zdarzeń, z celem „miasto”: awaria sieci przesyłowej, odkrycie złoża, targi branżowe, powódź, nowa inwestycja zagraniczna, epidemia lokalna, strajk w zakładzie miejskim, festiwal. **Limit:** ≤ 1 zdarzenie na miasto na rok, ≤ 2 na kwartał w kraju. Skutki lokalne (ludność, budżet, popyt, zanieczyszczenie, tag) i dla spółek z siedzibą w mieście (od 0.19.2b; w 0.19.2a dla sektorów miasta według tagu). Mail tylko wtedy, gdy gracz ma spółkę z siedzibą w mieście albo darował miastu pieniądze.

### Infrastruktura, policja i poziom życia miasta (C7)

- **Infrastruktura miasta 0–100** (drogi, kolej, energia; łącza od 0.19.2b). Start: Stolica 70, wojewódzkie 55–65, powiatowe 40–55. Rośnie z budżetu MI dzielonego na miasta (H8: 30% utrzymania MI według ludności i potrzeb) i z polityki „Infrastruktura”, a spada z zużycia (jak dziś przepustowość kraju). Wzrost ludności miasta zależy od infrastruktury (dzisiejszy wzór `runCityEconomy`).
- **Policja:** budżet policji z MOiB dzielony na miasta według ludności i korupcji lokalnej. Bezpieczeństwo miasta = bezpieczeństwo kraju ± odchylenie (policja miasta, polityka „Bezpieczeństwo”, zdarzenia).
- **Poziom życia na miasto:** te same 5 czynników co kraj (`getLifeFactors` po 0.19.1b), liczone jako odchylenie miasta od kraju (zanieczyszczenie, infrastruktura, bezpieczeństwo, uczelnie i szpitale, płace). Średnia ważona ludnością miast i prowincji = wartość kraju, więc wybory i migracja kraju się nie przesuwają.
- **Megaprojekty** zostają w 0.19.2a bez zmian. Projektami miejskimi stają się w 0.19.2c (D1–D3).

## Części 0.19.2a

| Część | Zakres | Test i bramka |
|---|---|---|
| **C0** | **Baza:** seria 24 × 6,5 roku i 10 × 20 lat na `zmiany-AI` po 0.19.1b; sonda `cities` (pomiar `city` dziś: budżet, ludność, przetargi miasta, darowizny) | raport `raporty/diagnoza_miasta_0.19.2a.md`; liczby bazowe |
| **C1** | `cities.js`, `cities_data.js` (PL pełna lista, DE, US, CZ), szczeble, udziały ludności, prowincja, ekonomia miasta (wzór `runCityEconomy` w skali gry), migracja `city` → Stolica | testy: na start 11 otwartych miast w PL; suma `residents` miast + prowincja = kraj; wpływy do skarbu z podatku obywateli ±5% od C0; stary zapis: Stolica ma budżet, burmistrza i darowizny ze starego `city`; ekonomia Stolicy ±5% od C0 |
| **C2** | `CITY_LINKS`, projekty `road_link` i `rail_link` w planie MI, warunki otwarcia, tempo | testy: miasto bez połączenia się nie otwiera; ≤ 1 otwarcie na rok; seria 20 lat: wszystkie 19 otwarte w latach 10–15 w ≥ 80% gier; budżet MI bez ujemnego salda |
| **C3** | 10 tagów, 1–3 na miasto, skutki ze średnią zero, zmiana tagu | testy: średnia skutków marż ważona aktywnością 0 ± 0,05 pp; Kurort blokuje emitentów; zmiana tagu ≤ 1 na 5 lat |
| **C4** | 8 polityk (2 na miasto), wybory samorządowe z partiami, kampania w miastach, przychylność miasta, sondaż dla Sejmu | testy: zwycięzca bierze pierwszą politykę z programu; wybory 8 kw. po Sejmie; limit darowizn 1% aktywów; seria: wybory do Sejmu ±3 pp od C0 |
| **C5** | Migracja wewnętrzna i rozkład migracji kraju | testy: ≤ 1% ludności miasta na kwartał; suma przepływów = migracja kraju; seria 20 lat: udział Stolicy i wojewódzkich rośnie o 1–4 pp |
| **C6** | 8 zdarzeń lokalnych z limitami | testy: ≤ 1 na miasto na rok, ≤ 2 na kwartał; odkrycie złoża dodaje tag i może otworzyć miasto |
| **C7** | Infrastruktura 0–100, budżet MI i policji na miasta, bezpieczeństwo i poziom życia miasta | testy: średnia ważona poziomu życia miast i prowincji = kraj ± 0,1; budżety MI i MOiB bez zmian sumy; seria: GIG ±0,3 pp, marże 0 ± 0,3 pp |
| **C8** | UI według makiet 47–50 (mapa kraju, karta miasta zamiast `openCityInvestmentModal`, wybory lokalne, zdarzenia i migracja), mapa szlaków z listą miast (makieta 16), komórka „Wkład w Miasto” w podsumowaniu dekady (makieta 23), Akademia (miasta, tagi, wybory lokalne), zapis v30, kontrola `raporty/kontrola_0.19.2a.md`, wiersz w mapie | bramki niżej |

**Kolejność:** C0 → C1 → C2 → C3 → C4 → C5 → C6 → C7 → C8. Commit po każdej części.

**Pliki:** `cities.js` i `cities_data.js` (nowe), `state.js` (burmistrz, wybory, przetargi miasta, megaprojekty z miastem), `player.js` (`city` → Stolica), `core.js` (migracja, poparcie lokalne, sondaż), `ministries.js` (budżet MI i MOiB na miasta, `road_link`, `rail_link`), `infrastructure.js` (typy połączeń), `events.js` (zdarzenia lokalne), `energy.js` (poziom życia miasta), `ui.js`, `countries_ui.js` (mapa szlaków), `chains_ui.js`, `style.css`, `learning.js`, `main.js` (v30), `index.html`, `img/` (ikony tagów), `tests/tests.js`, `tests/przebiegi.html` (sonda `cities`).

**Zapis v30:** `cities` (stan 19 miast: ok. 30 pól na miasto), `cityLinks`, `localElection`, zdarzenia lokalne. `city` i `cityInvestment` zostają jako widok Stolicy (kompatybilność kodu). Szacunek: +6–10 KB zapisu (H10).

**Czas kroku:** 19 miast × kilka liczb na kwartał, migracja i poparcie O(miast²) przy 19 miastach < 1 ms, zdarzenia < 1 ms. Razem ≤ 3 ms/kw.

## Bramki kontroli 0.19.2a (C8)

| Kryterium | Widełki |
|---|---|
| GIG 20 lat | 10–13% i ±0,3 pp od C0 |
| Marże | 0 ± 0,3 pp; skutki tagów średnio 0 ± 0,05 pp |
| Wybory do Sejmu | udział kwartałów u władzy ±3 pp od C0 |
| Otwieranie | 19 miast w latach 10–15 w ≥ 80% gier; ≤ 1 na rok |
| Migracja | ≤ 1% ludności miasta na kwartał; suma = kraj |
| Poziom życia | średnia ważona miast i prowincji = kraj ± 0,1 |
| Komunikaty | ≤ 2 zdarzenia lokalne na kwartał; łącznie z polityką ≤ 3 maile na kwartał (limit z 0.19.1a) |
| Czas kroku | 6,5 roku ≤ 900 ms/kw.; wzrost ≤ 20 ms w obu seriach |
| Zapis | v29 → v30 bez błędów; rozmiar + ≤ 5% |
| Błędy | 0 w 34 grach |

---

# 0.19.2b Gospodarka miast

Startuje po kontroli 0.19.2a i scaleniu jej do `zmiany-AI`.

## Model

- **Siedziby (B1):** każda krajowa spółka ma `stock.hq` (miasto). Przydział na start według sektora i tagu (wydobycie do Zagłębia surowcowego, elektrownie do Miasta energetycznego, Finanse i spółki zagraniczne do Stolicy, córki do wojewódzkich), spółki miejskie do swoich miast. Siedziba nie zmienia się sama (przeniesienie to decyzja zarządu: koszt 2% przychodu, raz na 5 lat).
- **Oddziały (B1, M10):** każda spółka ma 1 siedzibę i limit oddziałów **w całym kraju** według poziomu rozwoju: mała (giełdy wejścia i najniższe poziomy) 1, średnia (Srebrna, Złota) 3, duża (Platynowa i elitarne) 6. W jednym mieście najwyżej 1 oddział tej samej spółki. Miasto nie ma sztywnego limitu, ogranicza je pojemność (B2). Spadek poziomu nie zamyka oddziałów, tylko blokuje nowe. Koszt otwarcia 3–5% rocznego przychodu, utrzymanie 0,5% na kwartał. Oddział daje aktywność podsektora +3–6% (przychód) i skutki tagu miasta, ale zajmuje pojemność miasta. Boty otwierają oddziały według oceny „zysk z tagu i popytu / koszt” (wzór PR2 z 0.19.3), z polityką „Przyciąganie inwestorów” −30% kosztu.
- **Pojemność miasta (B2, M11) = punkty infrastruktury.** Start: Stolica 100, wojewódzkie 60, powiatowe 25 (H19); pula rośnie ze „stanem infrastruktury” 0–100 (C7: ±0,3 punktu na każdy punkt ponad 50) i z inwestycjami. Zajęcie: siedziba 0,4 (miejsce w biurowcu), oddział 0,2, zakład produkcyjny 3, magazyn 2, galeria 3, szpital i uczelnia 2, osiedle mieszkaniowe 1 na 2% mieszkańców miasta. Na starcie wykorzystanie 60–80% we wszystkich miastach (kalibracja G0). Przekroczenie: płace w mieście +2% na każde 10% ponad pojemność, podatek miejski +0,5 pp, zanieczyszczenie +3, zadowolenie −5.
- **Kategorie dóbr 0–4 (B3, widok na klasy z 0.18, bez zmiany grafu):** 0 = **usługi lokalne** (bezpieczeństwo z policji, komunalne ze spółek miejskich, opieka ze szpitali): wskaźnik pokrycia potrzeb miasta 0–100%, bez magazynu, wpływa na poziom życia miasta; 1–2 = M i P, produkcja głównie w powiatowych (skutki tagów); 3 = Z i K, sprzedaż przez powierzchnię handlową (B4); 4 = L, popyt skupiony w Stolicy i wojewódzkich (udział klas zamożnych), a produkcja zaawansowanej kat. 4 (technologia, farmacja) wymaga indeksu nauki miasta siedziby ≥ 50 (indeks z 0.19.1b na miasto).
- **Galerie jako ogniwo dystrybucji (B4):** w każdym mieście 60% konsumpcji dóbr Z realizuje się przez powierzchnię handlową: galerie (REIT `retail`, na giełdach prywatnych także prywatne i miejskie), sieci handlowe (Usługi) i e-commerce (udział rośnie z łączami). Brak powierzchni (pokrycie < 80%) obniża sprzedaż dóbr Z w mieście proporcjonalnie i daje popyt na budowę galerii (przetarg miasta). Kalibracja: na starcie pokrycie 100% w otwartych miastach, więc wynik spółek bez zmian.
- **REIT z najmu (B5, U8 z 2026-11-13):** czynsz REIT `health`, `office`, `residential` i `retail` zależy od popytu w miastach, gdzie są ich budynki: szpitale wynajmowane miastu i państwu (z budżetu Ministerstwa Zdrowia), biura spółkom z siedzibą i oddziałami, mieszkania według ludności i klas, galerie według konsumpcji Z. Cel: CAGR REIT `health` w 20 latach ≥ 4% (dziś 1,0%), pozostałe typy ±1 pp od bazy. Hotele (`hospitality`) dostają popyt z Turystyki w 0.19.3.
- **Indeksy zdrowia i nauki na miasto (B6):** indeksy z 0.19.1b liczone też na miasto, ze średnią ważoną równą krajowi. **Nie wszystkie miasta mają uczelnię (M9):** na start mają ją Warszawa, Kraków i Gdańsk, a Wrocław, Łódź i Gliwice wnoszą swoją po otwarciu. Istniejące instytuty i szpitale (spis w 0.19.2c, D7) dostają miasto. Budowa nowych uczelni i szpitali to 0.19.2c. Bonus uczelni dostają spółki **z tego samego miasta** (siedziba 100%, oddział 50%, jak D3), zamiast sąsiadów z tabeli giełdowej (H21).
- **Prąd miast (B7):** udział domowy popytu (`householdShare` w `getEnergyDemand`) dzielony na miasta według ludności i klas, a oddziały dokładają popyt przemysłowy miasta. Blackout może być lokalny (miasto bez elektrowni i z pojemnością sieci < popytu). Tag „Miasto energetyczne” obniża cenę prądu na miejscu.
- **Łącza (B7, P5a):** typ infrastruktury miasta `broadband` (zamawia MI albo miasto, przetarg dla Telekomunikacji i Budowlanego), podnosi wskaźnik „informacja” poziomu życia miasta i udział e-commerce w B4. Popyt na usługi cyfrowe z łączy liczy dopiero 0.19.3.

## Części 0.19.2b

| Część | Zakres | Test i bramka |
|---|---|---|
| **G0** | Baza po 0.19.2a; sonda REIT (CAGR typów), sprzedaż dóbr Z, popyt prądu | raport `raporty/diagnoza_gospodarka_miast_0.19.2b.md` |
| **G1** | Siedziby i oddziały, decyzje botów, karta spółki | testy: każda krajowa spółka ma siedzibę; limit oddziałów 1 / 3 / 6 według poziomu i ≤ 1 w mieście; spadek poziomu nie zamyka oddziałów; Kurort bez emitentów; seria 20 lat: 20–40% spółek ma ≥ 1 oddział, marże 0 ± 0,3 pp |
| **G2** | Punkty infrastruktury (M11) jako pojemność i skutki przekroczenia | testy: zajęte + wolne = pula; na starcie 60–80%; przekroczenie podnosi płace i zanieczyszczenie; seria: ≤ 3 miasta ponad pojemność w 80% kwartałów |
| **G2a** | **Zanieczyszczenie na miasto (M12):** poziom miasta z emisji siedzib i oddziałów (jak `POLLUTION_RULES`, z pamięcią 0,9), ludności i tagów; wartość kraju = średnia ważona mieszkańcami (miasta + prowincja). Norma kraju i jej wzrost (`getPollutionNormFactor`) zostają tylko jako tło dla prowincji. Miasto wybiera politykę (Strefa czystego powietrza z C4), a UEiE, opłaty, limity i presja ekologiczna czytają poziomy miast (presja rośnie od miast ≥ 60, ważona mieszkańcami). Modyfikatory tagów są na starcie skalibrowane tak, żeby kraj = 40 | testy: średnia ważona = kraj ± 0,5; start 40 ± 0,5; zanieczyszczone miasto obniża poziom życia tylko u siebie; seria 20 lat: poziom kraju w granicach bazy ± 5, Zieloni i wybory ± 2 pp |
| **G3** | Kategorie dóbr 0–4 na mapie, pokrycie usług lokalnych, wymóg nauki dla kat. 4 | testy: pokrycie 0–100%; spółka kat. 4 w mieście z nauką < 50 nie rozwija zaawansowanej produkcji; marże Technologii i Farmacji ±1 pp |
| **G4** | Galerie jako ogniwo dystrybucji | testy: na starcie pokrycie 100% i wynik bez zmian; pokrycie 70% obniża sprzedaż Z w mieście o ok. 12%; seria: GIG ±0,3 pp |
| **G5** | REIT z najmu | seria 20 lat: CAGR `health` ≥ 4%; pozostałe typy ±1 pp od G0 |
| **G6** | Indeksy zdrowia i nauki na miasto, przypisanie istniejących uczelni, instytutów i szpitali | testy: na start 3 miasta z uczelnią, ≤ 1 na miasto; średnia ważona indeksów miast = kraj ± 0,5 |
| **G7** | Prąd miast, lokalny blackout, łącza `broadband` | testy: suma popytu miast + prowincji + przemysłu = popyt kraju; blackout lokalny tylko przy warunku; łącza podnoszą informację miasta |
| **G8** | UI (makiety 51–53), Akademia, zapis v31, kontrola `raporty/kontrola_0.19.2b.md`, wiersz w mapie | bramki: GIG 20 lat 10–13% i ±0,3 pp od G0; marże 0 ± 0,3 pp; czas kroku 6,5 roku ≤ 900 ms/kw. i wzrost ≤ 20 ms; zapis + ≤ 5%; 0 błędów |

**Pliki:** `cities.js` (pojemność, kategorie, pokrycie), `companies.js` (siedziby, oddziały, decyzje botów), `chains.js` i `goods.js` (dystrybucja przez powierzchnię handlową, popyt kat. 4), `reits.js` (najem), `energy.js` (prąd miast), `infrastructure.js` i `ministries.js` (`broadband`), `state.js` (przetargi miasta: galerie), `ui.js`, `style.css`, `learning.js`, `main.js` (v31), `tests/`.

**Zapis v31:** `stock.hq`, `stock.branches[]`, `cities[id].capacity`, `coverage`, `retailArea`, `broadband`. Migracja: siedziby z reguły startowej przy pierwszym kwartale.

**Czas kroku:** oddziały to do 6 na spółkę (większość ma 0–3); agregaty miast liczone raz na kwartał (pętla po spółkach jedna), REIT z pamięcią na kwartał. Szacunek 3–6 ms/kw. Ryzyko w G1 i G4: przy przekroczeniu budżetu agregaty przez pamięć podręczną jak `clearEmissionCache`.

---

# 0.19.2c Projekty i eventy miejskie

Startuje po kontroli 0.19.2b i scaleniu jej do `zmiany-AI`, bo bonusy „tylko dla spółek z miasta” wymagają siedzib i oddziałów z G1.

## Stan w kodzie (sprawdzone 2026-11-24)

| Mechanika | Jak działa dziś | Co zmieniamy |
|---|---|---|
| Megaprojekty | `MEGA_PROJECTS` (`state.js:705`): 9 pozycji, każda raz na grę (`isMegaProjectTaken`), najwyżej 2 aktywne, losowane z szansą 20% na kwartał | 7 staje się miejskimi i powtarzalnymi z limitem; elektrownia jądrowa i morska farma wiatrowa zostają krajowe |
| Projekty czasowe | `TIMED_PROJECT_TEMPLATES` (`state.js:717`): igrzyska akademickie, szczyt klimatyczny, festiwal technologii, remont dworca, Stolica Kultury, wały | wszystkie 6 staje się imprezami albo projektami konkretnego miasta |
| Kto dostaje bonus | **Uczestnicy konsorcjum i wykonawca** według wkładu (`completeProject`); sektor decyduje tylko o doborze uczestników | spółki z siedzibą albo oddziałem w mieście (M7) |
| Czas bonusu | megaprojekt **na stałe** (`until: null`), czasowy do 20 kw. | wszystkie nowe bonusy czasowe (H13); stare z zapisu zostają bez zmian |
| Pieniądze | konsorcjum i wykonawca płacą, wykonawca ma marżę 8%, obligacje projektu | dochodzi miasto, państwo i opłata z obiektu (H16) |
| Spółki z projektów | szpital, kampus, centrum wystawiennicze → spółki państwowe SZK, KTE, CWE (raz na grę) | pierwszy obiekt danego typu dalej tworzy spółkę, kolejne powiększają ją (aktywa i przychód), więc nie przybywa spółek |
| Lotnisko, port, kolej, autostrada | `INFRA_TYPES` (`infrastructure.js:10`), limity **krajowe**: lotnisko 2, port 3, magistrala 4, autostrada 6. Pierwsze lotnisko odblokowuje bilety (`isAirportBuilt`) | lotnisko przechodzi na miasta (D4), reszta krajowa |

## Model

### Katalog projektów miejskich (D1, M7, M8)

`CITY_PROJECTS` zastępuje miejską część `MEGA_PROJECTS`. Limit liczy się na miasto, chyba że napisano inaczej. Kolumna „Źródło”: **U** = użytkownik, **K** = jest w kodzie, **P** = propozycja planowania.

| Projekt | Źródło | Limit | Warunek | Skutek w mieście i dla spółek z miasta |
|---|---|---|---|---|
| Lotnisko | U, K | 1 na miasto, **Stolica 2** | wojewódzkie i Stolica od razu, powiatowe od infrastruktury 60 | Turystyka, Lotnictwo; przepustowość lotnicza kraju (D4) |
| Dworzec kolejowy | U, K | **najwyżej 4**; kolejny dopiero, gdy miasto ma połączenie kolejowe i ludność rośnie | połączenie `rail_link` | transport lądowy, atrakcyjność; remont (dziś projekt czasowy) podnosi poziom dworca |
| **Port kosmiczny** | U | **najwyżej 3 na kraj**, 1 na miasto | dopiero po eurece „Loty kosmiczne” z Nauki 2 (do tego czasu ukryty) | Przemysł lotniczy, Technologia, Obronność |
| Stadion | U, K | 1; Stadion Narodowy 1 na kraj (Stolica) | wojewódzkie i Stolica; powiatowe mały | Turystyka, Media, Usługi; wymagany do imprez |
| **Wieżowiec** | U | Stolica 10, wojewódzkie 4, powiatowe 1 | popyt na biura (obłożenie REIT biur ≥ 90%) | Finanse, Nieruchomości; powierzchnia biur, pojemność miasta + |
| **Obwodnica miejska** | U | 1, Stolica 2 | infrastruktura ≥ 40 | transport lądowy, zanieczyszczenie −3, pojemność + |
| Metro | K | 3 linie; Stolica i wojewódzkie powyżej 4% ludności kraju | infrastruktura ≥ 65 | Transport, Nieruchomości, zanieczyszczenie −2 za linię |
| Most | K | 2 | miasto z rzeką (pole w danych) | Transport, Budowlany; pojemność + |
| Centrum badawcze | K | 1 | uczelnia albo instytut w mieście | Badania, Medycyna, Technologia; indeks nauki |
| Kampus technologiczny | K | 1 | tag akademicki albo technologiczny | Technologia, Gaming; może dodać tag akademicki |
| Centrum wystawiennicze | K | 1, Stolica 2 | wojewódzkie i Stolica | Usługi, Media; targi |
| Szpital (3 poziomy) | U, K | D7 | D7 | Medycyna, pokrycie opieki |
| Tramwaj | P | 1 sieć, 3 etapy | wojewódzkie i Stolica | Usługi, zanieczyszczenie −2 |
| Strefa ekonomiczna | P | 1 | zagłębie przemysłowe albo połączenie z dwoma miastami | oddziały kat. 1–2 tańsze o 20%, zanieczyszczenie +3 |
| Spalarnia odpadów | P | 1 | wojewódzkie i Stolica | pokrycie usług komunalnych, trochę prądu, sprzeciw mieszkańców (poparcie burmistrza −3) |
| Hala widowiskowo-sportowa | P | 1 | każde | Media, Turystyka; zamiast stadionu przy mniejszych imprezach |
| Filharmonia albo opera | P | 1 | wojewódzkie i Stolica | atrakcyjność, Media |
| Wały przeciwpowodziowe | K | 1, odnawiane co 10 lat | miasto z rzeką | powódź (C6) ma skutki o 70% mniejsze |

Projekt pojawia się z potrzeby (pojemność, pokrycie, popyt, polityka miasta), a nie z losowania jednej pozycji. Najwyżej 1 projekt w budowie na powiatowe, 2 na wojewódzkie, 3 w Stolicy i **8 w kraju**.

### Kto zamawia i kto płaci (D2, przejęte z PR5)

- **Miasto** (budżet, obligacje komunalne), **państwo** (ministerstwo właściwe: Infrastruktury, Zdrowia, Nauki, Obrony i Bezpieczeństwa), **spółka albo konsorcjum** i **Grupa Naukowa** (D8). Finansowanie może być łączone, np. 40% miasto, 40% państwo, 20% konsorcjum. Dzisiejsze konsorcja z udziałem spółki gracza i obligacje projektów zostają.
- **Opłata z obiektu (H16):** uczestnik konsorcjum bez siedziby i oddziału w mieście dostaje 4–6% wkładu rocznie przez 20 kw. z przychodu obiektu. Uczestnik z miasta może mieć opłatę albo bonus, nie oba.
- Miasto bez pieniędzy odkłada projekt. Dług miasta najwyżej 2 × roczny budżet.

### Bonusy tylko dla spółek z miasta (D3, M7)

- **Siedziba** w mieście i pasujący sektor: 100% bonusu. **Oddział:** 50%. Inne spółki: 0.
- **Wyjątki (stąd „większość” projektów):** lotnisko zwiększa też przepustowość kraju, port kosmiczny i Stadion Narodowy mają 30% bonusu krajowego, a wielkie imprezy mają skutek dla kraju opisany w D6.
- **Granice (H13):** bonus trwa 20 kw., suma na spółkę najwyżej +0,6 pp wzrostu na kwartał i +5% wyceny, a kolejny obiekt tego samego typu w mieście daje 60% poprzedniego. Suma bonusów na rynku ma być taka jak w bazie D0 (±10%), bo dzisiejsze megaprojekty już są wliczone w GIG.

### Lotniska w miastach (D4)

Przyrost przepustowości lotniczej kraju zostaje łącznie 0,30, ale dzieli się na 20 lotnisk: pierwsze w kraju 0,10, pozostałe według szczebla i ludności. Warunek biletów (`isAirportBuilt`) bez zmian: wystarcza pierwsze lotnisko w kraju. Przy wczytaniu starego zapisu gotowe lotniska przypisujemy kolejno do Stolicy i największego wojewódzkiego, a osiągnięta przepustowość nie spada.

### Imprezy miejskie (D5) i wielkie imprezy łączone (D6)

- **Miejskie:** festiwal technologii, szczyt klimatyczny, Stolica Kultury, igrzyska akademickie, targi branżowe, maraton, regaty (Port), konkurs skoków (Kurort). Każde miasto może się zgłosić, jeśli ma wymagany obiekt. Najwyżej 1 na miasto na 2 lata i 2 na kwartał w kraju; mieszczą się w limicie zdarzeń lokalnych z C6. Skutek: Turystyka i Usługi w mieście na 2 kw., budżet miasta ±.
- **Łączone** (kilka miast i kilka obiektów, propozycje planowania poza igrzyskami):

| Impreza | Wymagane | Gospodarze |
|---|---|---|
| **Igrzyska letnie** (U) | Stadion, hala, lotnisko, 2 dworce, 2 wieżowce albo hotele | miasto główne + do 2 współgospodarzy |
| **Igrzyska zimowe** | Kurort, hala, lotnisko w województwie, dworzec | Kurort + wojewódzkie |
| **Mistrzostwa kontynentu w piłce** | 4 stadiony, lotniska w 3 miastach, obwodnice | 4–6 miast |
| **Wystawa światowa** | centrum wystawiennicze, lotnisko, metro albo tramwaj, wieżowiec | 1 miasto |

- **Przebieg:** (1) **kandydatura** miasta i państwa; (2) **wybór** w konkurencji z miastami kraju i krajami obcymi (koniunktura i nastawienie krajów z 0.19.1a A8); (3) **budowa** brakujących obiektów w 12–16 kw., z pierwszeństwem w limicie projektów; (4) **impreza** (2 kw.): Turystyka, Media, Usługi i hotele w miastach gospodarzach, mniejszy impuls w kraju; (5) **dziedzictwo:** obiekty zostają, ale mają utrzymanie. Za duży stadion w małym mieście przez lata obciąża budżet.
- **Niepowodzenie:** brak obiektu w terminie to odebranie imprezy, strata wydanych pieniędzy, poparcie rządu i burmistrza −5 i wejście miasta w dług. Gracz może wspierać kandydaturę (lobbing, konsorcjum, obligacje) albo na tym stracić.
- **Limit:** 1 wielka impreza naraz, co najmniej 6 lat przerwy, zwykle 2–3 w grze 20-letniej.

### Szpitale i uczelnie jako obiekty (D7, M9)

- **Szpitale: sprawdzone, są potrzebne nowe.** Dziś szpital występuje w pięciu niepowiązanych postaciach: spółka Sanitas (`companies.js:1726`), REIT zdrowia (`companies.js:2096`, `reits.js:28`), inwestycja spółki Medycyny (`companies.js:2442`), spółka „Szpital Miejski” (`companies.js:5087`) i megaprojekt kliniczny → SZK (`state.js:711, 926`). Żadna nie ma łóżek, miasta ani wpływu na zdrowie obywateli. Dochodzą 3 poziomy obiektów:

| Szpital | Limit | Warunek | Finansuje |
|---|---|---|---|
| Powiatowy | 1 na powiatowe, 2 na wojewódzkie i Stolicę | — | miasto, Ministerstwo Zdrowia |
| Wojewódzki | 1 na wojewódzkie, 2 w Stolicy | infrastruktura ≥ 50 | Ministerstwo Zdrowia |
| Kliniczny | 1 na miasto z uczelnią | uczelnia w mieście | Ministerstwo Zdrowia i Nauki |

  Pokrycie opieki = łóżka / potrzeby (mieszkańcy, wyższe przy zanieczyszczeniu > 60). Wchodzi do kat. 0 (G3), indeksu zdrowia miasta (G6) i popytu na leki i sprzęt z łańcucha Zdrowie. REIT zdrowia wynajmuje budynki tym obiektom, spółki Medycyny prowadzą część z nich na zlecenie (kontrakt ministerstwa). **Start:** pokrycie 70–90%, żeby nie zmienić bazy; braki pokazują, gdzie budować.
- **Uczelnie (M9):** najwyżej 1 na miasto. Na start Warszawa, Kraków, Gdańsk (instytuty i spółka uczelniana są tam już dziś: `companies.js:1557, 1643, 1698`). Nową powołuje **państwo przez Ministerstwo Nauki**: koszt budowy i roczne utrzymanie z budżetu ministerstwa, 8–12 kw., warunek ludności i poziomu finansowania ≥ 2, najwyżej 1 nowa na 2 lata. Program partii decyduje, czy w ogóle (technokraci i socjaldemokraci chętniej). Miasto może dołożyć do 30%, a gracz i spółki mogą sponsorować wydział. Uczelnia bez finansowania (poziom 0 przez 8 kw.) traci połowę skutku.

### Grupy Naukowe (D8, M9)

- **Co to jest:** spółka zarządzająca 2–4 instytucjami (uczelnie i instytuty, np. 2 uniwersytety i instytut), także z różnych miast.
- **Powstanie:** tworzy ją Ministerstwo Nauki, gdy w kraju są ≥ 3 wolne instytucje i poziom finansowania ≥ 2. Najwyżej 4 Grupy w kraju, instytucja należy do jednej. Istniejący instytut giełdowy wchodzi tylko za zgodą akcjonariuszy (wymiana akcji albo wezwanie państwa).
- **Uczelnie zostają publiczne.** Grupa zarządza komercją: granty, licencje, umowy badawcze i spin-offy (0.19.1b B2). Przychód = suma instytucji (wzór `getInstituteQuarterlyIncome`) + 10% synergii. Skutki: indeks nauki miast Grupy +3, spin-offy 1,5 × częstsze, koszty instytucji −5%.
- **Własność:** Skarb Państwa 100% na początku. Po ≥ 8 kw. i 4 kw. zysku z rzędu rząd może sprzedać na giełdzie do 49% (liberałowie i technokraci chętniej; centrum, komuniści i socjaldemokraci rzadko). Państwo zachowuje większość. Jak przy innych spółkach Skarbu Państwa gracz potrzebuje Nepotyzmu 1 (`player.js:301`).
- **Uwaga:** boty nie handlują dziś instytutami (`ai.js:1059`), więc przy ofercie trzeba dopuścić instytucje i TFI albo Grupa będzie niepłynna.
- **Nauka 2:** Grupy są stroną umów badawczych i warunkiem eurek (`plan_nauka_2.md`).

## Części 0.19.2c

| Część | Zakres | Test i bramka |
|---|---|---|
| **D0** | **Baza:** sonda w serii 10 × 20 lat po 0.19.2b: liczba i suma bonusów z projektów, projekty ukończone, udział konsorcjów, przepustowość lotnicza, dochód instytutów | raport `raporty/diagnoza_projekty_0.19.2c.md`; suma bonusów rynkowych jako punkt odniesienia |
| **D1** | `CITY_PROJECTS` (katalog, limity, warunki), zastąpienie 7 megaprojektów, wybór z potrzeby | test tabelą limitów: żadne miasto nie przekracza limitu po 20 latach; Stolica 2 lotniska, ≤ 4 dworce; port kosmiczny niewidoczny bez eureki; nuclear i offshore bez zmian |
| **D2** | Zamawiający i finansowanie łączone, opłata z obiektu | testy: każdy projekt ma zamawiającego; uczestnik z miasta ma bonus albo opłatę, nie oba; budżety bez ujemnego salda ponad limit długu |
| **D3** | Bonusy dla spółek z miasta, czas, granice, malenie | testy: spółka spoza miasta 0, oddział 50%; suma na spółkę w granicach; suma rynkowa D0 ± 10%; stary bonus z zapisu zostaje |
| **D4** | Lotniska w miastach | testy: górna granica przepustowości lotniczej nadal 1,30; pierwsze lotnisko odblokowuje bilety; migracja gotowych lotnisk bez spadku przepustowości |
| **D5** | Imprezy miejskie (8) | testy: wymagany obiekt; ≤ 1 na miasto na 2 lata; limit z C6 zachowany |
| **D6** | Wielkie imprezy łączone (4) | testy: fazy, współgospodarze, termin, niepowodzenie; 1 naraz i ≥ 6 lat przerwy; seria: 2–3 na 20 lat, niepowodzenie 15–35% |
| **D7** | Szpitale (3 poziomy), uczelnie z finansowaniem państwa | testy: limity; nowa uczelnia ≤ 1 na 2 lata; start pokrycia opieki 70–90%; suma wydatków Ministerstw Zdrowia i Nauki w granicach budżetu |
| **D8** | Grupy Naukowe: powstanie, dochód, skutki, oferta akcji | testy: ≥ 3 instytucje, ≤ 4 Grupy; państwo ≥ 51%; instytucja w jednej Grupie; w serii 1–3 Grupy po 20 latach |
| **D9** | UI (makiety 54–57), Akademia, zapis v32, kontrola `raporty/kontrola_0.19.2c.md`, wiersz w mapie | bramki niżej |

**Pliki:** `cities.js`, `cities_data.js` (rzeka, limity), `state.js` (projekty, konsorcja, bonusy, oferty czasowe), `infrastructure.js` (lotniska), `ministries.js` (zamawiający, uczelnie, Grupy), `companies.js` (Grupy w modelu instytutów), `reits.js` (najem szpitali), `ai.js` (handel Grupą), `events.js`, `ui.js`, `style.css`, `learning.js`, `main.js` (v32), `tests/`.

**Zapis v32:** `cityObjects` (id, miasto, typ, poziom, stan), `specialProjects` z miastem i zamawiającym, `bigEvent`, `universities`, `hospitals`, `stock.sciGroup`. Migracja: ukończone megaprojekty jako obiekty Stolicy, trwające kończą się po staremu.

**Bramki 0.19.2c:** GIG 20 lat 10–13% i ±0,3 pp od D0; marże 0 ± 0,3 pp; suma bonusów rynkowych D0 ± 10%; czas kroku 6,5 roku ≤ 900 ms/kw., wzrost ≤ 20 ms (szacunek 2–4 ms: pętla po obiektach raz na kwartał); zapis + ≤ 5%; ≤ 3 maile na kwartał łącznie; 0 błędów.

---

# 0.19.2d Budynki i działki

Startuje po kontroli 0.19.2c i scaleniu. Źródło: lista użytkownika z 2026-11-24 (L10, L11, L17, L18).

## Model

- **Budynki (BD1):** obiekty w mieście z właścicielem: biurowiec, fabryka, magazyn, galeria, osiedle, warsztat komunalny. Biurowiec zajmuje 2 punkty i ma 5 miejsc: spółka kupuje lub wynajmuje 1/5, żeby mieć biuro (siedziba, oddział). Fabryka 3, magazyn 2. Mieszkania zajmują punkty i rosną z ludnością miasta, a zbyt mało mieszkań ogranicza migrację i podnosi czynsze. Najwyżej ok. 12 budynków na miasto jako osobne obiekty, reszta jako liczba (czas kroku i zapis).
- **Działki (BD2):** miasto ma 2–6 działek w sprzedaży (cena od stanu infrastruktury, ludności i tagu); kupują spółki, miasto, REIT i państwo. Można kupić działkę albo gotowy budynek. **Szara strefa:** działka o 20–40% taniej, ale z ryzykiem (wykrycie: kara i unieważnienie, afera burmistrza), wzór `bribePolice` i A12.
- **Przejęcia (BD3):** przejęcie i fuzja przenoszą też aktywa stałe (budynki, biura, działki); wycena przejęcia liczy je po wartości godziwej, a zbędne budynki można sprzedać.
- **Współfinansowanie infrastruktury (BD4):** spółki i konsorcja dopłacają do publicznej inwestycji, która dodaje punkty (np. +5 za drogę dojazdową), a w zamian mają pierwszeństwo do wolnych punktów przez 8 kw. i opłatę z obiektu (wzór D2). Limit: ≤ 30% kosztu z jednej spółki.
- **Spółki miejskie (BD5):** w większych miastach działają lokalnie i na OTC: Transport Miejski, Koleje Stolicy, Wodociągi, Ciepłownia, Komunalna (dziś 9 spółek, `companies.js:5077`). Część może wejść na giełdę; najpierw przez OTC, gdy K5 (0.20.2) powstanie, do tego czasu jak dziś. Lista z przypisaniem do miast w `cities_data.js`.
- **Na starcie** budynki odpowiadają dzisiejszym siedzibom i oddziałom, więc wynik spółek się nie zmienia (bramka).

## Części 0.19.2d

| Część | Zakres | Test i bramka |
|---|---|---|
| **BD0** | Baza po 0.19.2c; sonda wolnych punktów i kosztów biur | raport `raporty/diagnoza_budynki_0.19.2d.md` |
| **BD1** | Budynki, biura w biurowcach, mieszkania | testy: zajęte punkty = suma budynków; brak punktów blokuje budowę; wyniki spółek na starcie ± 0,1 pp |
| **BD2** | Działki i zakup z szarej strefy | testy: zakup przenosi własność; ryzyko i kara; seria: GIG ± 0,3 pp |
| **BD3** | Aktywa stałe przy przejęciach i fuzjach | testy: suma aktywów przed = po; cena przejęcia zawiera budynki |
| **BD4** | Współfinansowanie infrastruktury | testy: limit 30%; pierwszeństwo 8 kw.; punkty rosną po odbiorze |
| **BD5** | Spółki miejskie (lista, przypisanie, kilka debiutów) | testy: spółka działa tylko w swoim mieście; liczba spółek w granicach `LISTING_SOFT_CAP` |
| **BD6** | UI (makiety 58–60), Akademia, zapis v33, kontrola `raporty/kontrola_0.19.2d.md` | GIG 20 lat 10–13% i ±0,3 pp; marże 0 ± 0,3 pp; wzrost czasu kroku ≤ 20 ms; zapis + ≤ 5%; 0 błędów |

**Pliki:** `cities.js` i `cities_data.js`, `companies.js` (siedziby), `ma.js` (aktywa stałe), `reits.js`, `state.js` (szara strefa, przetargi), `ministries.js`, `ui.js`, `main.js` (v33), `tests/`.

---

## Granica z 0.19.3 (Usługi i projekty)

- **0.19.2c przejmuje PR5 (zamawiający) i PR6 (powtarzalne megaprojekty i pula wydarzeń)** z `plan_0.19.md`, razem z częścią PR7 dotyczącą karty projektu miejskiego.
- **W 0.19.3 zostają:** **Recykling** (niżej), PR0–PR4 (pomiar, katalog spółek, wybór botów według zwrotu, skala, wsad z grafu), PR7 dla projektów spółek, PR8 oraz Turystyka i usługi cyfrowe. 0.19.3 nie wymaga już podziału. Wsad z grafu (PR4: stal, tarcica) obejmie też obiekty z 0.19.2c.
- **Poprawki w `plan_0.19.md` (do dyrygenta):** nagłówek tabeli PR mówi „Części (w 0.19.2, po modelu miast)”, powinno być 0.19.3; do tego skreślić PR5 i PR6 oraz dopisać 0.19.2a/b/c.

- **Recykling w 0.19.3 (L1):** nowa specjalizacja Usług: spółki redukują zanieczyszczenie miast (−1 do −6 punktów na miasto, wymaga oddziału), kupują pojazdy (`trucks`) i mają wtórny surowiec (niewielka dodatkowa podaż stali, miedzi i papieru). Zarobek: opłata z budżetu miasta albo dofinansowanie z Ministerstwa Infrastruktury, sprzedaż surowca wtórnego; część spółek państwowa, część prywatna z dopłatą. Korzysta z G2a. Cena i dopłaty są decyzją miasta, żeby recykling nie był darmowym bonusem.

## Decyzje planowania (drobne)

| Nr | Decyzja | Uzasadnienie |
|---|---|---|
| H1 | Miasta tylko w kraju startowym (decyzja K1); kraje obce bez miast | silnik 0.22 i wersje krajów 0.24+ |
| H2 | 19 miast stałych (1 + 6 + 12), lista w `cities_data.js` dla PL, DE, US, CZ | czytelna mapa, stały zapis |
| H3 | Tagi: Stolica do 3, wojewódzkie do 2, powiatowe 1–2 | zmiana użytkownika „więcej niż 1”; więcej niż 3 rozmywa specjalizację |
| H4 | Dwie liczby: `residents` (udział w ludności kraju: mapa, migracja, klasy, poziom życia) i `population` (baza ekonomiczna w dzisiejszej skali, Stolica 25–45 tys., pozostałe proporcjonalnie). Rozliczenia czytają tylko `population` | migracja musi sumować się do kraju, a podatki i festyn mają zostać w dzisiejszej kalibracji |
| H5 | Budżety miast w skali gry: suma 11 miast na starcie = 3 × dzisiejszy budżet Miasta, Stolica 35% | dzisiejsze dotacje i przetargi miasta są skalibrowane; 11 miast nie może zalać przetargów |
| H6 | Legnica i Bełchatów otwarte na start bez swoich wojewódzkich | kopalnia miedzi i elektrownia istnieją od startu gry |
| H7 | Spółki miejskie przypisane do Stolicy, „EkoGdańsk” do Gdańska; nowe spółki miejskie w wojewódzkich od 0.19.2b | zgodność nazw z miastami |
| H8 | 30% utrzymania MI i budżet policji MOiB dzielone na miasta według ludności i potrzeb | suma budżetów ministerstw bez zmian |
| H9 | Wybory samorządowe wszędzie naraz, 8 kw. po Sejmie | jedno wydarzenie zamiast 11–19 osobnych; limit maili |
| H10 | `city` zostaje jako widok Stolicy w kodzie (getter na obiekt z `cities`, z `population` w dzisiejszej skali), zapis trzyma `cities` | stary kod i testy działają bez przepisania |
| H11 | Galerie w 0.19.2b korzystają z dzisiejszego przetargu miasta (`commissionCityTender`), a 0.19.2c ujednolica zamawiających | b nie czeka na model zamawiającego |
| H12 | Mapa jako schemat SVG (punkty i połączenia na konturze kraju), bez biblioteki map | bez nowych zależności i bez kosztu wydajności (globus z 0.16.10 tylko w wyborze kraju) |
| H13 | Obiekty 0.19.2c: bonus czasowy (20 kw.), limit sumy na spółkę i suma rynkowa jak w bazie D0 | dziś bonus megaprojektu jest stały (`until: null`, `completeProject` w `state.js`); przy wielu obiektach w 19 miastach podniósłby GIG |
| H14 | Lotniska miejskie dzielą dzisiejszy przyrost przepustowości lotniczej (łącznie 0,30) zamiast dodawać 0,15 każde | 20 lotnisk × 0,15 dałoby górną granicę 4,0 zamiast 1,30 (`getInfraCapUpper`) |
| H15 | Dworce nie zmieniają przepustowości lądowej; magistrale kolejowe (limit 4) i autostrady (6) zostają krajowe | przepustowość kraju skalibrowana w 0.17 |
| H16 | Uczestnik konsorcjum spoza miasta dostaje opłatę z obiektu zamiast bonusu | po M7 nie miałby powodu, żeby wpłacać |
| H17 | Grupa Naukowa jako `assetType: 'ResearchInstitute'` z listą instytucji (`sciGroup`), bez nowego typu aktywa | wycena, raporty i kotwica ceny instytutów już działają |
| H18 | Limity oddziałów według poziomu: 1 / 3 / 6; spadek poziomu blokuje tylko nowe | decyzja M10; zamykanie oddziałów przy degradacji dawałoby podwójną karę |
| H19 | Punkty infrastruktury: Stolica 100, wojewódzkie 60, powiatowe 25 (użytkownik podał tylko Stolicę); zajęcia innych budynków według planowania | jedna pula, łatwa do strojenia; kalibracja wykorzystania 60–80% na starcie |
| H20 | Szara strefa na działkach: upust 20–40%, wykrycie według korupcji miasta | spójne z A11–A12 z 0.19.1a |
| H21 | Bonus uczelni z miasta zamiast z tabeli giełdowej; zmiana zasady z `plan_0.19.md` | spójne z M7; miasta istnieją od 0.19.2, a sąsiedztwo w tabeli nic nie znaczy |

## Propozycje planowania (dodatki)

- **PP1:** obligacje komunalne (dziś tylko Stolica) także w wojewódzkich, z ratingiem miasta od audytora (budżet, dług, infrastruktura); default miasta przy budżecie ujemnym 8 kw.
- **PP2:** ranking miast w Internecie (strona w OBSER: atrakcyjność, poziom życia, zanieczyszczenie), z impulsem dla spółek z siedzibą w czołówce (średnia zero, jak RateU).
- **PP3:** zadanie w `tasks.js`: „Wesprzyj zwycięskiego burmistrza”, „Otwórz oddział w nowym mieście”.

## Ryzyka

- **Zapis i skala:** 19 miast i siedziby spółek zwiększają zapis. Pola krótkie, historia miast tylko 8 kw. Bramka + ≤ 5% na wersję.
- **Balans przetargów:** więcej miast to więcej przetargów i dotacji. Suma budżetów (H5) i limit przetargów miasta na kwartał (dzisiejsze 6 kandydatów na wszystkie miasta razem).
- **Wybory:** odchylenia lokalne nie mogą przesunąć Sejmu: sondaż daje najwyżej +1 pp.
- **UI mapy:** 19 miast na małym ekranie. Na telefonie lista miast zamiast mapy (makieta 47), kolor tagu zawsze z ikoną i nazwą.
- **Kalibracja galerii i REIT (0.19.2b):** dystrybucja przez powierzchnię zmienia sprzedaż Z. Na starcie pokrycie 100%, więc zero zmiany, a bramka GIG ±0,3 pp.

## Zlecenie dla designu

Ciemny motyw, ikony SVG, PLN, „udział”, kolor nigdy jedynym nośnikiem, bez nowych okien modalnych. Numery od 47.

| Makieta | Wersja / część | Co pokazuje |
|---|---|---|
| **47 Mapa kraju** | a / C1–C3, C8 | schemat SVG kraju: 19 miast w 3 szczeblach (wielkość punktu i podpis), miasta zamknięte wyszarzone z warunkiem otwarcia („czeka na drogę z Wrocławia”), połączenia drogowe i kolejowe (istniejące, w budowie, planowane w MI), tagi jako ikony z nazwą; przełącznik warstw (zanieczyszczenie, poziom życia, ludność, partia burmistrza); telefon: lista miast zamiast mapy |
| **48 Karta miasta** | a / C1, C4, C7 | zastępuje okno inwestycji miejskich: ludność i klasy, infrastruktura 0–100, zanieczyszczenie, poziom życia z 5 czynnikami, bezpieczeństwo, budżet, burmistrz i partia, 2 polityki, tagi z opisem skutku, projekty w mieście, darowizny, festyn i obligacje komunalne (Stolica), przychylność miasta dla funduszu |
| **49 Wybory samorządowe** | a / C4 | kampania we wszystkich miastach: lista miast z kandydatami (partia, polityki z programu), wsparcie gracza z limitem 1% aktywów, wynik (mapa kolorem i słowem partii, liczba miast na partię, sondaż dla Sejmu) |
| **50 Zdarzenia lokalne i migracja** | a / C5, C6 | wpis zdarzenia w karcie miasta i dzienniku; strzałki migracji na mapie (3 największe przepływy, liczba osób); otwarcie nowego miasta jako wpis Gazety |
| **51 Siedziba i oddziały w karcie spółki** | b / G1, G2 | siedziba (miasto, tag), lista oddziałów (miasto, koszt, aktywność, skutek tagu), propozycja otwarcia oddziału dla spółki gracza, pojemność miasta słowem i paskiem |
| **52 Usługi lokalne i handel w mieście** | b / G3, G4, G6, G7 | w karcie miasta: pokrycie usług lokalnych (bezpieczeństwo, komunalne, opieka), powierzchnia handlowa (galerie, sieci, e-commerce) z pokryciem, uczelnia i szpitale, łącza, popyt prądu i elektrownie w mieście |
| **54 Katalog projektów miejskich** | c / D1–D3 | lista projektów w karcie miasta: limit („1 z 1”, „2 z 4”), zamawiający, koszt, czas, warunek, kto dostaje bonus (nazwy spółek z miasta i wielkość), finansowanie (miasto, państwo, konsorcjum, obligacje), stan w budowie; obiekty istniejące na mapie 47 |
| **55 Wielkie imprezy** | c / D5, D6 | kandydatura (miasto, współgospodarze, konkurenci z kraju i zagranicy), lista wymaganych obiektów z terminem, postęp, ryzyko niezdążenia, przebieg imprezy, dziedzictwo; małe imprezy miejskie jako krótki wiersz |
| **56 Uczelnie i Grupa Naukowa** | c / D7, D8 | mapa uczelni (miasta z uczelnią i bez), powołanie uczelni przez Ministerstwo Nauki, karta Grupy (instytucje, miasta, granty, licencje, udział Skarbu Państwa, zapowiedź oferty akcji) |
| **57 Szpitale** | c / D7 | szpitale w karcie miasta: poziom, łóżka, pokrycie opieki słowem i liczbą, kto finansuje, plan budowy |
| **53 Dopisy do makiet 16, 23 i 32** | a / C8, C2 | mapa szlaków: karta kraju z listą miast; podsumowanie dekady: komórka „Wkład w Miasto”; karta MI: plan inwestycji z połączeniami między miastami (`road_link`, `rail_link`) |

| **58 Budynki i działki miasta** | d / BD1, BD2, BD4 | pula punktów (zajęte, wolne, słowem i paskiem), lista budynków z właścicielem, biurowiec z miejscami, działki z ceną, oznaczenie szarej strefy słowem, inwestycja infrastrukturalna z konsorcjum |
| **59 Spółki miejskie** | d / BD5 | lista spółek miasta, status (miejska, OTC, debiut), wkład w miasto |
| **60 Biuro w karcie spółki** | d / BD1, BD3 | budynki i biura spółki, aktywa stałe w przejęciu |

Kolejność dla designu: 47, 48 przed C8 (najlepiej równolegle z C1–C4), 49–50 i 53 przed C8, 51–52 równolegle z kodem 0.19.2a, a 54–57 równolegle z kodem 0.19.2b, a 58–60 równolegle z kodem 0.19.2c.

## Polecenie dla chatu kodu

> Jesteś czatem KODU wersji **0.19.2a „Miasta”** gry Capital Quest (JS bez bundlera). Odpowiadaj po polsku. Pracujesz w osobnym worktree na gałęzi `claude/impl-0192a-miasta` od `zmiany-AI` **po scaleniu 0.19.1c**. Nie scalaj do `zmiany-AI` (robi to dyrygent po kontroli i zgodzie użytkownika). Pliki w `plany/` czytasz, a zmieniasz tylko raport kontroli i wiersz w mapie.
>
> **Warunki wstępne:** 0.19.1a, 0.19.1b i 0.19.1c są scalone (ministerstwa, partie, indeksy zdrowia i nauki, Gini w kodzie). Przeczytaj `plany/plan_0.19.2_specyfikacja.md` (część 0.19.2a, decyzje M1–M5 i H1–H12), `plany/plan_0.19.md` (0.19.2), `plany/plan_0.19.1_specyfikacja.md` (ministerstwa, partie, sekcja „Do kolejnych wersji”), makiety 47–50 i 53, gdy będą zaakceptowane. Jeśli którejś brak, rób logikę bez DOM i zostaw UI na koniec.
>
> **Kolejność:** C0 → C1 → C2 → C3 → C4 → C5 → C6 → C7 → C8. **Commit po każdej części** (opis z numerem części i wynikiem bramki).
>
> **Zasady:** logika bez DOM w `cities.js`, dane w `cities_data.js`; `city` zostaje jako widok Stolicy (H10); ikony SVG zamiast emoji; PLN, „udział”, „konto prywatne”; bez nowych okien modalnych; kolor nie jest jedynym nośnikiem; zasada średniej zero dla tagów; poziom życia miast średnio równy krajowi; `SAVE_FORMAT_VERSION` 29 → 30 raz (w C1) z migracją `city` → Stolica; liczby ze specyfikacji są startowe, a zmiany wpisujesz do raportu. Drobne decyzje podejmujesz sam i zapisujesz w raporcie. Duże (zakres, nowa mechanika, odrzucenie części) zgłaszasz dyrygentowi jednym pytaniem.
>
> **Weryfikacja:** po każdej części `tests/tests.html` (0 błędów, nowe testy z kolumny „Test i bramka”). Po C1, C2, C4, C5 i C7 seria w `tests/przebiegi.html` (24 × 6,5 roku; po C2 i C5 także 10 × 20 lat dla otwierania i migracji). Bazę C0 i nową wersję mierzysz po kolei, w tych samych warunkach. Czas kroku: 6,5 roku ≤ 900 ms/kw., wzrost ≤ 20 ms w obu seriach. Mało zrzutów: jeden na nową kartę i mapę (także szerokość 375 px dla listy miast). Na końcu (C8) seria 24 × 6,5 roku i 10 × 20 lat, raport `plany/raporty/kontrola_0.19.2a.md` z tabelą bramek i wiersz w `plany/plan_0.13-0.16_mapa.md`.
>
> **Gotowe:** bramki 0.19.2a spełnione albo opisane w raporcie z powodem, testy zielone, commity na gałęzi. W raporcie końcowym podaj gałąź, hash ostatniego commitu i listę odchyleń.

Dla 0.19.2b polecenie jest takie samo, z gałęzią `claude/impl-0192b-gospodarka-miast` od `zmiany-AI` po scaleniu 0.19.2a, kolejnością G0 → G1 → … → G8, zapisem v30 → v31, makietami 51–52 i bramkami 0.19.2b.

Dla 0.19.2c: gałąź `claude/impl-0192c-projekty` od `zmiany-AI` po scaleniu 0.19.2b, kolejność D0 → D1 → … → D9, zapis v31 → v32, makiety 54–57 i bramki 0.19.2c. Katalogu i limitów chat kodu nie rozszerza bez pytania, bo każdy obiekt z bonusem zmienia GIG.

Dla 0.19.2d: gałąź `claude/impl-0192d-budynki` od `zmiany-AI` po scaleniu 0.19.2c, kolejność BD0 → … → BD6, zapis v32 → v33, makiety 58–60 i bramki 0.19.2d.
