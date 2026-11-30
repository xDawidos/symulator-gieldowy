# 0.19.5 „Sektory 2” — szkic zakresu (2026-11-24, wersja 2 po przeglądzie krytycznym, kierunek i zmiany zatwierdzone przez użytkownika 2026-11-24)

Źródło: lista użytkownika z 2026-11-24 (pełne słowa w `lista_2026-11-24.md`) i polecenie: „zostawcie sektory tak, aby dobrze pasowały do realiów, spójrz krytycznie na moje pomysły i wskaż zmiany, resztę rób jak uważasz”. Wersja w serii 0.19, przed Nauką 2 (0.19.6) i bramką (0.19.7). Szkic: przed kodem powstaje `plan_0.19.5_specyfikacja.md`.

Cel: porządek **grupa → sektor → podsektor → specjalizacja (mechanika)**, w którym każdy podsektor ma własny wsad, produkt i zachowanie. Graf 0.18 (`goods.js`, 35 dóbr) rozszerzamy.

## Sektory: co zostaje, co się zmienia

Stan (`core.js:1836–1905`): 8 grup, 21 sektorów. **Alkohole i Rybołówstwo to dziś osobne sektory w grupie Konsumpcja.** Alkohole mają 7 spółek zagranicznych (DE, US, CZ ×2, SE, FR, JP), Rybołówstwo jedną i pół (SE: Östersjö Fiske oraz Surströmming Stålverk, razem z Przemysłem). **Żadna nie jest spółką krajową.** Profile: Alkohole marża 20%, C/Z 17; Rybołówstwo marża 12%, C/Z 14; Żywność marża 12%, C/Z 15.

| Sektor | Decyzja | Powód |
|---|---|---|
| **Alkohole** | **zostają osobnym sektorem**, nazwa wyświetlana „Napoje i alkohole” (klucz w danych bez zmian) | akcyza, marki i marża inna niż w żywności; jest tam też producent napojów (Coke&Fent). Podsektory: Piwo, Wino, Mocne alkohole, Napoje |
| **Rybołówstwo** | **podsektor Żywności** (Rolnictwo i rybołówstwo → nabrzeżne, morskie), z zachowaniem swojego profilu | w rzeczywistości część produkcji żywności; 1,5 spółki to za mało na sektor |
| Motoryzacja | zostaje osobno | 11 spółek (1 krajowa, 10 obcych), inna cykliczność |
| Media, Gaming, Turystyka, Dobra konsumpcyjne | zostają | Dobra konsumpcyjne: nazwa „Handel i dobra konsumpcyjne” (ogniwo sprzedaży detalicznej) |
| **Surowce** (nowy) | Wydobycie, Leśnictwo i Handel surowcami z Przemysłu | górnictwo ma inny cykl niż fabryki |
| Huty | zostają w Przemyśle jako Hutnictwo | klucz grafu; „przemysł ciężki” to grupa nazwana, nie osobny klucz |
| Farmacja | jeden podsektor w **Medycynie** (dziś zdublowana: `Chemia/Farmacja` i nisza Medycyny) | w grafie zostaje jeden producent leków |
| Biotech i medtech | **w Medycynie**, nie w Nauce | to leki i sprzęt; Nauka = uczelnie, instytuty, licencje, Grupy Naukowe |
| Badania | nazwa wyświetlana „Nauka” | — |
| Robotyka | Technologia (jak u użytkownika) | migracja klucza `Przemysł/Robotyka` |
| Telekomunikacja, Fintech | bez zmian | — |
| **Ochrona, Księgowość** | **w Usługach**, nie w Obronności i Finansach | to usługi dla firm; Obronność sprzedaje państwu |
| Budowlany | podsektory: **infrastruktura, obiekty (biura, hale, galerie), mieszkania (deweloper)** | pięć podsektorów użytkownika powtarzałoby Nieruchomości |
| Nieruchomości | magazyny, biura, galerie, mieszkania, użytkowe | to właściciele i najem, nie wykonawcy |

