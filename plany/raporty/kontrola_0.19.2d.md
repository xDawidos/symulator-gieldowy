# Kontrola 0.19.2d — Budynki i działki (raport czatu kodu)

Gałąź `claude/impl-0192d-budynki-65d5f6`, przewinięta (`--ff-only`) z 1f14cfe do 56524d9 (`zmiany-AI` po 0.19.2c), nie scalona. Specyfikacja: `plan_0.19.2_specyfikacja.md` (0.19.2d z dopiskami z 1f14cfe), makiety 58–60, polecenie dyrygenta (bez migracji, drobne z kontroli 0.19.2c, progi Giniego bez zmian).

Testy: **1387/1387** (start 1367/1367). Zapis v32 → v33 bez migracji.

## Commity

| Część | Commit | Treść |
|---|---|---|
| BD0a | 972fedf | szpitale z D7 w punktach i w `c.hospitals`; numery faz wielkich imprez w kółkach przy 800 px; czynsz REIT-ów biurowych z drugą stroną był już w 01a858e (tylko odnotowane) |
| BD0 | 13effbd | sonda `bld` (`tests/przebiegi.html`), `sonda_budynki.mjs`, `raporty/diagnoza_budynki_0.19.2d.md` |
| BD1 | 4d0617f | `buildings.js`: biura (5 poziomów, sloty 0/2/4/6/8, najem albo własność, ulepszenia), biurowce i kampusy w punktach miast, komfort pracy, afery biurowe, mieszkania |
| BD2 | ef9374f | działki (2–6 na miasto, rezerwują punkty, budowa je zużywa), szara strefa z ryzykiem i karą |
| BD3 | 7e0e5a0 | aktywa stałe przy przejęciach (wartość godziwa), konsolidacja biur na budynkach, rynek wtórny biur |
| BD1a | 6ee489d | poprawka: zatrudnienie spółki powstaje przed jej biurami (przedtem w grze wszystkie biura startowały jako garaż, komfort 13); test padał przed poprawką |
| BD4 | 7f202cb | współfinansowanie infrastruktury |
| BD5 | 94c450c | spółki miejskie z miastem, zapowiedź debiutu, `LISTING_SOFT_CAP` |
| BD6 | 7619d27 | interfejs 58–60, Akademia, zapis v33 |
| strojenie | 84abc1d | działki botów wracają na rynek po 12 kw., działki państwa bez rezerwacji punktów, zakupy botów 0,04 → 0,02, afery 0,006 → 0,003 |

## Serie

Wszystkie bez interfejsu, 6 naraz, te same ziarna: 24 × 6,5 roku (1000–1023), 20 × 20 lat (2000–2019). Każda seria na kopii kodu z commitu (`_baza`, `_k2`, `_k3`, `_k4`).

| Seria | Kod | GIG 20 lat | GIG 6,5 roku | Uwagi |
|---|---|---|---|---|
| BD0 | 972fedf | 9,70% (SE 0,33) | 9,25% (SE 0,84) | baza |
| k2 | ef9374f (BD1–BD2) | 9,69% | 10,64% | błąd: biura na starcie to garaże (komfort 13), afery 81 na grę, 1,95 miasta ponad pojemność |
| k3 | 6ee489d (BD1a) | 8,68% | 9,05% | start poprawny; działki botów blokują punkty: 3,4 miasta ponad pojemność |
| **końcowa k4** | **84abc1d** | **8,75% (SE 0,42)** | **9,35% (SE 0,77)** | pojemność jak w bazie |

## Bramki (seria końcowa k4 wobec BD0)

| Kryterium | Widełki | Wynik | Ocena |
|---|---|---|---|
| GIG 20 lat | 10–13% | 8,75% | **poza** (baza BD0 też poza: 9,70%) |
| GIG 20 lat wobec BD0 | ±0,3 pp | −0,96 pp (SE 0,53) | **poza co do średniej**, 1,8 SE |
| GIG 6,5 roku wobec BD0 | ±0,3 pp | +0,10 pp (SE 1,14) | OK |
| `earningsIndexCagr` 20 lat | — | 4,17% → 4,10% (−0,08 pp, SE 0,33) | wyniki spółek bez zmian |
| Marże 20 lat | 0 ± 0,3 pp | +0,19 pp (SE 0,40), 16 sektorów | OK |
| Marże 6,5 roku | 0 ± 0,3 pp | −0,21 pp (SE 0,27), 16 sektorów | OK |
| Wyniki spółek na starcie | ± 0,1 pp | zmiana kosztu biur na starcie = 0 (test); w kw. 1 sonda: 0,04% przychodu | OK |
| Miasta ponad pojemność, koniec 20 lat | baza 0,35 | 0,00 (połowa gry 0,20) | OK |
| Czas kroku 6,5 roku | ≤ 900 ms/kw. | 895 ms (6 naraz, bez interfejsu; baza 973) | OK, ale nie ten pomiar co w bramce |
| Wzrost kroku (pary tych samych ziaren, z interfejsem) | ≤ 20 ms | **nie mierzone** | brak |
| Zapis | + ≤ 5% | 20 lat +0,3%, 6,5 roku +2,7% | OK |
| Błędy | 0 | 0 błędów JS, 0 naruszeń niezmienników, 0 ujemnej gotówki w 44 grach | OK |

