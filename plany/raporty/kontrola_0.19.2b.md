# Kontrola 0.19.2b — Gospodarka miast (raport czatu kodu)

Gałąź `claude/impl-0192b-gospodarka-miast-7039b3` od `zmiany-AI` 36fec4e (0.19.2a scalone), nie scalona. Specyfikacja: `plan_0.19.2_specyfikacja.md` (0.19.2b, dopiski 1f14cfe, 0e6a238 i lista poprawek makiet 51–52 z ba5e15b), makiety 51–52, polecenie dyrygenta (bez migracji, W1, W2, drobne 1–3, luki z designu, progi Giniego bez zmian).

Testy: **1340/1340** (start 1308/1308). Zapis v30 → v31 bez migracji.

## Commity

| Część | Commit | Treść |
|---|---|---|
| G1 | 31f801d | siedziby i oddziały, limit 1 / 3 / 6, koszt i przychód według szczebla, decyzje botów, przejęcia i konsolidacja (G1a), skutki tagów przez biura ze średnią zero, podatek miejski do miasta siedziby |
| G2 | c822117 | pojemność jako punkty infrastruktury, zajęcie według rodzaju, kalibracja startu, skutki przekroczenia |
| G2a | 4520d73 | zanieczyszczenie miasta z emisji biur, kraj = średnia ważona, presja z miast ≥ 60 |
| G0 | e7199f0 | diagnoza bazy i marż 20 lat (`raporty/diagnoza_gospodarka_miast_0.19.2b.md`), bez poprawki kodu |
| W1 | b291d9d | klasy na miasto, migracja zmienia klasy, poparcie z klas, sekcja „Mieszkańcy” |
| G3 | e7078e5 | usługi lokalne, indeksy nauki i zdrowia miasta, uczelnie, zaawansowana produkcja z miast z nauką < 50 poza grafem |
| G4 | 0c73524 | galerie: pokrycie handlu skaluje `D_g` dóbr Z w grafie, e-commerce z łączami, przetarg miasta na galerię |
| G5 | 148cfad, c099857, 91a0252 | REIT z najmu: szpitale z puli placówek MZ, biura z utrzymania oddziałów (z limitem), obłożenie mieszkań i galerii |
| G6 | 6ab3945 | instytuty i szpital kliniczny w miastach, bonus uczelni tylko w mieście z uczelnią |
| G7 | d31d6a0 | prąd miast, lokalny blackout, łącza |
| sonda | 292410b | sonda `cityEco` w przebiegach |
| G8 | 4a6fe81, aaef905, e2994c5 | karta spółki (51), Gospodarka w karcie miasta (52), Akademia (2 hasła), zapis v31, układ przy 800 px, poprawka makiety 51 (4) |
| drobne 1 | 7eae06a | ikona zamiast emoji „Obligacje projektowe” |
| drobne 2 | dff44d0 | pieniądze miast z drugą stroną |
| strojenie | 7021f50 | po serii G7: Strefa czystego powietrza, odchylenie emisji, przeniesienie siedziby zaawansowanego producenta |
| W2 | 684f44c | polityki działają też jako druga polityka, niedziałające skutki ukryte |

## Serie

| Seria | Kod | Gry |
|---|---|---|
| G0 | 36fec4e (kopia `_baza`) | 24 × 6,5 roku (ziarna 1000–1023), 10 × 20 lat (2000–2009), 10 × 20 lat bez limitu dopłaty do prądu (diagnoza) |
| pośrednie | d31d6a0 (G7), 7021f50 (g8a) | jw.; podstawa strojeń |
| końcowa | 91a0252 | 24 × 6,5 roku, 10 × 20 lat (te same ziarna co G0); po niej tylko e2994c5 (interfejs) |
| czas | 36fec4e i 91a0252 szeregowo, z interfejsem, te same ziarna | 6 par × 6,5 roku (3000–3005), 4 pary × 20 lat (4000–4003) |

Serie bez interfejsu szły po 6 naraz, więc ich ms/kw. nie służy do bramki czasu. Ten sam kod z tymi samymi ziarnami daje w 6,5 roku identyczny wynik, a w 20 latach rozchodzi się (szum powtórki marż 20 lat: −0,24 pp, SE 0,57, diagnoza G0).

