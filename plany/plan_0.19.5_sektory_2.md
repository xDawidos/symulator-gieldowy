# 0.19.5 „Sektory 2” — szkic zakresu (2026-11-24)

Źródło: lista użytkownika z 2026-11-24 (pełne słowa w `lista_2026-11-24.md`). Decyzja użytkownika: przebudowa sektorów wchodzi **w serii 0.19**, przed Nauką 2 (0.19.6) i bramką (0.19.7). Szkic, nie specyfikacja: przed kodem powstaje `plan_0.19.5_specyfikacja.md`.

Cel: nowy porządek spółek **grupa → sektor → podsektor → mechanika**, z własnym wsadem, produktem i zachowaniem każdego podsektora. To, co już jest w grafie 0.18 (`goods.js`), rozszerzamy, a nie piszemy od nowa.

## Podział (propozycja)

| Wersja | Zakres |
|---|---|
| **0.19.5a** | Rejestr czterech poziomów, migracja zapisu, **Finanse** (banki z filiami, księgowość, mennica, windykacja i lombardy) |
| **0.19.5b** | **Konsumpcja** (żywność, turystyka, media, gaming) |
| **0.19.5c** | **Przemysł i surowce** (przemysł, surowce, chemia, energia, budowlany, transport) |
| **0.19.5d** | **Zdrowie i nauka, Technologia, Nieruchomości, Obronność, Usługi** oraz karta „Produkcja i linie” |

Każda z osobnym pomiarem GIG i marż. Razem to XL, około 4 wersji po 8–9 części.

## Rejestr (0.19.5a)

- `SECTOR_GROUPS` (8 grup, `core.js:1836`) i `SECTORS` (21 sektorów) zostają jako klucze danych. Dochodzi poziom **podsektor → specjalizacja** (`subsectors[x].specs`) i wyświetlane drzewo.
- **Przeniesienia w drzewie:** Rybołówstwo i Alkohole stają się podsektorami Żywności, Motoryzacja podsektorem Przemysłu, Wydobycie i Leśnictwo przechodzą do nowego sektora Surowce, „Badania” stają się „Nauka”. Migracja segmentów w zapisie: stara nazwa → nowa para sektor i podsektor (tabela w kodzie, test na starym zapisie).
- **Ryzyko:** profil sektora (beta, C/Z, marża, wzrost) wisi na nazwie sektora. Podsektor bez własnego profilu odziedziczyłby profil Żywności zamiast Alkoholi, więc każdy przeniesiony sektor zabiera swój profil jako profil podsektora. Bramka: marże i C/Z przeniesionych spółek ±0,3 pp.
- **Brak w drzewie użytkownika, do decyzji:** Dobra konsumpcyjne, Telekomunikacja, Handel surowcami, Fintech. Propozycja: Dobra konsumpcyjne → Usługi (Dystrybucja), Telekomunikacja zostaje w Technologii, Handel surowcami w Surowcach, Fintech w Finansach.

## 1. Finanse (0.19.5a)

**Bankowość (decyzja użytkownika):** bank to spółka-matka, specjalizacje to **filie** w 100% matki: komercyjna (konta, lokaty, pożyczki, banki internetowe), inwestycyjna (emisje i obsługa spółek), międzynarodowa (spółki i emisje zagraniczne, waluty), korporacyjna (konta i kredyty spółek, hipoteczne; gracz tu nie kupuje).
- **Status prawny dotyczy matki:** komercyjna filia w każdym banku (giełda, prywatny, miejski); inwestycyjną zakłada tylko bank z giełdy; spółdzielcza tylko w banku prywatnym lub miejskim. Nowe banki powstają wyłącznie jako miejskie i wchodzą na giełdę debiutem.
- Filia nigdy nie debiutuje. Słaba filia (strata 4 kw.) jest wchłaniana przez matkę z kosztem. Przychód i marża banku = suma filii.
- **Stan w kodzie:** trzy podsektory banków, bank dostaje jeden (`core.js:1849`); filie banków zagranicznych (`finance.js:2339`) to coś innego i zostają jako wejście nowego banku. Nazwa „filia” w tym miejscu zmienia się na „oddział banku zagranicznego”.
- **Badanie „Bankowość elektroniczna”** zmniejsza popyt na gotówkę, a przez to na papier z mennicy (`cash`, `paper`).

