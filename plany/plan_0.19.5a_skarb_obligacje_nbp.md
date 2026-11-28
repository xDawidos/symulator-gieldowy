# 0.19.5a2 „Skarb, obligacje, NBP i Mennica” — szkic (2026-11-25, odpowiedzi użytkownika 2026-11-26)

Wersja **0.19.5a2** (N9), po **0.19.5a1 Banki** (`plan_0.19.5_sektory_2.md`). **Szkic, nie specyfikacja**: liczby są startowe i niemierzone. Wiersze sprawdzone na `zmiany-AI` (0a2d6d3, po scaleniu 0.19.1a).

## Słowa i decyzje użytkownika (2026-11-25)

Słowa: „w prawdziwym świecie też skarb państwa czasem jest ujemny. Powiążmy to z wypuszczaniem obligacji. Państwo faktycznie powinno dostawać te pieniądze i dodajmy też symulowanie obligacji. Nie tylko gracz ale też boty fundusze, boty gracze i inwestorzy mniejszościowi je wykupują. Trzeba znaleźć źródło problemu z tymi nagłymi spadkami. Wprowadzenie mennicy, która będzie mechanizmem banku państwowego, będzie sztucznie generować pieniądz dla państwa zwiększając inflację. NBP będzie tym sterował, żeby czasem walczyć a czasem stymulować inflację”.

| Nr | Decyzja |
|---|---|
| N1 | Wersja 0.19.5a, razem z bankami (od N9: 0.19.5a2, po 0.19.5a1 Banki) |
| N2 | **Skup + druk awaryjny:** NBP na co dzień skupuje i sprzedaje obligacje na rynku (nowy pieniądz, wpływ na inflację). Mennica drukuje wprost dla skarbu **tylko**, gdy nikt nie kupi emisji, i wtedy inflacja rośnie mocniej |
| N3 | Rentowność rośnie z długiem; progi **55% i 60% PKB** wymuszają cięcia albo podatki; **bez bankructwa państwa** |
| N4 | Najpierw mechanizm emisji (narzędzie NBP i karta w Gospodarce), spółka **MEN** z papierem i maszynami po nim, też w 0.19.5a (L33, `MINT_ACTIVE`) |
| N5 (2026-11-26) | **Usługi publiczne zostają na papierze do 0.20**; dług liczy się z prawdziwej zmiany skarbu |
| N6 | PKB nominalny z wpływów podatkowych × mnożnik (jak w modelu niżej) |
| N7 | Nabywcy: **banki teraz** (z nadpłynności, do 15% aktywów), **inwestorzy zagraniczni dopiero w 0.23** |
| N8 | **Gracz kupuje na emisji bez limitu.** Gra pokazuje rentowność emisji i ile zostało |
| N9 | Podział: **0.19.5a1 Banki** (filie, typy, bankowość elektroniczna z L33), **0.19.5a2 Skarb, obligacje, NBP i Mennica MEN** (S0–S7, SK) |
| N10 | Bony gracza: naprawa błędu na przyszłość i zwrot tylko bonów, które da się znaleźć w stanie gry; ze starych zapisów nic nie odtwarzamy |

## Stan w kodzie (sprawdzone)