## Bramki

| Kryterium | Widełki | Wynik | Ocena |
|---|---|---|---|
| GIG 20 lat | 10–13% | 9,88% (SE 0,47) | **poza o 0,12 pp** |
| GIG 20 lat wobec G0 | ±0,3 pp | −0,44 pp (SE 0,68) | **poza co do średniej, w szumie** (0,6 SE) |
| GIG 6,5 roku wobec G0 | ±0,3 pp | +0,83 pp (SE 1,09) | poza co do średniej, w szumie |
| Marże 6,5 roku | 0 ± 0,3 pp | −0,21 pp (SE 0,28), 17 sektorów | OK |
| Marże 20 lat | 0 ± 0,3 pp | **−1,38 pp (SE 0,63)** w 10 grach; z serią dodatkową 30 gier **−1,34 pp (SE 0,34)** | **poza** (4 SE); przyczyna nieustalona — diagnoza niżej |
| Marże Technologii i Farmacji (G3) | ±1 pp | 6,5 roku: Technologia +0,32, Medycyna −1,09, Chemia +0,90 (SE ok. 1,1); 20 lat SE > 2 pp | w szumie |
| Oddziały (G1) | 20–40% spółek z ≥ 1 oddziałem po 20 latach | 33,6% (27,9–41,0) | OK |
| Pojemność (G2) | ≤ 3 miasta ponad pojemność w 80% kwartałów; start 60–80% | 100% kwartałów (maks. 2 miasta), start 70% | OK |
| Zanieczyszczenie (G2a) | średnia ważona = kraj ± 0,5; start 40 ± 0,5; kraj w bazie ± 5 | maks. różnica 0,05; start 40 (test); kraj na końcu 20 lat 60,0 wobec 69,9 (SE 9,4), 6,5 roku 53,5 wobec 54,0 | OK / 20 lat poza co do średniej, w szumie |
| Zieloni i wybory (G2a) | ±2 pp | Zieloni u władzy 0% wobec 2% kwartałów (20 lat) | OK |
| Handel (G4) | start 100% bez zmian wyniku; masa grafu | mnożnik popytu Z w seriach zawsze 1,0000 (pokrycie nie spadło poniżej 80%); testy: 70% → −12%, masa grafu | OK |
| REIT zdrowia (G5) | CAGR 20 lat ≥ 4% | **0,48%** (G0 1,25%) | **niespełnione** (patrz niżej) |
| Pozostałe REIT (G5) | ±1 pp od G0 | mieszany +0,94 (SE 0,92), biura −0,26 (SE 0,77), hotele −1,90 (SE 0,90) | mieszany i biura OK; hotele poza w szumie (mechanizm miast hoteli nie dotyka) |
| Indeksy miast (G6) | średnia ważona = kraj ± 0,5; 3 uczelnie na start | testy | OK |
| Prąd (G7) | suma miast + prowincji = kraj; blackout lokalny tylko przy warunku | testy; w seriach 34 miasto-kwartały blackoutu w 10 grach × 20 lat | OK |
| Czas kroku 6,5 roku | ≤ 900 ms/kw. | 719 ms (baza 714) | OK |
| Wzrost kroku (pary) | ≤ 20 ms | 6,5 roku +4,4 ms (SE 14,2); **20 lat +72,7 ms (SE 35,5)** | 6,5 roku OK; **20 lat poza co do średniej** (2 SE; w 0.19.2a ta sama miara dała −75 ms, SE 36) |
| Zapis | v31; + ≤ 5% | +2,0% (6,5 roku), +1,5% (20 lat); wczytanie w każdej grze bez błędu | OK |
| Komunikaty | ≤ 3 maile polityczne na kwartał | maks. 3 | OK |
| Błędy | 0 w 34 grach | 0 błędów JS, 0 naruszeń niezmienników, 0 ujemnej gotówki | OK |

### Do decyzji dyrygenta (decyzje z 2026-11-29 i diagnoza marż 20 lat)