**Finanse:** Pożyczki konsumenckie, Rynki kapitałowe, Fintech, **Księgowość** (nowy: prywatne i giełdowe, spółki płacą abonament za rozliczenia; firmy rywalizują ceną i jakością; tańsza księgowość = wyższe ryzyko błędu w raporcie).
- **Windykacja (Wrona)** skupuje długi spółek, gracza, botów i funduszy za 90% wartości (dziś płaci 40% kwoty albo koszt przejęcia, `executeDebtTransfer`, więc 90% mocno zmienia jej zarobek i wymaga strojenia). Źródła: banki i lombardy.
- **Lombardy:** Lombardex pożycza funduszom pod zastaw akcji (100–105% wartości) i sprzedaje zastaw za 90–95%. Nowa spółka **prywatna Limbard** na tych samych zasadach.
- **Rynki kapitałowe:** prywatne giełdy skupują spółki i wystawiają je u siebie, biorą procent od obrotu (dziś operatorzy XTD i PLU5).
- **Mennica (MEN):** jedna spółka państwowa na państwo, nigdy prywatyzowana, jako jedyna produkuje pieniądz z papieru i maszyn. W kodzie jest wyłączony eksperyment (`MINT_ACTIVE = false`); włączenie daje odbiorcę złotu i srebru (dziś złoto nie ma odbiorcy przemysłowego).

## 2. Konsumpcja (0.19.5b)

| Sektor | Podsektory i specjalizacje | Wsad → produkt |
|---|---|---|
| Żywność | **Rybołówstwo:** nabrzeżne (miejskie, prywatne, giełdowe z udziałem miasta), morskie (prywatne, giełdowe) | nabrzeżne: mało wsadu → mało żywności; morskie: statki, paliwo → dużo |
| | **Alkohole:** piwo (CZ, DE, PL), whiskey (US, SE), wino (FR, CH, CN) | zboże + maszyny / zboże + cukier + drewno / owoce + drewno → zadowolenie i część konsumpcji |
| | **Słodycze** | dużo cukru → zadowolenie, mało konsumpcji |
| | **Rolnictwo** (często prywatne): cukier, owoce, zboże, mięso, herbata (JP, CN, TW) | nawozy, paliwo, maszyny → surowce spożywcze |
| Turystyka | jeden podsektor | bonus za połączenie giełd (jest w 0.16.3), mała premia za zakupy akcji przez boty z innych państw i gracza, popyt klas średniej wyższej i wyższych |
| Media | gazety, media współczesne | gazety: papier → informacja, maile do gracza; współczesne: prąd → informacja; sezonowość i duże wydarzenia |
| Gaming | — | prąd, półprzewodniki → gry (zadowolenie) i mały bonus do nauki; często startupy średniego ryzyka |

- **Nowa ustawa rolna (5 opcji):** rolnictwo prywatne (bez dopłat, mniej debiutów), dopłaty bezpośrednie (tańsze płody, wyższe zyski spółek), rolnictwo skomercjalizowane (więcej debiutów); propozycje planowania: limit koncentracji ziemi, preferencja dla upraw ekologicznych.
- **Propozycja dla mediów współczesnych (mechanika nieokreślona u użytkownika):** zasięg rośnie przy wydarzeniach i skandalach, a spółki płacą za reklamę tam, gdzie zasięg jest największy. Pełne powiązanie z PR w 0.21b.
- Nowe dobra: cukier, owoce, mięso, ryby, whiskey, wino, słodycze, gry, informacja. Dziś wino, whiskey i słodycze są jednym dobrem `luxury`, które się rozdziela.

## 3. Przemysł i surowce (0.19.5c)

| Sektor | Podsektory | Wsad → produkt i mechanika |
|---|---|---|
| Przemysł | Maszyny; przemysł ciężki (huty, fabryki); Motoryzacja (samochody, pojazdy, luksusowe); spożywczy; lotniczy; stocznie | maszyny, stal, pojazdy, samoloty, statki; **fabryki** jako inwestycja: firma z fabryką robi jedno dobro, przejęta spółka oddaje swoje; lotnictwo ≤ 3 spółki, nowe są wchłaniane; stocznie głównie miejskie, prywatne i państwowe, statki także dla klasy wyższej; luksusowe auta od klasy średniej wyższej |
| Surowce | wydobycie (i Leśnictwo, Handel surowcami) | strajki blokujące wydobycie, program dopłat dla górników z budżetu |
| Chemia | obecne + **Chemtech** (paliwo rakietowe, dobro `rocket_fuel`) | chemtech szuka nowych sposobów produkcji (badania: paliwo metanowe, wodorowe, stałe) i zaopatruje Kosmiczne i rakiety Obronności; chemia: siarka, ropa, uran, papier → propozycja: materiały wybuchowe dla wydobycia i obronności, chemikalia czyste do półprzewodników, nawozy, guma |
| Energia | jądrowa, OZE, rafinerie, tradycyjne (węgiel, gaz) | umowy na wyłączność na prąd, nowe bloki jako inwestycje; **jądrowa** w 3 etapach: projekt (nauka), budowa (przetarg do 3 firm), otwarcie (dużo prądu, trochę niezadowolenia); OZE: startupy, nieregularna produkcja (cykl pór roku i pogody); polityki: wsparcie atomu, dopłaty OZE |
| Budowlany | magazyny, biura, infrastruktura, nieruchomości, galerie | buduje dla państwa, miast i spółek (budynki z 0.19.2d) |
| Transport i logistyka | lądowy, morski, lotniczy, logistyka | **propozycja rozwinięcia:** umowy przewozowe 4–8 kw. z ceną i karą za opóźnienie; przewoźnik ma flotę (pojazdy, statki, samoloty), która zużywa się i ogranicza obsługę; węzły z miast (Port, Węzeł kolejowy, lotnisko) |