| Sprawa | Stan | Skutek |
|---|---|---|
| Zakup | `buyStateBond` (`finance.js:830`) płaci skarbowi (wiersz 837) | dobrze |
| Kupon i wykup | `payBondCoupons` (894) i `checkBondMaturities` (917) obciążają tylko emitenta z `issuerSymbol` | **skarb nigdy nie oddaje długu, pieniądz z niczego** |
| Bony skarbowe | `resolveTBillAuction` (`core.js` ok. 4505–4575) zabiera gotówkę kupującemu, ale **nie dodaje jej do skarbu**; `checkTBillMaturities` (4583) wypłaca 1 000 PLN z niczego | pieniądz znika i powstaje |
| **Bony gracza** (nowe znalezisko) | zakup trafia do `allTBills` (4552), a zapadalność czyta `allBonds` (4588); `allTBills` nie ma innego użycia i nie jest w zapisie | **gracz nie dostaje wykupu bonów** |
| **Obligacje bez spółki** (nowe) | `buyOtherBond` (872): komunalne i pozagiełdowe płacą **skarbowi państwa**, kupon i wykup z niczego | wpływ dla złego podmiotu |
| Emisja | `issueStateBonds` (`core.js:4432`): łącznie 100–450 szt. po 1 000 PLN, losowo, pętla w `main.js:1715` | najwyżej 0,45 mln na serię, potrzeby to setki mln |
| Nabywcy | `ai.js:1734–1760`: tylko `aiCompetitors`, według osobowości (`calm`, `whale`); `payBondOwner` (889) zna gracza i `aiCompetitors` | fundusze botów (`corporation.managers`), banki i ETF-y nie kupią ani nie dostaną kuponu |
| **Inwestorzy mniejszościowi** | to bot `ai6`, `market_maker`, 50 000 PLN na start (`ai.js:80`), handel po 1–9 akcji (1247); jedyny dopisek pieniędzy to festyn (`player.js:1139`). Reszta drobnych akcjonariuszy nie ma konta (wolny obrót) | **nie mają z czego kupować obligacji** |
| Rekord | jeden obiekt na sztukę (`createBondRecord` w pętli, 846); zapis je zwija (`main.js:177`) | emisja 300 mln = 300 tys. obiektów |
| Budżet | `settleSocialBudget` (`core.js:6305`): `publicServices` na papierze; zmianą skarbu są `laborTaxes − benefits`, ministerstwa i linie programów | saldo budżetu ≠ zmiana skarbu |
| Deficyt | `updateBudgetBalance` (6338): premia 0,25 pp po 4 kw., CIT +2 pp albo cięcie po 8 kw. | zastąpi je N3 |
| PKB | jest tylko wzrost (`macro.gdpAnnual`), **nie ma poziomu**; `society.priceLevel` istnieje (5990) | progi 55/60% potrzebują definicji PKB |
| Inflacja | `advanceMacroQuarter` (`core.js:5004`): `0,7 × inflacja + 0,3 × presja`, `macro.shocks.inflation` gaśnie × 0,5; granice −1% i 15% | punkt zaczepienia |
| NBP | `getTaylorRate` (5043), cechy prezesa, `BC_RATE_LIMITS` 0,5–15%, krok 0,5 pp | stopa; brak operacji na rynku |
| Mennica | `MINT_ACTIVE = false` (`goods.js:60`); jednostka grafu bez akcji (`core.js:6528`) | N4 |

**Nagłe spadki skarbu: wynik diagnozy** (`raporty/diagnoza_skarb_0.19.1b.md`, fa98501 na `claude/impl-0191b-spoleczenstwo-fcc7ba`; 18 gier po 81 kw., księga każdego `governmentTreasury` zgodna co do złotówki):
- **Ciągi ujemnych kwartałów daje dopłata do prądu** (`settleEnergySubsidy`, `energy.js:65–72`): różnica ceny rynkowej i ceny z ustawy „Dostawcy energii” razy przychody producentów, **bez limitu** i bez sprawdzenia skarbu; kwota znika ze skarbu. W ujemnych kwartałach 330–438 mln na kwartał wobec CIT 170–270 mln. Kod z 0.17.2.
- **Pojedyncze spadki > 300 mln** (8 w 18 grach): 5 to wezwania przy upaństwowieniu, 3 to dopłata do prądu.
- **Dotacje strat spółek państwowych nie są źródłem** (krajowe 0–3 mln), kryzysy i przetargi są pomijalne.
- **Poprawki zrobiło już 0.19.1c** (gałąź `claude/impl-0191c-porzadki-2d8541`, niescalona), więc **S0 mierzy stan po nich**. Obligacji skarbowych w 18 grach nikt nie kupił, więc kosztu kuponów z niczego nie zmierzono.

## Model (propozycja)

**PKB nominalny (N6).** Na start `PKB = 4 × średnia wpływów (cit + laborTaxes) z 4 kw. / 0,25`; potem × (1 + realny wzrost / 4) × zmiana `priceLevel`. Kalibracja mnożnika 0,25 w części S3. Stała skala, nie suma spółek (nie skacze po debiutach i upadłościach).

**Dług.** Zwijane pozycje zamiast sztuk: `stateDebt[seria] = { typ, stopa, kwartał wykupu, własność: { grupa lub id: nominał } }`. Terminy: 4, 10 i 18 kw. (dziś 10, 25 i 45 minut gry, do przeliczenia w S1). Krótkie bony zostają jako osobny, mały instrument gracza i botów, ale z przepływem do skarbu.

