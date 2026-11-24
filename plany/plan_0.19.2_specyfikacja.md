# 0.19.2 „Mapa kraju” — specyfikacja (2026-11-24)

Uzupełnia `plan_0.19.md` (sekcja 0.19.2: mapa na 3 szczeblach, model, zasady) i korzysta z wyjść 0.19.1a/b (`plan_0.19.1_specyfikacja.md`, sekcja „Do kolejnych wersji”). Stan wyjściowy to `zmiany-AI` po scaleniu 0.19.1b. Liczby są startowe: chat kodu stroi je w kalibracji, a każdą zmianę wpisuje do raportu kontroli.

**Podział (decyzja użytkownika M1):** **0.19.2a Miasta** (model, szczeble, otwieranie, tagi, polityki i wybory lokalne, migracja, zdarzenia, infrastruktura, policja i poziom życia na miasto, mapa) i **0.19.2b Gospodarka miast** (siedziby i oddziały, pojemność, kategorie dóbr 0–4 na mapie, galerie jako ogniwo dystrybucji, REIT z najmu, szpitale i uczelnie, prąd miast, łącza). Każda wersja ma osobną kontrolę (`raporty/kontrola_0.19.2a.md`, `…b.md`) i osobny pomiar GIG.

## Decyzje użytkownika (2026-11-24)

| Nr | Decyzja | Część |
|---|---|---|
| M1 | 0.19.2 dzielimy: a = Miasta, b = Gospodarka miast | całość |
| M2 | Na start **Stolica + 4 wojewódzkie + 6 powiatowych** (11 miast), pozostałe 8 otwierają się w ciągu 10–15 lat, najwyżej 1 na rok. Miasta obejmują ok. 55% ludności kraju, reszta to „prowincja” bez mapy | C1, C2 |
| M3 | **Prawdziwe nazwy miast** kraju startowego (PL, DE, US, CZ). Spółki zostają zmyślone | C1 |
| M4 | **10 tagów specjalizacji**, a miasto może mieć **więcej niż 1 tag** (zmiana użytkownika: 1–3, patrz H3) | C3 |
| M5 | **8 polityk miejskich**, miasto ma 2. Partia zwycięska w wyborach lokalnych bierze polityki ze swojego programu | C4 |
| (0.19.1 U12) | Wybory samorządowe z tymi samymi partiami co Sejm, w połowie kadencji | C4 |

## Inwentaryzacja (kod `zmiany-AI`, 2026-11-24, przed 0.19.1)