**Migracja:** tabela starych par w kodzie; profil (beta, C/Z, marża, wzrost, elastyczność popytu) przechodzi razem z podsektorem. Bramka: marże i C/Z przeniesionych spółek ±0,3 pp, stary zapis wczytuje się bez błędów.

## Przegląd krytyczny: zmiany w pomysłach użytkownika

| Pomysł | Problem | Zmiana |
|---|---|---|
| Lombard pożycza 100–105% wartości akcji | **darmowe pieniądze:** fundusz bierze 105% i nie wykupuje zastawu. Dziś 60% (`PAWN_LOAN_TO_VALUE`) | 50–70% zależnie od zmienności; sprzedaż zastawu 90–95%, reszta po spłacie wraca do dłużnika |
| Wrona kupuje wszystkie długi za 90% | przeterminowane długi tyle nie są warte; dziś Wrona płaci 40% | cena od jakości: spłacane 85–90%, do 2 kw. opóźnienia 50–60%, starsze 15–40% |
| Tylko miejskie banki jako nowe | banki miejskie są rzadkie, a gra ma już wejście banku zagranicznego (`finance.js:2339`) | nowe: spółdzielcze (prywatne), fintech z licencją, oddział banku zagranicznego; miejski rzadko |
| Filia inwestycyjna i „Bank Spryciarski” | w zasadzie matka = bank bez typu, znika charakter obecnych banków | bank ma **filię wiodącą**, a karta i nazwa pokazują jej typ (np. „głównie inwestycyjny”) |
| Mennica z papieru i maszyn, sama dla siebie | złoto i srebro bez odbiorcy; gotówka nie daje przychodu, gdy mennica „zarabia na biciu” | banknoty (papier, maszyny, farby) i monety (miedź, srebro, złoto na kolekcjonerskie); przychód to opłata od NBP i kolekcjonerzy. Poza giełdą, w widoku Państwa |
| Rafinerie produkują energię | z ropy powstają paliwa i chemia; gaz to osobna energetyka | rafinerie → paliwa i chemia; prąd z gazu w energetyce tradycyjnej |
| Półprzewodniki zużywają baterie, chemia zużywa uran i papier | nieprawdziwe łańcuchy | chipy: ziemie rzadkie, srebro, chemia czysta, bardzo dużo prądu; uran tylko w energetyce jądrowej; papier w opakowaniach i lekach |
| Statki dla klasy wyższej | obywatele nie kupują statków towarowych | osobne dobro **jachty** (luksus) ze stoczni i **prywatne samoloty** z lotnictwa |
| Przemysł spożywczy w Przemyśle | jest już w Żywności (Przetwórstwo spożywcze) | zostaje w Żywności |
| Whiskey: USA i Szwecja | Szwecja to raczej wódka; w grze szwedzka spółka jest monopolem handlu | USA i Japonia whiskey, Szwecja wódka, sake (JP) jako podtyp |
| Wino: FR, CH, CN | Szwajcaria prawie nie eksportuje | FR i DE, w małej skali CH i CN |
| Herbata: JP, CN, TW | pominięte Indie, a graf ma je w Azji (`CHAIN_ASIA`) | JP, CN, TW, IN |
| Turystyka zarabia na zakupach akcji | nie ma związku i karze gracza za handel | przychód z liczby połączonych krajów, klas i atrakcyjności miast; podróże służbowe zależne od liczby zagranicznych siedzib |
| Uczelnie i spółki „obok siebie” na giełdzie | sąsiedztwo w tabeli nic nie znaczy, a miasta są od 0.19.2 | bonus „w tym samym mieście”; jedna uczelnia na miasto (bez zakazu sąsiedztwa). Zmienia zasadę z 0.19.2 (G6), patrz niżej |
| Lotnictwo najwyżej 3 spółki w grze | są już 2 obce; limit krajowy blokowałby start | limit 3 **w kraju** i przejęcia przez większe, obce poza limitem |
| Elektrownia jądrowa daje niezadowolenie | zgodne z realiami, ale musi mieć odwrotność | spada z czasem i z nauką o atomie; awarie je podnoszą |
| Rolnictwo skomercjalizowane itd. | pomysł dobry, brak dwóch opcji | dodane: ograniczenie koncentracji ziemi, rolnictwo ekologiczne |
| Obronność = 5 podsektorów | w realiach brakuje elektroniki wojskowej i okrętów; ochrona to usługi | Drony, Broń i amunicja, Rakiety, Pojazdy wojskowe, **Elektronika i okręty** (okręty ze stoczni) |
| Expo co roku | targi są już w kodzie (`companies.js:9907`) | rozbudowa, nie nowy system |