### GIG

Wyniki spółek się nie zmieniły (`earningsIndexCagr` −0,08 pp), marże sektorów są w widełkach, a GIG 20 lat spadł o 0,96 pp (1,8 SE). Spadek jest więc po stronie wyceny, a nie wyników. Polecenie każe dostroić GIG najmniejszą zmianą, jeśli seria końcowa da < 10%. **Tego nie zrobiłem.** Nie mam rozdzielenia przyczyny, a każda dźwignia wyceny to osobna seria potwierdzająca. Do sprawdzenia przyczyny: afery biurowe (filar S, 35 na grę), więcej spółek miejskich w wojewódzkich i powiatowych (debiuty), koszt przeprowadzek przy podnoszeniu poziomu biur (w kosztach, nie w aktywach). Baza 0.19.2c już była poniżej 10% (9,70%). Decyzja do dyrygenta: strojenie teraz (którą dźwignią) albo przyjęcie.

## Sonda budynków (k4, 20 lat)

| Chwila | Wolne punkty (średnio / najmniej) | Wykorzystanie | Najem / własność | Poziom biur | Komfort | Afery (narastająco) | Działki (w ofercie) |
|---|---|---|---|---|---|---|---|
| start | 13,8 / 3,1 | 70,1% | 32 / 46 | 2,39 | 52,0 | 0,3 | 44 |
| połowa | 9,8 / −3,2 | 76,7% | 60 / 95 | 2,17 | 50,2 | 15,1 | 92 |
| koniec | 9,9 / 0,9 | 75,9% | 79 / 143 | 2,06 | 49,0 | 35,1 | 108 |

Działki na grę: sprzedane 17,4 (spółki 11,7, REIT 2,2, państwo 3,6), z szarej strefy 0,3, wykryte 0,1, zużyte pod budowę 0,1. Współfinansowanie: 0 zbiórek w seriach, bo zbiórka startuje przy wolnych punktach < 10% puli, a po strojeniu miasta tego progu nie przekraczają.

## Decyzje i liczby zmienione wobec specyfikacji