| Mechanika | Stan w kodzie | Wniosek |
|---|---|---|
| Miasto | Jeden obiekt `city` (`player.js:24`): nazwa „Miasto”, ludność 25–45 tys., budżet 1 mln, `infrastructureLevel` 1,0, `baseExpenses` 50 000, burmistrz z polityką i wyborami co 4 lata, darowizny gracza (`state.js:10–290`) | Staje się **Stolicą** (migracja, C1). Skala ludności zmienia się na prawdziwą (H4), a budżet zostaje w skali gry (H5) |
| Ekonomia miasta | `runCityEconomy` (`state.js:109`): podatek 25 PLN na mieszkańca, wydatki, dotacja państwa, wzrost ludności 1–2% na rok z infrastrukturą | Wzór przechodzi na każde miasto (C1) |
| Polityki burmistrza | `MAYOR_POLICIES` (`state.js:17`): infrastruktura, biznes, spółki miejskie; `runMayorPolicy` (`state.js:133`), przetargi miasta (`commissionCityTender`, `state.js:165`) | Rozbudowa do 8 polityk, 2 na miasto (C4) |
| Wybory burmistrza | `startElectionCampaign` (`state.js:217`), kandydaci z politykami, darowizny botów i gracza | Kandydaci z partii (C4) |
| Festyn, obligacje komunalne | `CITY_ATTRACTIONS` (`state.js:23`), `cityInvestment` (`state.js:64`), odblokowanie po 1 000 PLN darowizn (`CITY_UNLOCK_DONATION`, `state.js:34`) | Zostają przy Stolicy; obligacje komunalne także w wojewódzkich (C1) |
| Okno „Miasto” | `openCityInvestmentModal` (`ui.js:5227`) | Zastępuje je karta miasta (C8, makieta 48) |
| Spółki miejskie | `municipalCompanies` (`companies.js:5077–5100`): 9 spółek, w tym nazwa „EkoGdańsk”; 3–5 wchodzi na giełdę | Przypisane do Stolicy, a „EkoGdańsk” do Gdańska (H7) |
| Migracja | Tylko kraj: `advanceMigration` (`core.js:5762`) według `getCountryAttractiveness` (`core.js:5754`), fala emigracji | Migracja kraju rozkłada się na miasta i dochodzi migracja wewnętrzna (C5) |
| Klasy, poziom życia | `SOCIETY_CLASSES` (`core.js:5278`), `getLifeFactors` (`energy.js:703`), po 0.19.1b indeksy zdrowia i nauki, Gini | Na miasto przez odchylenie od kraju (C7) |
| Infrastruktura | Kraj: `society.infra.cap` 3 trybów, projekty `INFRA_TYPES` (`infrastructure.js:10`), po 0.19.1a Ministerstwo Infrastruktury z planem | Połączenia między miastami w planie MI (C2), infrastruktura miasta 0–100 (C7) |
| Policja, bezpieczeństwo | `oversight.police` (`state.js:1573`), po 0.19.1a w MOiB; `getHomeSecurityLevel` (`security.js:52`) | Budżet policji dzielony na miasta (C7) |
| Megaprojekty | `MEGA_PROJECTS` (`state.js:705`, 9 pozycji: m.in. metro, szpital, kampus, stadion), szpital i kampus stają się spółkami państwowymi (`state.js:923–926`) | Projekt dostaje miasto (C7); powtarzalność w 0.19.3 PR6 |
| REIT | `REIT_TYPES` (`reits.js:23`): `health` (najsłabszy, CAGR 1,0%), `retail`, `residential`, `office`, `hospitality` | Najem z popytu miasta (B5); hotele w 0.19.3 |
| Prąd | `getEnergyDemand` (`energy.js:177`): gospodarstwa domowe jako `householdShare` kraju | Udział domowy dzielony na miasta (B7) |
| Zapis | `city` i `cityInvestment` w `main.js:228, 279, 624, 691`; po 0.19.1b `SAVE_FORMAT_VERSION = 28` | a → 29, b → 30 |

**Wejścia z 0.19.1 (notatki „Do kolejnych wersji”):** wybory samorządowe (U12), policja MOiB na miasta, budżet Ministerstwa Infrastruktury na miasta i połączenia, programy sektorowe ministerstw z miastem docelowym, indeks nauki i zdrowia na miasto (B2), poziom życia na miasto (S3), łącza `broadband` (P5a).

---

# 0.19.2a Miasta

## Model

### Miasta i szczeble (C1, M2, M3)

- Nowy plik `cities.js` (logika bez DOM) i dane `cities_data.js`: `CITY_DEFS[kraj] = [{ id, name, tier, region, tags[], start: bool, opensBy }]`. Stan `cities[id] = { pop, classesAdj, infra, pollutionAdj, satisfaction, budget, mayor, policies[2], tags[], open, openedQ, events[], life, security }`.
- **Szczeble:** Stolica (1), wojewódzkie (6), powiatowe (12, po 2 na województwo). Udział ludności kraju na starcie: Stolica 9%, wojewódzkie 3–5% każde, powiatowe 0,6–1,2% każde. Miasta otwarte na start mają ok. 40%, a wszystkie 19 ok. 55%. Reszta to **prowincja**: liczy się w kraju, ale nie ma karty ani mapy.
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

  Legnica i Bełchatów są otwarte na start, bo kopalnia i elektrownia są tam od początku gry. Ich wojewódzkie (Wrocław, Łódź) otwierają się później (H6).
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
| Zagłębie surowcowe | wydobycie −3% kosztów, zanieczyszczenie +5 | może powstać po odkryciu złoża |
| Zagłębie przemysłowe | praca w kat. 1–2 −2% kosztów, zanieczyszczenie +4 | — |
| Węzeł kolejowy | fracht lądowy −5% dla spółek z siedzibą | — |
| Port | fracht morski −5%, import przez port | tylko nad morzem |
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
- **Megaprojekty** (`MEGA_PROJECTS`) dostają miasto: metro, szpital, kampus i stadion w mieście wybranym według ludności i tagów. Nazwa z miastem („Metro: Kraków”). Pełna powtarzalność w 0.19.3 PR6.