1. **REIT zdrowia ≥ 4% — decyzja dyrygenta: bramka przeniesiona do 0.19.2c (D7, szpitale z finansowaniem), kod bez zmian.** Najem szpitali płynie z puli placówek publicznych MZ (bez nowego wydatku skarbu): pula 2–9 mln PLN na kwartał przy portfelu HOR 1,9–2,8 mld PLN daje 0,2–0,7% portfela rocznie, a +3 pp wymagałoby ok. 15 mln PLN na kwartał.
2. **Czas kroku 20 lat +73 ms (SE 36) — decyzja dyrygenta: szum** (w 0.19.2a ta sama miara −75 ms, SE 36), bez działań.
3. **Marże 20 lat — dodatkowa seria i diagnoza (polecenie dyrygenta).** Nowe ziarna 2010–2029, 20 × 20 lat na 43faa63 i na `_baza` (36fec4e), po kolei; razem z dotychczasowymi 10 grami:

| Porównanie (20 lat) | Marże sektorów | `earningsIndexCagr` | GIG |
|---|---|---|---|
| 0.19.2b wobec G0, 30 gier | **−1,34 pp (SE 0,34)**, 17 sektorów, spadek w prawie wszystkich | −1,46 pp (SE 0,45) | −0,62 pp (SE 0,45) |
| G0 (0.19.2a) wobec bazy 0.19.1b (16 gier `k20`, `f20` z worktree 0.19.1b), 30 gier | +0,20 pp (SE 0,40) | +0,06 pp (SE 0,40) | +0,25 pp (SE 0,49) |
| 0.19.2b wobec 0.19.1b | −1,38 pp (SE 0,40) | −1,40 pp (SE 0,39) | −0,37 pp (SE 0,45) |

   Wniosek 1: **„schodzenie” marż przez 0.19.1c–0.19.2a to szum** (0.19.2a wobec 0.19.1b +0,20 pp); **spadek −1,3 pp przynosi 0.19.2b** i nie jest szumem (4 SE).

   Ramiona diagnostyczne na tych samych ziarnach (wobec bazy, przełączniki tymczasowe przez `--patch`, poza commitem):

| Ramię | Gry | Marże sektorów |
|---|---|---|
| 0.19.2b bez zmian (43faa63) | 20 | −1,22 pp (SE 0,42) |
| bez drugiej polityki W2 | 10 | −1,33 pp (SE 0,82) |
| bez Strefy czystego powietrza | 10 / 20 | −0,43 (SE 0,63) / −0,58 pp (SE 0,42) |
| bez utrzymania oddziałów | 10 | +1,26 pp (SE 0,68) |
| utrzymanie oddziału 5% zamiast 10% (b492c4d) | 20 | −1,19 pp (SE 0,42) — brak poprawy, **cofnięte w d6bf136** |
| bez oddziałów (boty nie otwierają) | 20 | −0,89 pp (SE 0,41) |
| bez oddziałów i bez Strefy | 20 | −0,95 pp (SE 0,41) |

   Wniosek 2: **ani W2, ani oddziały, ani Strefa czystego powietrza nie tłumaczą spadku** — wyłączenie oddziałów i Strefy naraz zostawia −0,95 pp (różnice między ramionami w granicach 1 SE; wynik „bez utrzymania” z 10 gier był szumem). Około −0,9 pp pochodzi z części wspólnej dla wszystkich ramion. Trop z sondy polityki (20 gier, w szumie): w 0.19.2b częściej rządzą Ludowcy (9–11% kwartałów wobec 6%), a ustawy idą w stronę wyższych kosztów pracy (płaca minimalna 0,50 → 0,65–0,75 poziomu, świadczenia 0,70 → 1,20). Kanał możliwy przez W1: poparcie w mieście z klas → wybory samorządowe → premia +1 pp w Sejmie; do sprawdzenia ramieniem bez wpływu klas na poparcie i bez premii sondażowej. Pozostali kandydaci (nie mierzone osobno): podatek mieszkańców ze skarbu (drobne 2), podatek miejski według polityk miasta siedziby, rozkład zanieczyszczenia i presja z miast ≥ 60.

   Ostatnie dwa ramiona (polecenie dyrygenta), po 20 × 20 lat na tych samych ziarnach:

| Ramię | Marże sektorów | Ludowcy u władzy | Płaca minimalna (poziom na końcu) | Świadczenia |
|---|---|---|---|---|
| baza 0.19.2a | — | 6,4% | 0,50 | 0,70 |
| 0.19.2b bez zmian | −1,22 pp (SE 0,42) | 8,6% | 0,65 | 1,20 |
| (A) bez wpływu klas na poparcie w mieście i bez premii +1 pp w Sejmie | −0,92 pp (SE 0,40) | 10,3% | 0,60 | 0,70 |
| (B) podatek mieszkańców i podatek miejski jak w 0.19.2a (z niczego, do Stolicy według jej polityk) | −1,40 pp (SE 0,39) | 6,9% | 0,40 | 0,65 |

   Wniosek 3: **żadne ramię nie wraca do −0,3…+0,3 pp; trop ustaw jest obalony** — w ramieniu (B) płaca minimalna i świadczenia są niższe niż w bazie, a marże spadają tak samo (−1,40 pp). Polityka z miast i nowe przepływy pieniędzy miast nie są przyczyną. Wszystkie siedem ramion daje −0,6…−1,4 pp, więc spadek nie pochodzi z jednego wyłączonego mechanizmu; zostają niesprawdzone: skutki tagów przez biura (średnia zero ważona przychodem, a bramka liczy średnią sektorów), podatek miejski według polityk (mierzony tylko razem z podatkiem mieszkańców), rozkład zanieczyszczenia i presja z miast ≥ 60, indeksy i zaawansowana produkcja (G3), lokalne blackouty (G7). Zgodnie z poleceniem bez dalszych ramion.

   Kod gry: bez zmian wobec 43faa63 (poprawka b492c4d cofnięta). Bramka marż 20 lat **poza** (−1,34 pp, SE 0,34), przyczyna nieustalona.

## Decyzje i liczby zmienione wobec specyfikacji