**Zmiana w 0.19.2 G6 (do decyzji razem z zatwierdzeniem 0.19.2):** bonus uczelni liczony z miasta zamiast z tabeli giełdowej. Spójne z M7 (bonusy dla spółek z miasta).

## Podział

| Wersja | Zakres |
|---|---|
| **0.19.5a1 Banki** | rejestr czterech poziomów, migracja, Finanse (banki z filiami, typy, bankowość elektroniczna z L33, windykacja, lombardy), Księgowość |
| **0.19.5a2 Skarb, obligacje, NBP i Mennica MEN** | szkic `plan_0.19.5a_skarb_obligacje_nbp.md` (decyzje N1–N10, części S0–S7 i SK) |
| **0.19.5b** | Konsumpcja (Żywność z rybołówstwem, Napoje i alkohole, Turystyka, Media, Gaming), ustawa rolna |
| **0.19.5c** | Surowce, Przemysł, Chemia z chemtechem, Energia, Budowlany, Transport |
| **0.19.5d** | Medycyna, Nauka, Technologia, Nieruchomości, Obronność, Usługi, karta „Produkcja i linie” |

## Finanse (a)

- **Bank = matka, filie = typ** (decyzja użytkownika): komercyjna, inwestycyjna (tylko bank z giełdy), międzynarodowa, korporacyjna z hipotekami (gracz nic tu nie kupuje), spółdzielcza (tylko bank prywatny lub miejski). Filia w 100% matki, nigdy nie debiutuje, po 4 kw. straty wchłaniana. Przychód i marża banku = suma filii.
- **Bankowość elektroniczna** (badanie) zmniejsza popyt na gotówkę i papier.
- **Finanse:** Pożyczki konsumenckie (Wrona, Lombardex i prywatny Limbard), Rynki kapitałowe (prywatne giełdy skupują spółki i biorą procent od obrotu; dziś XTD i PLU5), Fintech.
- **Księgowość (Usługi, prywatna i giełdowa):** abonament spółek, rywalizacja ceną i jakością; tania księgowość podnosi ryzyko błędu w raporcie i oszustwa. **Jedna firma nie prowadzi ksiąg i audytu tej samej spółki** (audytorzy z 0.18.4 zostają osobno).

## Konsumpcja (b)

- **Żywność:** Rolnictwo (cukier, owoce, zboże, mięso, herbata; często prywatne), Rybołówstwo (nabrzeżne: miejskie, prywatne, giełdowe z udziałem miasta; morskie: statki i paliwo, dużo żywności), Przetwórstwo spożywcze, Słodycze. Napoje i alkohole: piwo (CZ, DE, PL; zboże, maszyny), wino, mocne alkohole (zboże, cukier, drewno), napoje. Dobro `luxury` rozdzielone na wino, mocne alkohole i słodycze.
- **Ustawa rolna (5):** prywatne (bez dopłat), dopłaty bezpośrednie, skomercjalizowane (częstsze debiuty), limit koncentracji ziemi, rolnictwo ekologiczne.
- **Media:** gazety (papier → informacja, maile) i media współczesne (prąd → informacja). Zasięg rośnie przy wydarzeniach i skandalach, spółki kupują reklamę tam, gdzie zasięg jest największy; gazety słabną z czasem i przechodzą na cyfrę. PR w 0.21b.
- **Gaming:** prąd i chipy → gry (zadowolenie) i mały bonus do nauki; startupy średniego ryzyka.