## Części 0.19.2a

| Część | Zakres | Test i bramka |
|---|---|---|
| **C0** | **Baza:** seria 24 × 6,5 roku i 10 × 20 lat na `zmiany-AI` po 0.19.1b; sonda `cities` (pomiar `city` dziś: budżet, ludność, przetargi miasta, darowizny) | raport `raporty/diagnoza_miasta_0.19.2a.md`; liczby bazowe |
| **C1** | `cities.js`, `cities_data.js` (PL pełna lista, DE, US, CZ), szczeble, udziały ludności, prowincja, ekonomia miasta (wzór `runCityEconomy` w skali gry), migracja `city` → Stolica | testy: na start 11 otwartych miast w PL; suma ludności miast + prowincja = kraj; stary zapis: Stolica ma budżet, burmistrza i darowizny ze starego `city`; ekonomia Stolicy ±5% od C0 |
| **C2** | `CITY_LINKS`, projekty `road_link` i `rail_link` w planie MI, warunki otwarcia, tempo | testy: miasto bez połączenia się nie otwiera; ≤ 1 otwarcie na rok; seria 20 lat: wszystkie 19 otwarte w latach 10–15 w ≥ 80% gier; budżet MI bez ujemnego salda |
| **C3** | 10 tagów, 1–3 na miasto, skutki ze średnią zero, zmiana tagu | testy: średnia skutków marż ważona aktywnością 0 ± 0,05 pp; Kurort blokuje emitentów; zmiana tagu ≤ 1 na 5 lat |
| **C4** | 8 polityk (2 na miasto), wybory samorządowe z partiami, kampania w miastach, przychylność miasta, sondaż dla Sejmu | testy: zwycięzca bierze pierwszą politykę z programu; wybory 8 kw. po Sejmie; limit darowizn 1% aktywów; seria: wybory do Sejmu ±3 pp od C0 |
| **C5** | Migracja wewnętrzna i rozkład migracji kraju | testy: ≤ 1% ludności miasta na kwartał; suma przepływów = migracja kraju; seria 20 lat: udział Stolicy i wojewódzkich rośnie o 1–4 pp |
| **C6** | 8 zdarzeń lokalnych z limitami | testy: ≤ 1 na miasto na rok, ≤ 2 na kwartał; odkrycie złoża dodaje tag i może otworzyć miasto |
| **C7** | Infrastruktura 0–100, budżet MI i policji na miasta, bezpieczeństwo i poziom życia miasta, megaprojekty z miastem | testy: średnia ważona poziomu życia miast i prowincji = kraj ± 0,1; budżety MI i MOiB bez zmian sumy; seria: GIG ±0,3 pp, marże 0 ± 0,3 pp |
| **C8** | UI według makiet 47–50 (mapa kraju, karta miasta zamiast `openCityInvestmentModal`, wybory lokalne, zdarzenia i migracja), mapa szlaków z listą miast (makieta 16), komórka „Wkład w Miasto” w podsumowaniu dekady (makieta 23), Akademia (miasta, tagi, wybory lokalne), zapis v29, kontrola `raporty/kontrola_0.19.2a.md`, wiersz w mapie | bramki niżej |

**Kolejność:** C0 → C1 → C2 → C3 → C4 → C5 → C6 → C7 → C8. Commit po każdej części.