1. **Oddziały:** przychód oddziału = 6 / 4,5 / 3% kwartalnego przychodu (Stolica, wojewódzkie, powiatowe) dodany raz do bazy przychodów; koszt otwarcia 5 / 4 / 3% rocznego przychodu (makieta 51); utrzymanie = 10% przychodu oddziału na kwartał (0,3–0,6% przychodu spółki, specyfikacja „0,5%”). Pieniądze otwarcia, przeniesienia i konsolidacji to koszt spółki (wypływ z gospodarki jak inne koszty). Bot: szansa 0,8% na kwartał, gdy kasa ≥ 3 × koszt i kondycja ≥ 0, miasto według oceny „zysk z tagów i przychodu / koszt”, pełne miasto ×0,3. Spółki pod kontrolą funduszu (> 50%) decyduje gracz.
2. **Skutki tagów przez biura:** siedziba waga 1, oddział 0,5; marża −1% kosztów = +0,85 pp; fracht według udziału frachtu sektora i miksu (ląd 0,4, morze 0,4); prąd według udziału prądu w kosztach. Średnia zero: ważona przychodem w każdym sektorze (dokładnie 0). Bonus uczelni (H21) przez tag „Miasto akademickie” tylko w mieście z uczelnią.
3. **Konsolidacja (G1a):** 4–6 kw., dopłata 20% utrzymania biura; wybór (a) 2% rocznego przychodu, (b) odprawy = 1 kw. płac biura (udział płac × przychód biura). Bot wybiera (a), gdy kasa ≥ 4 × koszt i prezes nie jest oszczędny.
4. **Pojemność:** zajęcie: osiedla 1 punkt na 2% ludności kraju w mieście; zakłady i magazyny to inwestycje spółek (z miastem) plus budynki miasta z kalibracji startu (losowo 60–80%). Przekroczenie: płace +2% na 10% (marża −udział płac × 2%), podatek +0,5 pp, zanieczyszczenie +3, zadowolenie −5.
5. **Zanieczyszczenie (G2a):** odchylenie z udziału emisji biur do udziału mieszkańców, skala 10, obcięcie ±15 (pierwotnie 20 / ±25: miasta dochodziły do 100), pamięć 0,9. Norma kraju i dynamika kraju bez zmian; presja ekologiczna = dzisiejsza + nadwyżka miast ponad 60 ważona mieszkańcami. **UEiE, opłaty i limity czytają dalej poziom kraju** (zmiana poza zakresem tej wersji).
6. **Strefa czystego powietrza:** +2% kosztów produkcji tylko dla Przemysłu, Chemii i Energii (producenci dóbr kat. 1–2), na połowę kosztów (strojenie po serii G7: −0,61 pp marż w 6,5 roku).
7. **Zaawansowana produkcja (G3):** ogniwa Technologia/Półprzewodniki, Chemia/Farmacja, Medycyna/Biotechnologia i Medycyna/Sprzęt medyczny („kat. 4 L” w grafie to tylko dobra luksusowe, więc wymóg nauki dotyczy tych ogniw). Mnożnik zdolności = udział przychodu z siedzib w miastach z nauką ≥ 50 (zero-jedynkowo na miasto). Nowe siedziby takich spółek tylko w takich miastach, a zarząd przenosi siedzibę z miasta z nauką < 50 (2% przychodu, bez czekania 5 lat). Indeks nauki miasta: uczelnia +14, szczebel +6 / +1 / −4, tag akademicki +3; zdrowia: szczebel +6 / +2 / −3, szpital +4; obie średnie ważone = kraj.
8. **Usługi lokalne:** bezpieczeństwo = bezpieczeństwo miasta + 30, komunalne = 72 + 6 na spółkę miejską (najwyżej 3) + 0,4 × (infrastruktura − 50) ± budżet, opieka = indeks zdrowia + 30; wpływ na poziom życia 0,1 × średnie pokrycie (średnia zero przez tabelę poziomu życia).
9. **Galerie (G4):** potrzeba = udział miasta w ludności kraju; powierzchnia rośnie do 1% potrzeby na kwartał przy wolnych punktach, zużycie 0,2% na kwartał; spadek popytu = 0,6 × (1 − e-commerce) × (1 − pokrycie) tylko poniżej 80%; e-commerce = 28% + 10% × łącza (przy łączach 50: 33%, stąd 70% → −12%). Przetarg na galerię (H11) jako zlecenie z budżetu miasta do spółki budowlanej (do 10% budżetu, najwyżej 0,4 mln PLN × poziom cen, raz na 2 lata).
10. **REIT (G5):** szpitale: do 3,2% portfela rocznie, najwyżej 30% puli placówek MZ (pierwotnie 12%); biura i mieszane: 60% utrzymania oddziałów, najwyżej 0,4% portfela rocznie (bez limitu biura +4,6 pp); mieszkania: obłożenie +2% × udział mieszkańców w miastach z polityką mieszkaniową; galerie: nadmiar powierzchni obniża obłożenie. Czynsz miast wchodzi do wyniku REIT-u raz (`reit.cityRent`).
11. **Prąd (G7):** gospodarstwa według mieszkańców i klas (zużycie klas 0,7–2,2), spółki według przychodu × udział prądu w kosztach (siedziba 1, oddział 0,5). Lokalny blackout: miasto bez elektrowni, popyt > sieć miasta (startowy popyt × 1,1, rośnie z infrastrukturą), rezerwa kraju < 1,05, szansa 20%, przerwa 8 kw.; skutek jak blackout kraju, tylko dla spółek z siedzibą w mieście. Łącza: start 80 / 60 / 35 (+10 Centrum technologiczne); miasto zamawia +25 pp (6 kw.) u spółki Telekomunikacji, gdy łącza < 70 i budżet ≥ 3 × koszt (0,12 mln PLN na mln mieszkańców × poziom cen, −20% w Centrum technologicznym).
12. **W1 (klasy):** odchylenie klas według szczebla (z makiety 48: Warszawa, Rybnik), tagi przemysłowe w dół, finansowe i technologiczne w górę; imigranci 50% do klasy biednej; migracja wewnętrzna do Stolicy i wojewódzkich do klas średnich; powrót do wzoru 2% na kwartał. Poparcie: lewica i Ludowcy +0,2 na pp klas niższych, liberałowie +0,2 na pp klas wyższych (średnia zero, więc kraj bez dryfu).
13. **W2:** „Infrastruktura”, „Biznes” i „Spółki miejskie” działają też jako druga polityka; „Spółki miejskie” zasilają spółki swojego miasta (Stolica, „EkoGdańsk” w Gdańsku) z budżetu miasta. Ukryte, bo nadal nie działają: „turystyka +” w polityce Turystyki (popyt Turystyki to 0.19.3), skutek „Spółek miejskich” w mieście bez spółek („—”), skutek tagu akademickiego w mieście bez uczelni.
14. **Drobne 2 (pieniądze miast):** podatek mieszkańców wszystkich miast (także Stolicy) to udział w podatkach ze skarbu (najwyżej stan skarbu); zdarzenia: koszt płaci spółce (naprawa: Budowlany, Energia, Medycyna, Usługi, Media), wpływ pobiera od spółki (licencja, opłata; najwyżej 5% jej kasy); bez pasującej spółki zdarzenie nie rusza budżetu. **Bez drugiej strony zostają (wymagają obiegu płac z 0.20):** wydatki stałe miast, festyn (2%), policja miejska (5%) i koszty otwarcia, przeniesienia i konsolidacji biur.
15. **Drobne 3 (zakładka wyborów):** sprawdzone w grze: wybory w kw. 25, zakładka z wynikami w kw. 25 i 26 (13 miast w tabeli), potem znika — zgodnie z makietą 49 („w kampanii i kwartał po wyborach”). Bez zmiany kodu; przegląd 0.19.2a oglądał kw. 19 po wyborach w kw. 17.
16. **Luki z designu:** transport miejski — tylko stan słowem z danych (metro w Stolicy, tramwaje w Stolicy i wojewódzkich, autobusy wszędzie, kolej podmiejska w Stolicy i miastach z portem albo węzłem, regionalna gdzie indziej), bez mechaniki; inwestycje w oddziałach — inwestycje spółek dostają miasto (siedziba waga 2, oddziały 1), lista w Zarządzaniu, biurowiec i filia w oddziale jako „Dodatkowe biuro” (poprawka 51 (4)); odkrywanie przychodów oddziałów — relacje z prezesem ≥ „pozytywne” albo Analityk finansowy poziom 2, w Zarządzaniu zawsze; koszty otwarcia według szczebla jak w makiecie.
17. **Poprawki makiet 51–52 z ba5e15b:** 51 (1)–(3) i 52 (1)–(3) były już w G8 (konsolidacja z wyborem i kosztem, „N z L” z powodem „po przejęciu”, „także siedziba córki”, „▼ … popytu”, zero-jedynkowa zaawansowana produkcja, „spółki miejskie” bez OTC); 51 (4) w e2994c5. Zmiana 51 (4) dotyczy tylko interfejsu, więc seria końcowa (91a0252) ją obejmuje co do gospodarki.
18. **Zapis:** v31 bez migracji; zmienione testy wersji zapisu 30 → 31 (4 testy: 0.17.2 E10, 0.16.7 F1, 0.16.9 W1, 0.19.2a C1) i test powodzi 0.19.2a C6 (koszt trafia do spółki budowlanej). Inne testy bez zmian.
19. **Interfejs:** blok w Przeglądzie po skrócie ESG, w Zarządzaniu po przyciskach (tylko przy kontroli funduszu); siedziba w nagłówku karty; Gospodarka jako druga podzakładka karty miasta (zamknięte miasto bez niej). Zrzuty przy 800 px: karta spółki (Zarządzanie) i Gospodarka Krakowa, bez emoji i bez przewijania w poziomie (po poprawce `overflow-x: clip`).

## Czego nie zrobiłem albo nie sprawdziłem

- REIT zdrowia ≥ 4% i marże 20 lat — opisane wyżej, do decyzji.
- Dłuższa seria (więcej gier) dla marż 20 lat i pary czasu 20 lat.
- UEiE, opłaty i limity emisji według poziomów miast (zostają krajowe).
- Nowe spółki miejskie w wojewódzkich (H7) — 0.19.2d.
- Start w DE, US i CZ w interfejsie, zrzut przy 375 px, gra z graczem otwierającym oddziały (tylko testy DOM i jeden przebieg ×200 do kw. 26).
- Progi Giniego bez zmian (polecenie).