**Budżet (N5).** `publicServices` zostają na papierze do 0.20. Dług, potrzeby emisji i progi liczą się z prawdziwej zmiany `governmentTreasury`, nie z salda `budget.balance`.

**Potrzeby.** Na koniec kwartału: `emisja = max(0, rezerwa − skarb) + wykup następnego kwartału`, plus minimalna emisja referencyjna 0,1% PKB, żeby gracz zawsze miał co kupić. Rezerwa = 1/2 kwartału wpływów. Skarb może być ujemny w trakcie kwartału, a na koniec kwartału wraca do rezerwy dzięki emisji (wykup rolowany).

**Popyt według grup** (na serię, w kolejności rosnącej stopy; rentowność i limit). Inwestorzy zagraniczni dopiero w 0.23 (N7):

| Grupa | Źródło pieniędzy | Limit |
|---|---|---|
| Gracz | gotówka funduszu | **bez limitu (N8)**; widzi rentowność emisji i ile zostało |
| Fundusze botów (`managers`) | gotówka funduszu | ≤ 10% aktywów każdego, według stylu |
| Boty-gracze (`aiCompetitors`) | gotówka powyżej 50 000 | ≤ 20% gotówki, jak dziś według osobowości |
| Inwestorzy mniejszościowi | **konto oszczędności gospodarstw** (nowe) | ≤ 25% salda na serię |
| Banki (z filiami z 0.19.5a1) | nadpłynność ponad rezerwę | ≤ 15% aktywów (N7) |
| NBP | nowy pieniądz | tylko rynek wtórny, limit niżej |

**Oszczędności gospodarstw** (zamknięcie obiegu): wpływ 4% kosztu pracy krajowych spółek (dziś koszt pracy znika w marży, a nic go nie odbiera), odpływ zakupy obligacji. Saldo startowe 8 kw. wpływu. Konto jest osobne od `ai6`, który handluje jak dziś. Pełny obieg płac pozostaje w 0.20 (K2): wtedy to konto się z nim łączy, bez drugiego liczenia.

**Rentowność:** stopa bazowa + premia terminowa (0 / 0,25 / 0,5 pp) + premia długu + presja emisji. Premia długu: 0 do 40% PKB, liniowo do 1 pp przy 55%, do 2,5 pp przy 60%. Presja emisji 0–1 pp, gdy oferty kupujących < 1,2 × emisji. Zastępuje `bondPremium`; `infrastructure.js:384` (premia w PPP) czyta nową rentowność. Wartość serii z `getBondValue` po **bieżącej** rentowności z premią długu (2026-11-29), więc przy długu > 55% PKB i skoku rentowności obligacje tracą na wycenie (pełny mark-to-market w NAV). Duży udział obligacji skarbowych w NAV przy długu > 55% obniża atrakcyjność funduszu dla klientów Odważnych (`brave`) i VIP, żeby parkowanie gotówki w obligacjach nie biło GIG bez ryzyka.

**Kupon i wykup** płaci skarb (`governmentTreasury`), odbiorca zgodnie z rejestrem własności. Nie ma niewypłacalności państwa (N3).

**Progi:** od **55%** ministerstwa −10% przydziału i bez nowych programów; od **60%** co 4 kw. jedno z dwóch (program partii `deficit`): cięcie ustaw społecznych albo CIT +2 pp, aż dług < 55%. Zastępują reguły po 4 i 8 kw. deficytu, żeby kara nie liczyła się dwa razy.

**Operacje NBP na rynku (N2).** Skup zamienia pieniądz na obligacje posiadaczy, sprzedaż odwrotnie. Reguła co kwartał, zależna od inflacji, stopy i luki:
- skup do 1% PKB, gdy inflacja < 1,5% i stopa przy dolnym limicie albo bezrobocie > 8%, albo premia długu > 1 pp;
- sprzedaż do 1% PKB, gdy inflacja > 4%; między nimi brak operacji; stan NBP ≤ 10% PKB (poza drukiem awaryjnym);
- wpływ przez `macro.shocks.inflation`: skup 1% PKB ≈ +0,3 pp szczytu, sprzedaż ≈ −0,3 pp. Cecha szoku: ok. 0,36 szoku to szczyt wpływu, więc kalibracja w S4.
- Kupony od obligacji NBP wracają do skarbu jako zysk NBP (zero netto).