**Pliki:** `cities.js` i `cities_data.js` (nowe), `state.js` (burmistrz, wybory, przetargi miasta, megaprojekty z miastem), `player.js` (`city` → Stolica), `core.js` (migracja, poparcie lokalne, sondaż), `ministries.js` (budżet MI i MOiB na miasta, `road_link`, `rail_link`), `infrastructure.js` (typy połączeń), `events.js` (zdarzenia lokalne), `energy.js` (poziom życia miasta), `ui.js`, `countries_ui.js` (mapa szlaków), `chains_ui.js`, `style.css`, `learning.js`, `main.js` (v29), `index.html`, `img/` (ikony tagów), `tests/tests.js`, `tests/przebiegi.html` (sonda `cities`).

**Zapis v29:** `cities` (stan 19 miast: ok. 30 pól na miasto), `cityLinks`, `localElection`, zdarzenia lokalne. `city` i `cityInvestment` zostają jako widok Stolicy (kompatybilność kodu). Szacunek: +6–10 KB zapisu (H10).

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
| Zapis | v28 → v29 bez błędów; rozmiar + ≤ 5% |
| Błędy | 0 w 34 grach |

---

# 0.19.2b Gospodarka miast

Startuje po kontroli 0.19.2a i scaleniu jej do `zmiany-AI`.

## Model

- **Siedziby (B1):** każda krajowa spółka ma `stock.hq` (miasto). Przydział na start według sektora i tagu (wydobycie do Zagłębia surowcowego, elektrownie do Miasta energetycznego, Finanse i spółki zagraniczne do Stolicy, córki do wojewódzkich), spółki miejskie do swoich miast. Siedziba nie zmienia się sama (przeniesienie to decyzja zarządu: koszt 2% przychodu, raz na 5 lat).
- **Oddziały (B1):** spółka może mieć do 3 oddziałów w innych miastach. Koszt otwarcia 3–5% rocznego przychodu, utrzymanie 0,5% na kwartał. Oddział daje aktywność podsektora +3–6% (przychód) i skutki tagu miasta, ale zajmuje pojemność miasta. Boty otwierają oddziały według oceny „zysk z tagu i popytu / koszt” (wzór PR2 z 0.19.3), z polityką „Przyciąganie inwestorów” −30% kosztu.
- **Pojemność miasta (B2)** = f(infrastruktura, ludność, wykształcenie). Przekroczenie: płace w mieście +2% na każde 10% ponad pojemność, podatek miejski +0,5 pp, zanieczyszczenie +3, zadowolenie −5.
- **Kategorie dóbr 0–4 (B3, widok na klasy z 0.18, bez zmiany grafu):** 0 = **usługi lokalne** (bezpieczeństwo z policji, komunalne ze spółek miejskich, opieka ze szpitali): wskaźnik pokrycia potrzeb miasta 0–100%, bez magazynu, wpływa na poziom życia miasta; 1–2 = M i P, produkcja głównie w powiatowych (skutki tagów); 3 = Z i K, sprzedaż przez powierzchnię handlową (B4); 4 = L, popyt skupiony w Stolicy i wojewódzkich (udział klas zamożnych), a produkcja zaawansowanej kat. 4 (technologia, farmacja) wymaga indeksu nauki miasta siedziby ≥ 50 (indeks z 0.19.1b na miasto).
- **Galerie jako ogniwo dystrybucji (B4):** w każdym mieście 60% konsumpcji dóbr Z realizuje się przez powierzchnię handlową: galerie (REIT `retail`, na giełdach prywatnych także prywatne i miejskie), sieci handlowe (Usługi) i e-commerce (udział rośnie z łączami). Brak powierzchni (pokrycie < 80%) obniża sprzedaż dóbr Z w mieście proporcjonalnie i daje popyt na budowę galerii (przetarg miasta). Kalibracja: na starcie pokrycie 100% w otwartych miastach, więc wynik spółek bez zmian.
- **REIT z najmu (B5, U8 z 2026-11-13):** czynsz REIT `health`, `office`, `residential` i `retail` zależy od popytu w miastach, gdzie są ich budynki: szpitale wynajmowane miastu i państwu (z budżetu Ministerstwa Zdrowia), biura spółkom z siedzibą i oddziałami, mieszkania według ludności i klas, galerie według konsumpcji Z. Cel: CAGR REIT `health` w 20 latach ≥ 4% (dziś 1,0%), pozostałe typy ±1 pp od bazy. Hotele (`hospitality`) dostają popyt z Turystyki w 0.19.3.
- **Szpitale i uczelnie (B6):** **1 uniwersytet na miasto** (wojewódzkie i Stolica od startu, powiatowe przez kampus). Indeks zdrowia i nauki z 0.19.1b liczony też na miasto (szpitale, uczelnie, finansowanie ministerstw dzielone na miasta). Bonus dla spółek „obok” uczelni liczony z tabeli giełdowej (ten sam sektor i poziom), nie z mapy (zasada z planu). Szpitale i uczelnie zamawia miasto albo ministerstwo przez istniejący przetarg miasta (`commissionCityTender`); pełny model zamawiającego w 0.19.3 PR5.
- **Prąd miast (B7):** udział domowy popytu (`householdShare` w `getEnergyDemand`) dzielony na miasta według ludności i klas, a oddziały dokładają popyt przemysłowy miasta. Blackout może być lokalny (miasto bez elektrowni i z pojemnością sieci < popytu). Tag „Miasto energetyczne” obniża cenę prądu na miejscu.
- **Łącza (B7, P5a):** typ infrastruktury miasta `broadband` (zamawia MI albo miasto, przetarg dla Telekomunikacji i Budowlanego), podnosi wskaźnik „informacja” poziomu życia miasta i udział e-commerce w B4. Popyt na usługi cyfrowe z łączy liczy dopiero 0.19.3.