## Przemysł i surowce (c)

- **Surowce:** wydobycie ze strajkami (w 0.21b pełniej) i programem dopłat dla górników, leśnictwo, handel surowcami.
- **Przemysł:** maszyny, hutnictwo, lotnictwo, stocznie (statki i jachty), robotyka przenosi się do Technologii. **Fabryka** to inwestycja: firma robi jedno dobro, a przejęcie daje drugie.
- **Motoryzacja:** samochody, pojazdy użytkowe, pojazdy luksusowe (od klasy średniej wyższej).
- **Chemia:** polimery i guma, nawozy, baterie, materiały wybuchowe i chemia czysta, **chemtech** (paliwo rakietowe; badania: metan, wodór, paliwo stałe).
- **Energia:** umowy na wyłączność na prąd; blok jądrowy w 3 etapach (projekt, budowa przez przetarg do 3 firm, otwarcie); OZE z cyklem pór roku i pogody (startupy); polityki: wsparcie atomu, dopłaty OZE.
- **Transport:** umowy 4–8 kw. z karą, flota zużywająca pojazdy, statki i samoloty, węzły z miast.

**Ścieżki branżowe (z 0.19.3, decyzja użytkownika Q2 2026-11-29: budowane od razu na nowym drzewie, korzystają z wyboru według zwrotu, skali i wsadu z 0.19.3a PR2–PR4):**
- **Górnictwo:** działka → poszukiwania (zastępują zlecenia geologa `deposit` i `site`, `energy.js:37`) → odwierty ujawniające **ryzyko złoża 1–5** → kopalnia → rozwój (szyby, automatyzacja, odpylanie). Próg ryzyka spółki z cech prezesa (ostrożny ≤ 2, zwykły ≤ 3, agresywny ≤ 4, poziom 5 tylko agresywny z zapasem gotówki); za ryzykowną działkę spółka sprzedaje bardziej agresywnej. Ryzyko zmienia awarie i wydajność (poziom 1: 0,5% awarii na kw., poziom 5: 4%, wydajność 100% → 70%). **Złoża się nie kończą i nie ma limitów koncesji** (Q3: „w grze złoża na razie się nie kończą”). Nowa kopalnia dodaje zdolność ogniwa Wydobycie; kalibracja `b = 1` z istniejącymi.
- **Transport i logistyka:** zajezdnia (flota +10%) → magazyn albo terminal (mnożnik zaplecza magazynowego kraju w granicach 0,6–1,6, `chains.js:36`) → centrum logistyczne w mieście z tagiem Węzeł kolejowy albo Port (fracht −2% dla spółek z siedzibą w mieście).
- **Fabryki:** wariant masowa (koszt −5%, bez zmiany asortymentu), modułowa (zmiana dobra w 2 kw., koszt +3%), precyzyjna (tylko w mieście z nauką ≥ 50, marża +2 pp dla kat. 4); do 3 modułów: odzysk ciepła i surowców (prąd −10%, filar E +3), kontrola jakości i R&D (tempo badań +5%), bocznica (fracht lądowy −5%). Koncern paliwowy z umowami współpracy: 0.20.3 K16 (Q4).
- **Makiety:** 65 ścieżka górnicza, 66 fabryka, moduły i transport (numery zarezerwowane w 0.19.3).

## Zdrowie, technologia, obronność, usługi (d)