**Druk awaryjny (Mennica, N2).** Dopiero gdy po 3 rundach podnoszenia rentowności część emisji zostaje niesprzedana i skarb jest poniżej rezerwy: druk na brakującą kwotę, ≤ 3% PKB na kwartał. Wpływ mocniejszy: 1% PKB ≈ +1 pp szczytu inflacji. Skutek ma trzymać się granicy 15%. Reszta niesprzedana przechodzi na następny kwartał, a skarb może wtedy zostać ujemny (nadal bez bankructwa).

**Reguła Taylora i prezes.** Stopa bez zmian w kodzie; operacje i druk są drugim narzędziem i dokładają się do inflacji, którą Taylor widzi (skup przy niskiej inflacji, podwyżki po druku). Cechy: Jastrząb (sprzedaż ×1,5, skup ×0,5), Gołąb odwrotnie, Stabilizator (wszystko ×0,5), Partyjniak (25% szans na skup w kampanii), Niezależny Ekspert (reguła bez odchyleń), Etatysta (druk już po 2 rundach), Libertarianin (druk opóźniony o kwartał, w zamian cięcia od razu). Interakcja z `getPartyBankStance` i kryzysami (`getCrisisRateChange`): kryzys ma pierwszeństwo.

**Zachowanie pieniądza.** Każdy zakup, kupon, wykup, skup to przelew między dwoma kontami. Nowy pieniądz powstaje tylko przez NBP i Mennicę, zapisany w `nbp.emission` (suma i kwartały). Test `checkStateMoney`: suma kont objętych obiegiem (skarb, NBP, gracz, boty, fundusze, banki, gospodarstwa) zmienia się wyłącznie o emisję NBP i o znane wpływy i wypływy poza obiegiem. Poza zakresem są anonimowy wolny obrót i handel akcjami, które dziś nie są zamknięte.

**Zapis:** bez migracji starszych zapisów (zasada 2026-11-26); nowa gra startuje z długiem 0. Bony (N10): błąd `allTBills` naprawiony na przyszłość; zwrot tylko bonów znalezionych w bieżącym stanie gry, ze starych zapisów nic nie odtwarzamy (`allTBills` nie jest zapisywane). Pozostałe obligacje bez zmian. Wersja zapisu: następna wolna po 0.19.2d (v33) i zapisach 0.19.3 i 0.19.4.

## Kolejność części

| Część | Zakres | Rozmiar |
|---|---|---|
| **S0** | baza i wyniki `diagnoza_skarb_0.19.1b.md`; pomiar skarbu, emisji, inflacji, gotówki nabywców (czy popyt wystarcza) | S |
| **S1** | zwijane pozycje, kupony i wykup ze skarbu, bony (przepływ do skarbu, naprawa `allTBills`), obligacje komunalne i pozagiełdowe na właściwe konto; `checkStateMoney` | M |
| **S2** | emisja z potrzeb, grupy nabywców i limity, konto oszczędności gospodarstw, rynek wtórny | L |
| **S3** | PKB nominalny, rentowność, progi 55/60%, rolowanie, usunięcie starych reguł deficytu | M |
| **S4** | operacje NBP, cechy prezesa, związek z Taylorem i kryzysami | M |
| **S5** | druk awaryjny i silniejsza inflacja | S |
| **S6** | karta „Dług i NBP” w Gospodarka → Przegląd (dług % PKB, rentowność, nabywcy, emisja, ostatnia operacja, druk), obligacje w Banku; Akademia. Bez objaśnień mechaniki w interfejsie | M |
| **S7** | spółka MEN zastępuje jednostkę grafu z `MINT_ACTIVE` (`core.js:6528`): banknoty (papier, maszyny) i monety (miedź, srebro, złoto), `MINT_ACTIVE`, opłata od NBP, poza giełdą (L33) | M |
| **SK** | zapis, kontrola `raporty/kontrola_0.19.5a2.md` | S |

Całość to **0.19.5a2**, po kontroli **0.19.5a1 Banki** (banki z filiami są nabywcami w S2) i po scaleniu 0.19.1c (poprawki dopłaty do prądu i upaństwowienia). S0 mierzy stan po obu.