## Części 0.19.2b

| Część | Zakres | Test i bramka |
|---|---|---|
| **G0** | Baza po 0.19.2a; sonda REIT (CAGR typów), sprzedaż dóbr Z, popyt prądu | raport `raporty/diagnoza_gospodarka_miast_0.19.2b.md` |
| **G1** | Siedziby i oddziały, decyzje botów, karta spółki | testy: każda krajowa spółka ma siedzibę; ≤ 3 oddziały; Kurort bez emitentów; seria 20 lat: 20–40% spółek ma ≥ 1 oddział, marże 0 ± 0,3 pp |
| **G2** | Pojemność miasta i skutki przekroczenia | testy: przekroczenie podnosi płace i zanieczyszczenie; seria: ≤ 3 miasta ponad pojemność w 80% kwartałów |
| **G3** | Kategorie dóbr 0–4 na mapie, pokrycie usług lokalnych, wymóg nauki dla kat. 4 | testy: pokrycie 0–100%; spółka kat. 4 w mieście z nauką < 50 nie rozwija zaawansowanej produkcji; marże Technologii i Farmacji ±1 pp |
| **G4** | Galerie jako ogniwo dystrybucji | testy: na starcie pokrycie 100% i wynik bez zmian; pokrycie 70% obniża sprzedaż Z w mieście o ok. 12%; seria: GIG ±0,3 pp |
| **G5** | REIT z najmu | seria 20 lat: CAGR `health` ≥ 4%; pozostałe typy ±1 pp od G0 |
| **G6** | Szpitale i uczelnie w miastach, indeksy na miasto, przetargi miasta | testy: 1 uczelnia na miasto; średnia ważona indeksów miast = kraj ± 0,5 |
| **G7** | Prąd miast, lokalny blackout, łącza `broadband` | testy: suma popytu miast + prowincji + przemysłu = popyt kraju; blackout lokalny tylko przy warunku; łącza podnoszą informację miasta |
| **G8** | UI (makiety 51–53), Akademia, zapis v30, kontrola `raporty/kontrola_0.19.2b.md`, wiersz w mapie | bramki: GIG 20 lat 10–13% i ±0,3 pp od G0; marże 0 ± 0,3 pp; czas kroku 6,5 roku ≤ 900 ms/kw. i wzrost ≤ 20 ms; zapis + ≤ 5%; 0 błędów |

**Pliki:** `cities.js` (pojemność, kategorie, pokrycie), `companies.js` (siedziby, oddziały, decyzje botów), `chains.js` i `goods.js` (dystrybucja przez powierzchnię handlową, popyt kat. 4), `reits.js` (najem), `energy.js` (prąd miast), `infrastructure.js` i `ministries.js` (`broadband`), `state.js` (przetargi miasta: szpitale, uczelnie, galerie), `ui.js`, `style.css`, `learning.js`, `main.js` (v30), `tests/`.