- **Medycyna:** leki (patenty 20 kw.), sprzęt, szpitale (0.19.2c), biotech (3 fazy kliniczne, mechanika `clinical`), medtech (implanty, diagnostyka, roboty chirurgiczne sprzedawane w przetargach). Ustawa medyczna: prywatne, współfinansowane, państwowe, ubezpieczenie obowiązkowe, miejskie.
- **Prywatna opieka i ubezpieczenia zdrowotne (pomysł użytkownika 2026-11-30, propozycja planowania):**
  - **Prywatna sieć przychodni i szpitali** (podsektor Medycyny „Prywatna opieka”): własne szpitale i przychodnie w miastach (obiekty z 0.19.2c). Przychód = klienci (udział klas średniej wyższej, zamożnej i bardzo zamożnej w mieście) × luka w publicznej opiece (1 − pokrycie opieki z 0.19.2c) × chorobowość (indeks zdrowia miasta z 0.19.2b i zanieczyszczenie z G2a). Najwięcej zarabia w bogatym, ale zanieczyszczonym mieście, nie w biednym powiecie.
  - **Ubezpieczyciel zdrowotny** (abonament; podsektor Medycyny albo Finansów, do decyzji w specyfikacji): przychód ze składek rośnie, gdy publiczna opieka jest słaba (więcej abonamentów), a koszty rosną z chorobowością i epidemiami. Reaguje więc odwrotnie niż sieć przychodni na zanieczyszczenie.
  - **Ustawa medyczna:** „państwowa służba zdrowia” zmniejsza liczbę klientów obu, „szpitale prywatne” ją zwiększa.
  - **Pokusa:** sieć przychodni zarabia na smogu, więc może lobbować przeciw strefie czystego powietrza; ujawnienie to afera w mediach i kara w filarze S ESG.
  - **Kalibracja:** średnia marża jak dla Medycyny (0 ± 0,3 pp); skutek to rozrzut między miastami i fazami, nie stały zysk.
  - **Spółki startowe:** 2 sieci prywatnej opieki i 1 ubezpieczyciel. **Nazwy wymyśla użytkownik** (bez prawdziwych marek, np. bez Medicover i PZU); do czasu nazw w danych tymczasowe oznaczenia.
- **Nauka:** uczelnie (bez dywidend), instytuty (licencje i zlecenia badawcze spółek), Grupy Naukowe z 0.19.2c. Ustawa edukacyjna: publiczne, mieszane, prywatne i poziom finansowania.
- **Technologia:** półprzewodniki, SI (wojskowa z dużą szansą upaństwowienia, naukowa, społeczna), robotyka, telekomunikacja. Kosmiczne i Rozwojowe po eurekach Nauki 2, z miliarderami jako właścicielami.
- **Obronność:** pięć podsektorów, spółki na wszystkich poziomach giełd od Brązowej do Platynowej (dziś 2 + 2 na Platynowej i Złotej), expo: pokaz w 3 konkurencjach, wynik daje kontrakt i kurs.
- **Usługi:** recykling (0.19.3), ochrona, księgowość, dystrybucja, drobne usługi, **pośrednictwo nieruchomości** (2026-11-29): portfel ofert biur i budynków w karcie pośrednika, prowizja 3–5%, rynek wtórny z 0.19.2d BD3.
- **Kawa:** dziewiąty kontrakt towarowy (`coffee` w `commodities.js`) dostaje odbiorców w napojach i gastronomii (0.19.5b; uprawy zagraniczne w 0.23).
- **Produkcja i linie:** dobro, wsad, zdolność, wykorzystanie, koszt jednostkowy, możliwe rozszerzenia.

## Ryzyka

- Graf rośnie (około 12 nowych dóbr). Kalibracja `b = 1` na starcie, średnia odchyłek zero, ≤ 20 ms wzrostu kroku na wersję.
- Zmiany w bankach ruszają kredyty, lokaty i GIG, dlatego 0.19.5a1 jest pierwsza.
- Drzewo dotyka zapisów, Akademii i testów; stare nazwy muszą się tłumaczyć przy wczytaniu.

## Pytania do specyfikacji

1. Czy ustawa rolna, medyczna i edukacyjna to osobne ustawy, czy poziomy „polityki sektorowej” z A5 (0.19.1)?
2. Ile spółek w nowych podsektorach na start (limit `LISTING_SOFT_CAP` 120)?
3. Czy Rybołówstwo i Alkohole dostają po jednej spółce krajowej (propozycja: tak, obie prywatne albo na Brązowej, bo dziś są tylko obce)?