Etapy bloku jądrowego częściowo istnieją (mechanika `nuclear` z T2 i zgody UEiE), więc rozszerzamy istniejącą budowę.

## 4–8. Zdrowie, Technologia, Nieruchomości, Obronność, Usługi (0.19.5d)

- **Medycyna:** farmaceutyki, sprzęt medyczny, szpitale (z 0.19.2c). Ustawa medyczna: prywatne, współfinansowane, państwowe, i propozycja: ubezpieczenie obowiązkowe, szpitale miejskie.
- **Nauka:** uniwersytety (nauka i edukacja, bonus do rozwoju spółek „obok” za opłatą, ustawa edukacyjna: publiczne, mieszane, prywatne i poziom finansowania, bez dywidend, dwie uczelnie nie stoją obok siebie), instytuty (maszyny, siarka → nauka; propozycja: odkrycia sprzedawane jako licencje, zlecenia badawcze spółek), **technologia** (medtech i biotech). *Rozwinięcie propozycja:* biotech = badania kliniczne w 3 fazach z ryzykiem (istnieje mechanika `clinical`), lek przełomowy daje patent na 20 kw.; medtech = implanty, diagnostyka SI, roboty chirurgiczne, wymagają chipów i sprzętu, sprzedają szpitalom przez przetargi.
- **Technologia:** półprzewodniki (metale, dużo prądu, baterie, zanieczyszczenie, badania wydajności i czystości); **SI** (startupy z dużym kapitałem): wojskowa (bonusy dla Obronności, duża szansa upaństwowienia), naukowa (współpraca i tańszy dostęp), społeczna (trochę konsumpcji, umowy na wdrożenia); robotyka (roboty jako dobro `robots`, już jest); Kosmiczne i Rozwojowe: pojawiają się po eurekach Nauki 2 (0.19.6), finansują je miliarderzy z dużymi udziałami, zaczynają jako startupy.
- **Nieruchomości:** magazyny, biura, galerie, mieszkania, użytkowe. Budynki z 0.19.2d; państwo kupuje mieszkania, a galerie rozprowadzają konsumpcję (0.19.2b G4).
- **Obronność:** drony, **broń, rakiety, pojazdy wojskowe, ochrona** (dziś tylko drony: `core.js:1904`, i 4 spółki na Złotej i Platynowej). Rakiety: samoloty i paliwo rakietowe; pojazdy: pojazdy; ochrona: zużywa bezpieczeństwo, podpisuje umowy ze spółkami i zmniejsza ryzyko strajków (agencje rozwija 0.21b). Produkt: bezpieczeństwo dla państwa i obywateli. Nowe spółki na wszystkich poziomach giełd (od Brązowej do Platynowej). **Expo:** roczne targi zbrojeniowe już są (`companies.js:9907`); rozwinięcie: pokaz 3 konkurencji (strzelnica, pojazd, dron), spółka zaprasza partnerów, wynik daje kontrakt i kurs, nieudany pokaz obniża pozycję.
- **Usługi:** recykling (wchodzi już w 0.19.3), dystrybucja i handel detaliczny, propozycje planowania: catering i pranie, wypożyczalnie sprzętu. „Usługi rozprowadzają wyprodukowane towary i potrzeby” to rola z 0.19.2b G4.
- **Karta „Produkcja i linie” (L31):** spółka pokazuje swoje linie (dobro, wsad, zdolność, wykorzystanie, koszt jednostkowy) i możliwe rozszerzenia.

## Ryzyka

- Nowe dobra zwiększają graf (dziś 35 dóbr). Zasada: kalibracja `b = 1` na starcie, odchylenie o średniej zero, czas kroku ≤ 20 ms wzrostu na wersję.
- Migracja nazw sektorów dotyka zapisów, testów i Akademii.
- Zmiany w bankach wpływają na kredyt, lokaty i GIG (0.19.5a ma pierwsza, żeby dało się je odseparować).

## Pytania do specyfikacji

1. Co z Dobrami konsumpcyjnymi i Telekomunikacją (propozycja wyżej)?
2. Czy mennica ma być notowana, czy poza giełdą (propozycja: poza giełdą, w widoku Państwa)?
3. Czy ustawa rolna, medyczna i edukacyjna to osobne ustawy, czy poziomy jednej „polityki sektorowej” z A5 (0.19.1)?
4. Ile spółek w nowych podsektorach na start (limit liczby spółek `LISTING_SOFT_CAP` 120)?