## Bramki (do skalibrowania w S0)

| Kryterium | Widełki |
|---|---|
| GIG 20 lat / marże | 10–13% i ±0,3 pp od bazy / 0 ± 0,3 pp |
| Inflacja średnia 20 lat | 2–4%; ≥ 90% kwartałów w −1…8%; > 10% najwyżej w 2% kwartałów |
| Dług > 55% PKB / > 60% | ≤ 25% / ≤ 10% gier (20 lat) |
| Druk awaryjny | ≤ 10% gier w 20 latach, ≤ 4 kw. z rzędu |
| Skarb | ujemny na koniec kwartału ≤ 2% kwartałów; nigdy bez emisji albo druku |
| Udział gracza w emisjach (N8, tylko pomiar) | raport: udział gracza w każdej emisji i w długu; presety „agresywny” i „ostrożny”; jeśli gracz trzyma > 30% długu albo zmienia rentowność > 0,5 pp, wynik idzie do decyzji użytkownika, bez dopisywania limitu |
| Pieniądz | `checkStateMoney` odchylenie 0 (± 1 PLN na kwartał) w każdej grze |
| Czas kroku / zapis | ≤ 900 ms/kw. i wzrost ≤ 10 ms / + ≤ 3% |
| Błędy | 0 w 34 grach |

## Ryzyka

- **Popyt za mały:** gotówka nabywców (banki 2–20 mln kapitału, boty dziesiątki tysięcy) nie pokryje dawnych spadków 300–500 mln na kwartał. Po poprawkach 0.19.1c (dopłata do prądu, upaństwowienie) potrzeby powinny być dużo mniejsze; S0 to mierzy. Jeśli popyt < 30% potrzeb, potrzebne są większe konto gospodarstw albo mniejszy deficyt, a nie większy druk.
- **Gracz sam finansuje emisję (N8):** bez limitu duży fundusz może kupić większość emisji, obniżyć presję na rentowność i zarabiać pewny kupon zamiast ryzyka akcji. Bramka mierzy udział gracza (wyżej); limitu nie dopisujemy.
- **Sprzężenie:** deficyt → druk → inflacja → stopa → kupony → deficyt. Granice: druk ≤ 3% PKB, stan NBP ≤ 10%, cięcia przy 60%.
- **GIG i inflacja:** inflacja > 4% obniża marże spółek (`inflationSqueeze`), więc S4–S5 zmieniają GIG. Każda część z osobną serią.
- **PKB umowny** może dawać progi niepasujące do grywalnych kwot (kalibracja 0,25).
- **Dwa razy liczone kary** (stare reguły deficytu i nowe progi) i podwójne liczenie `publicServices`.

## Czego NIE robić

- Nie robić bankructwa państwa, waluty ani kursu złotego, długu zagranicznego ani ratingu państwa (rating audytora to 0.19.2, PP1 dla miast).
- Nie wprowadzać pełnego obiegu płac (0.20 K2) ani wyceny wszystkich anonimowych rynków.
- Nie dodawać nowych okien modalnych ani tekstów tłumaczących mechanikę w interfejsie.
- Nie maskować wycieku skarbu drukiem; nie stroić GIG innymi wersjami.
- Nie zmieniać reguły Taylora ani progów inflacji spółek w tej części.

## Decyzje planowania (drobne)

| Nr | Decyzja | Uzasadnienie |
|---|---|---|
| S-1 | Zwijane pozycje zamiast obiektu na sztukę | 300 tys. obiektów na emisję nie mieści się w czasie kroku i zapisie |
| S-2 | Konto oszczędności gospodarstw dla inwestorów mniejszościowych, zasilane 4% kosztu pracy | `ai6` ma 50 000 PLN; źródło to koszt, który dziś znika |
| S-3 | Progi N3 zastępują reguły 4 i 8 kw. deficytu | brak podwójnej kary |
| S-4 | PKB nominalny liczony umownie | w grze nie ma poziomu PKB |
| S-5 | Druk tylko po 3 rundach rentowności; NBP nie kupuje wprost od skarbu | N2 |
| S-6 | Naprawa bonów (N10) i obligacji bez spółki w S1 | ten sam obieg pieniądza; znalezione przy czytaniu |
| S-7 | Kupony od obligacji NBP wracają do skarbu | inaczej NBP zarabiałby bez właściciela |