1. **Otwarte pytania z makiet 58–60 (rozstrzygnięte bez pytania, specyfikacja i makiety):** biura spółek bez kontroli funduszu są tylko do odczytu (notka 60, blok Biura tylko w Zarządzaniu przy kontroli > 50%). Działki kupuje kasa spółki pod kontrolą funduszu (makieta 58, kupujący w specyfikacji: spółki, miasto, REIT, państwo), bez zakupu z konta prywatnego.
2. **Punkty biur:** biurowiec 2 punkty i 5 miejsc (poziom 2–3 zajmuje miejsce, poziom 4 cały budynek), kampus 4,5, garaż 0. To zamiast tabeli 0 / 0,4 / 1 / 2–3 / 4–5, bo makieta 58 liczy „Biurowce” jako budynki (9 × 2). Warsztaty komunalne zajmują 1 punkt na spółkę miejską w mieście.
3. **Koszt biur w wyniku:** liczy się tylko zmiana wobec dnia założenia biur (`stock.offK`). Najem jest droższy, własność kosztuje 60% czynszu, wartość godziwa to 50 kwartałów czynszu (8% rocznie). Czynsz to 220 PLN na pracownika biurowego na kwartał w Stolicy (wojewódzkie 0,7, powiatowe 0,45). Pracownicy biurowi stanowią 6% zatrudnienia, oddział ma 1/4 ludzi siedziby.
4. **Poziom startowy biura** wynika z liczby pracowników biurowych. Własność przypada na garaż, poziomy 4–5 i 20% poziomów 2–3. Boty podnoszą poziom przy zatłoczeniu > 1,1 (szansa 25% na kwartał, gotówka ≥ 3 × koszt). Ulepszeń boty nie kupują.
5. **Komfort i afery:** komfort to poziom, ulepszenia, zatłoczenie (−60 na każdą jednostkę ponad miejsca, najwyżej −40) i trafienia. Afera ma szansę 0,3% na kwartał, ×2,5 przy prezesie `ignorant`, ×2,5 przy „Wyzysku”, ×1,5 przy komforcie < 40, a Ochrona daje ×0,8. Skutki afery: komfort biura −15 i filar S −4 na 8 kw., zadowolenie pracowników −8. Komfort nie zmienia jeszcze wyniku (czyta go 0.19.3).
6. **Działki:** ceny bazowe 400 / 260 / 240 tys. PLN (biurowiec, magazyn, fabryka), szczeble 1 / 0,4 / 0,18, korekta za infrastrukturę i tag. Szara strefa ma upust 20–40%, a oferty pojawiają się przy korupcji ≥ 20 oraz zawsze w mieście bez wolnych punktów. Wykrycie: kara 50% ceny do skarbu, unieważnienie, burmistrz −5, filar G −5 na 8 kw.
7. **Konsolidacja (G1a na budynkach):** wybór (a) podnosi większe biuro o poziom (koszt przeprowadzki albo różnica wartości), a zbędne biuro idzie do sprzedaży. Wybór (b) daje komfort −10 na 4 kw. Gdy podniesienie jest niemożliwe, zostaje dawne 2% przychodu.
8. **Spółki miejskie:** statusy to miejska / obligacje / debiut / notowana, bez „OTC”. Obligacje to na razie tylko status z kuponem (stopa kredytu + 1 pp), bez przepływów. Polityka „Spółki miejskie” zasila najwyżej 3 spółki miasta.
9. **Interfejs:** blok Biura stoi **pod** blokiem siedziby i oddziałów z 51 zamiast go zastępować, bo testy 51 (licznik, inwestycje przy oddziałach) zostały bez zmian. Okno „Miasta” ma już zakładkę najwyższego poziomu „Spółki miejskie”, a nowa podzakładka karty miasta jej nie usuwa. Zrzut przy 800 px (karta Warszawy, Nieruchomości) nie ma przewijania w poziomie ani błędów w konsoli.
10. **Zmienione testy (zamierzone zmiany):** wersja zapisu 32 → 33 (8 asercji). 0.15.4 P7 i 0.15.6 E4: Stolica ma 11 spółek miejskich (było 9), a debiut następuje 2 kw. po zapowiedzi.

## Czego nie zrobiłem albo nie sprawdziłem

- **Strojenie GIG** (opis wyżej) i rozdzielenie przyczyny spadku.
- **Pary czasu kroku** z interfejsem (≤ 20 ms). Mierzyłem tylko ms/kw. w seriach równoległych.
- Gra z graczem (kupno działki, ulepszenia, sprzedaż biura, współfinansowanie) sprawdzona tylko w testach DOM i na jednym zrzucie. Bez zrzutu 375 px.
- Współfinansowanie nie uruchomiło się w seriach (próg 10% wolnych punktów).
- Pośrednik nieruchomości (0.19.5d), generator nazw z dzielnic w `cities_data.js` (są nazwy ogólne).

## Decyzja użytkownika (2026-12-01)

GIG 20 lat 8,75% (−0,96 pp wobec bazy BD0, wyniki spółek bez zmian): **przyjęty bez strojenia** w 0.19.2d.

## Poprawki po kontroli (`przeglad_0.19.2d.md`, 2026-12-01)

| Commit | Treść |
|---|---|
| e003db6 | **B1:** `municipalCompanies` i `privateCompanies` w zapisie i przy wczytaniu (zapis dalej v33); test: zapis → wczytanie daje tę samą liczbę spółek miejskich i prywatnych oraz `getCityMunicipalCount` w Stolicy i Krakowie |
| 4810424 | blok Biura przy 800 px w parach etykieta–wartość (zrzut: garaż i piętro w biurowcu, bez przewijania w poziomie); współfinansowanie: limit 30% kosztu dla wszystkich spółek łącznie (test BD4 rozszerzony); spółki miejskie na obligacjach: status „obligacje komunalne” bez kuponu (kupon w 0.19.5a2) |

Testy: **1388/1388**. Bez serii (polecenie dyrygenta).