**Zapis v30:** `stock.hq`, `stock.branches[]`, `cities[id].capacity`, `coverage`, `retailArea`, `broadband`. Migracja: siedziby z reguły startowej przy pierwszym kwartale.

**Czas kroku:** oddziały to do 3 na spółkę; agregaty miast liczone raz na kwartał (pętla po spółkach jedna), REIT z pamięcią na kwartał. Szacunek 3–6 ms/kw. Ryzyko w G1 i G4: przy przekroczeniu budżetu agregaty przez pamięć podręczną jak `clearEmissionCache`.

---

## Granica z 0.19.3 (Usługi i projekty)

Granica jest dobra. Uzasadnienie:
- **0.19.3 PR0–PR8** (katalog projektów, wybór botów według zwrotu, skala, wsad z grafu, zamawiający, powtarzalne megaprojekty) potrzebuje miast jako zamawiającego (PR5) i nazw z miastem (PR6). Oba są gotowe po 0.19.2a.
- **Turystyka i usługi cyfrowe** potrzebują atrakcyjności i zanieczyszczenia miast (0.19.2a), łączy (0.19.2b) i REIT hoteli. Wejście po 0.19.2b jest w sam raz.
- **Poprawka:** w `plan_0.19.md` nagłówek tabeli PR mówi „Części (w 0.19.2, po modelu miast)”. Powinno być **0.19.3**. Ten plik należy do dyrygenta, więc zgłaszam to w raporcie.
- **Przesunięcie małe (H11):** szpitale, uczelnie i galerie w 0.19.2b korzystają z istniejącego przetargu miasta bez nowego modelu zamawiającego, a PR5 w 0.19.3 je ujednolica. Nie dzielimy 0.19.3.

## Decyzje planowania (drobne)

| Nr | Decyzja | Uzasadnienie |
|---|---|---|
| H1 | Miasta tylko w kraju startowym (decyzja K1); kraje obce bez miast | silnik 0.22 i wersje krajów 0.24+ |
| H2 | 19 miast stałych (1 + 6 + 12), lista w `cities_data.js` dla PL, DE, US, CZ | czytelna mapa, stały zapis |
| H3 | Tagi: Stolica do 3, wojewódzkie do 2, powiatowe 1–2 | zmiana użytkownika „więcej niż 1”; więcej niż 3 rozmywa specjalizację |
| H4 | Ludność miast prawdziwa w skali kraju (udziały), a nie 25–45 tys. jak dziś | migracja i klasy muszą sumować się do kraju |
| H5 | Budżety miast w skali gry: suma 11 miast na starcie = 3 × dzisiejszy budżet Miasta, Stolica 35% | dzisiejsze dotacje i przetargi miasta są skalibrowane; 11 miast nie może zalać przetargów |
| H6 | Legnica i Bełchatów otwarte na start bez swoich wojewódzkich | kopalnia miedzi i elektrownia istnieją od startu gry |
| H7 | Spółki miejskie przypisane do Stolicy, „EkoGdańsk” do Gdańska; nowe spółki miejskie w wojewódzkich od 0.19.2b | zgodność nazw z miastami |
| H8 | 30% utrzymania MI i budżet policji MOiB dzielone na miasta według ludności i potrzeb | suma budżetów ministerstw bez zmian |
| H9 | Wybory samorządowe wszędzie naraz, 8 kw. po Sejmie | jedno wydarzenie zamiast 11–19 osobnych; limit maili |
| H10 | `city` zostaje jako widok Stolicy w kodzie (getter), zapis trzyma `cities` | stary kod i testy działają bez przepisania |
| H11 | 0.19.3 bez podziału, szpitale, uczelnie i galerie przez dzisiejszy przetarg miasta | patrz „Granica z 0.19.3” |
| H12 | Mapa jako schemat SVG (punkty i połączenia na konturze kraju), bez biblioteki map | bez nowych zależności i bez kosztu wydajności (globus z 0.16.10 tylko w wyborze kraju) |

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
| **53 Dopisy do makiet 16, 23 i 32** | a / C8, C2 | mapa szlaków: karta kraju z listą miast; podsumowanie dekady: komórka „Wkład w Miasto”; karta MI: plan inwestycji z połączeniami między miastami (`road_link`, `rail_link`) |

Kolejność dla designu: 47, 48 przed C8 (najlepiej równolegle z C1–C4), 49–50 i 53 przed C8, a 51–52 równolegle z kodem 0.19.2a.

## Polecenie dla chatu kodu

> Jesteś czatem KODU wersji **0.19.2a „Miasta”** gry Capital Quest (JS bez bundlera). Odpowiadaj po polsku. Pracujesz w osobnym worktree na gałęzi `claude/impl-0192a-miasta` od `zmiany-AI` **po scaleniu 0.19.1b**. Nie scalaj do `zmiany-AI` (robi to dyrygent po kontroli i zgodzie użytkownika). Pliki w `plany/` czytasz, a zmieniasz tylko raport kontroli i wiersz w mapie.
>
> **Warunki wstępne:** 0.19.1a i 0.19.1b są scalone (ministerstwa, partie, indeksy zdrowia i nauki, Gini w kodzie). Przeczytaj `plany/plan_0.19.2_specyfikacja.md` (część 0.19.2a, decyzje M1–M5 i H1–H12), `plany/plan_0.19.md` (0.19.2), `plany/plan_0.19.1_specyfikacja.md` (ministerstwa, partie, sekcja „Do kolejnych wersji”), makiety 47–50 i 53, gdy będą zaakceptowane. Jeśli którejś brak, rób logikę bez DOM i zostaw UI na koniec.
>
> **Kolejność:** C0 → C1 → C2 → C3 → C4 → C5 → C6 → C7 → C8. **Commit po każdej części** (opis z numerem części i wynikiem bramki).
>
> **Zasady:** logika bez DOM w `cities.js`, dane w `cities_data.js`; `city` zostaje jako widok Stolicy (H10); ikony SVG zamiast emoji; PLN, „udział”, „konto prywatne”; bez nowych okien modalnych; kolor nie jest jedynym nośnikiem; zasada średniej zero dla tagów; poziom życia miast średnio równy krajowi; `SAVE_FORMAT_VERSION` 28 → 29 raz (w C1) z migracją `city` → Stolica; liczby ze specyfikacji są startowe, a zmiany wpisujesz do raportu. Drobne decyzje podejmujesz sam i zapisujesz w raporcie. Duże (zakres, nowa mechanika, odrzucenie części) zgłaszasz dyrygentowi jednym pytaniem.
>
> **Weryfikacja:** po każdej części `tests/tests.html` (0 błędów, nowe testy z kolumny „Test i bramka”). Po C1, C2, C4, C5 i C7 seria w `tests/przebiegi.html` (24 × 6,5 roku; po C2 i C5 także 10 × 20 lat dla otwierania i migracji). Bazę C0 i nową wersję mierzysz po kolei, w tych samych warunkach. Czas kroku: 6,5 roku ≤ 900 ms/kw., wzrost ≤ 20 ms w obu seriach. Mało zrzutów: jeden na nową kartę i mapę (także szerokość 375 px dla listy miast). Na końcu (C8) seria 24 × 6,5 roku i 10 × 20 lat, raport `plany/raporty/kontrola_0.19.2a.md` z tabelą bramek i wiersz w `plany/plan_0.13-0.16_mapa.md`.
>
> **Gotowe:** bramki 0.19.2a spełnione albo opisane w raporcie z powodem, testy zielone, commity na gałęzi. W raporcie końcowym podaj gałąź, hash ostatniego commitu i listę odchyleń.

Dla 0.19.2b polecenie jest takie samo, z gałęzią `claude/impl-0192b-gospodarka-miast` od `zmiany-AI` po scaleniu 0.19.2a, kolejnością G0 → G1 → … → G8, zapisem v29 → v30, makietami 51–52 i bramkami 0.19.2b.
