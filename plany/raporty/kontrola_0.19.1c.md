# Kontrola 0.19.1c — Porządki z gry (ZK)

Gałąź `claude/impl-0191c-porzadki-2d8541` od `zmiany-AI` (1eb4859), nie scalona. Specyfikacja: `plany/plan_0.19.1c_specyfikacja.md`, makiety 61–63, diagnoza skarbu: `diagnoza_skarb_0.19.1b.md` (gałąź `claude/impl-0191b-spoleczenstwo-fcc7ba`, fa98501).

Testy: **1279/1279** (start 1249/1249). Zapis v28 → v29. Kod końcowy serii: a3791ea.

**Serie**

| Seria | Kod | Gry |
|---|---|---|
| B20, B65 | 0.19.1b (pliki k, f, cz z poprzedniej wersji) | 22 × 20 lat, 54 × 6,5 roku |
| S65 | po S1–S3 i S5, **bez limitu dopłaty do prądu** | 24 × 6,5 roku |
| Z365 | po Z3, te same ziarna co S65 | 24 × 6,5 roku |
| Z865 | po Z8, te same ziarna | 24 × 6,5 roku |
| K65, K20 | kod końcowy | 24 × 6,5 roku (ziarna S65), 10 × 20 lat |
| cz | 1eb4859 i kod końcowy, szeregowo, z interfejsem, te same ziarna | 6 par × 6,5 roku, 4 pary × 20 lat |
| W | kod końcowy, fundusz śledzi GIG | 8 × 2 lata |

## Bramki

| Kryterium | Widełki | Wynik | Ocena |
|---|---|---|---|
| GIG 20 lat | 10–13% | 10,68% (SE 0,60) | OK |
| GIG 20 lat wobec bazy | ±0,3 pp | +0,22 pp (SE 0,67) | OK co do średniej; SE większe od progu |
| GIG 6,5 roku wobec bazy | ±0,3 pp | K65 10,25% (SE 0,85); wobec S65 10,47%: −0,22; wobec B65 9,15%: +1,10 (SE ok. 1,0) | wobec S65 OK; wobec B65 **poza, w szumie** |
| GIG po Z3 (stop loss) | ±0,3 pp | wynik identyczny z S65 w każdej obejrzanej mierze | OK (bez zleceń gra się nie zmienia) |
| GIG po Z8 (PRV) | ±0,3 pp | 9,24% (SE 0,60) wobec 10,47% (SE 0,82): −1,23 pp | **poza, ok. 1,2 SE**; K65 na tych samych ziarnach wraca do 10,25%, więc to prawdopodobnie szum |
| Marże 6,5 roku | 0 ± 0,3 pp | −0,09 (SE 0,23) | OK |
| Marże 20 lat | 0 ± 0,3 pp | **−0,80 (SE 0,51)**, 9 sektorów | **poza, 1,6 SE**. Mechanizm możliwy: po limicie dopłaty drożeje prąd (patrz niżej). Marża końcowa +0,24 pp. Do obserwacji |
| Krok | ≤ 900 ms/kw. | 6,5 roku 790 ms; **20 lat 1094 ms** (baza 1179) | 6,5 roku OK; 20 lat ponad progiem jak w bazie |
| Wzrost kroku (pary) | ≤ 20 ms (specyfikacja ≤ 5) | −18 (SE 23) i −85 (SE 43) | OK |
| Cechy prezesów (Z9) | 0 ± 0,1 pp | K20: jawny −0,027, propagandysta +0,033, oszczędny 0,000; K65: −0,056 / +0,035 / 0,000 | OK |
| Nagrody ≤ 25% wpływów (Z1) | ≤ 25% | **nie sprawdzone rzetelnie**, patrz niżej | **niespełnione w pomiarze bez gracza** |
| Progi Giniego 5–20% kwartałów (S4) | 5–20% | 0% (zakres 0,293–0,303) | **niespełnione, zostawione** (patrz S4) |
| Skarb ujemny | usunąć błędy | 0 kwartałów w 10 grach × 20 lat (baza 53 kw. w 4 z 22 gier) | OK |
| Spadki skarbu < −200 mln na grę | – | 0,60 (baza 1,18); < −300: 3 w 10 grach (baza 13 w 22) | mniej, nie zero (patrz niżej) |
| Błędy | 0 | 0 błędów JS i 0 naruszeń niezmienników we wszystkich grach | OK |
| Zapis | – | −5,3% (20 lat), −0,8% (6,5 roku); migracje v28 → v29 z testami | OK |

## Część S

- **Źródło spadków.** Diagnoza 0191b: ciągi ujemnych kwartałów robi dopłata do prądu bez limitu, pojedyncze spadki głównie upaństwowienie. Dotacje strat krajowych 0–3 mln, kryzysy ok. 0.
- **S1.** Dopłata do prądu: najwyżej 15% kwartalnej bazy podatkowej i tylko z dodatniego skarbu, niepokryta część wraca do ceny. Wezwania państwa liczone razem (≤ 50% skarbu), rundy kupują najwyżej za saldo ministerstwa i dodatni skarb, zakup pakietu ≤ 25% skarbu, dotacja przez `takeFromTreasury`. Dotacje spółek zagranicznych nie zależą od polskiego skarbu (osobny test; pierwszy wariant poprawki to psuł).
- **15% nie jest strojone.** W K20 dopłata działa w 74% kwartałów, średnio 15 mln (najwyżej 65), a **w 52% kwartałów siedzi na limicie**. Ustawa „Mieszana” często nie dowozi więc obiecanej ceny. Decyzja: limit, próg 1,15 (stały, nie rośnie z inflacją) albo obligacje w 0.19.5a.
- **Co zostało.** Najgorszy spadek −777 mln to wezwanie za 786 mln przy skarbie 2 443 mln (32%, zgodnie z regułą 50%). Dwa spadki ok. −305 mln nie są wezwaniem, pakietem, kryzysem ani prądem; pasują raty „Narodowego Atomu” (−255, `companies.js` `payNuclearInstallment`) i interwencja rządu. Tego nie zmieniałem i nie mierzyłem po nazwie.
- **S2.** Saldo bierze przydział nominalny; cięcie 10% przy deficycie nadal je zmniejsza (specyfikacja tego nie mówi, ale bez tego cięcie nie działałoby na saldo). Kwartał bez CIT zeruje wydatki usług.
- **S3.** Podatek najwyżej z dodatniej gotówki w PLN; boty zagraniczne (gotówka w walutach) w praktyce go nie płacą. **Wycena 23,4 mld PLN: nie odtworzona.** Największy pakiet zagraniczny bota w 10 grach × 20 lat to 0,25 mln PLN, najniższa gotówka −23 PLN. W kodzie zakupów, splitów i wyceny nie znalazłem błędu. Zapis kontroli miał pakiety wymuszone z konsoli, więc źródło zostaje nieustalone. Zapis z botem na −27,7 mld nie jest naprawiany.
- **S4 (Gini) zostawione.** W 22 grach × 20 lat odchylenie od startu wynosi −0,008…+0,004 (mediana −0,0007), a progi są niesymetryczne (−0,02 i +0,08). Jedno k nie daje 5–20% obu naraz: k = 6: niskie 11,8%, wysokie 0%; k = 24: niskie 45,8%, wysokie 0,3%. Sam stan „niskie” dawałby rządowi stały plus. Propozycja: k = 10 i progi z rozkładu (ok. 0,265 i 0,31) albo przesunięcie odchylenia do średniej; to zmiana progów i makiety 43, decyzja dyrygenta. Udziałów partii nie mierzyłem, bo nic się tu nie zmieniło.
- **S5.** Sonda: `sub` (tylko krajowe), `cri`, `ten`, `pak`, `en` na kwartał, największy bot zagraniczny, reakcje Z9, wpływy konta prywatnego.

## Z1: wpływy konta prywatnego

Sonda nie ma gracza. Wpływy w 2 latach to 0–500 PLN (udział w opłacie ok. 0, premia za wyniki do 470), także przy funduszu śledzącym GIG. Wszystkie nagrody po zmianie to 585 PLN za zadania, 600 za mentora (8 zadań) i ok. 3 000 za wszystkie quizy. Przy tak małych wpływach bramka 25% zależy całkowicie od tego, jak gracz powiększy fundusz. **Wymaga gry ręcznej.**

## Z8: oszustwa i upadłości przed i po (na grę)

| | 6,5 roku S65 | Z865 | K65 | 20 lat B20 | K20 |
|---|---|---|---|---|---|
| oszustwa rozpoczęte | 14,5 (w tym PRV 0,58) | 14,3 | 13,0 | 52,4 | 46,4 |
| oszustwa ujawnione | 12,8 | 11,6 | 11,5 | 66,2 | 55,4 |
| upadłości | 6,0 | 5,8 | 4,7 | 11,3 | 12,0 |
| wyjścia z giełdy | 1,3 | 3,8 | 3,4 | 5,9 | **15,5** |

Słabe spółki NH wychodzą teraz zawsze jako firmy prywatne (dawniej 40%, reszta na PRV). Wykup płaci spółka, resztę skarb.

## Odchylenia i drobne decyzje

- Kolejność: Z7 przed Z6. Zakładka „Ustawy” zostaje na szynie (makieta 63 jej nie pokazuje, specyfikacja nie każe usuwać).
- Stop loss i take profit sprawdzane co tik ceny, zaraz po `updateStockPrices`. „Po luce” oznacza kurs gorszy od progu o ponad 1%. Konto prywatne: tylko sprzedaż (zakup akcji jest tam zabroniony). Akcje zagraniczne nie mają zleceń, bo nie ma ich w panelu pozycji.
- „Zamknij” przy ETF i indeksie wypełnia pole na liście ETF albo indeksów (nie mają szuflady); pola ilości nie kasują się już przy odświeżeniu.
- Wynik bonów skarbowych wchodzi do sumy grup (dawniej „—”). Obligacje projektu: wynik 0, odsetki w opisie.
- Rdzenie nazw giełd: usunięte Meridia, Norda, Atlantia i Transoceana (prawdziwe marki albo zbyt podobne), dodana Zaoceania. Sprawdzone z wiedzy, bez wyszukiwania w sieci.
- `exchangeLinks.communityQ` dopisane (od kiedy działa wspólnota); w starym zapisie liczone z dołączenia trzeciego kraju.
- **Błąd po drodze:** przy powstaniu giełdy międzynarodowej ten sam kraj mógł trafić na listę członków dwa razy, a inny wcale. Poprawione z testem, stary zapis się naprawia.
- Euronext → „Eurograd Markets”, klucz `EURONEXT` zostaje.
- Debiut poniżej wymogu NH czeka w inkubatorze (w praktyce nieosiągalne, najmniejszy debiut to 25 000 PLN).
- Migracja PRV: spółka spełniająca wymogi NH przechodzi także przy pełnym NH; pozostałe wykup po kursie (`delistWithBuyout` z premią 0), a gdy skarb nie pokryje, `delistStockAtPrice`.
- Historia działań ma datę tylko dla wpisów po tej zmianie. Jawny prezes: ocena ESG „własna” na karcie, bez skutków w grze. Rozrzut konsensusu: 5 / 10 / 15%.

## Testy zmienione, bo zmieniło się zamierzone zachowanie

- premia za cel 3000 → 1500; nagroda zadania 50 → 25 (2 miejsca);
- baner kryzysu → panel kryzysu;
- panel Rynki: ścieżka tylko w debugu, bez „bez operatora”;
- cykle sektorów: `renderMacroPanel` → `renderSectorCycles`; formularz darowizny sprawdzany w Kraju; karta mafii usunięta z testu B8–B13;
- Włoska Giełda: 3 testy usunięte (oszustwa ×5, ujawnienie, limit 20%), 9 zmienionych (NH zamiast PRV, debiut czeka, wyjście z giełdy, Akademia 2 hasła);
- numer zapisu 28 → 29 (3 miejsca).

## Nie sprawdzono

- Gry ręcznej i prawdziwego zapisu v28 z gry (migracje tylko w testach).
- Zrzuty przy 800 px: pozycje i zlecenia, szuflada, panel kryzysu, okno giełdy wspólnej, Rynki, Nadzór, „Więcej informacji”. Nieobejrzane: Bank, Przegląd, Projekty specjalne, Historia działań, karta spółki z cechami Z9, telefon (tylko testy DOM albo CSS).
- Wybory i udziały partii po zmianach skarbu. Przyczyna marż 20 lat −0,80 pp.
- Dwa testy wydzieleń (T4, T6) nie przeszły raz na 4 uruchomienia kodu startowego (losowość sprzed wersji); później nie wróciły.

## Z10: nowa aktualizacja, nowy zapis (decyzja użytkownika 2026-11-26)

- Gra wczytuje tylko zapis v29 (`SUPPORTED_SAVE_VERSIONS = [SAVE_FORMAT_VERSION]`). Przy zapisie z innej wersji `restoreSavedGame` zwraca `'old'` przed jakimkolwiek wczytaniem: stan gry jest nowy, zapis wyłączony do przeładowania, start gry zablokowany (`togglePauseGame`). Zamiast scenki startowej pojawia się komunikat „Uwaga! grasz na starej wersji, zrestartuj grę aby kontynuować” z ikoną ostrzeżenia, bez okna modalnego. Przycisk „Nowa gra” usuwa stary zapis (`resetSavedGame`) dopiero po kliknięciu i przeładowuje stronę. Import pliku v28 odrzuca dotychczasowa walidacja.
- Kod migracji v4–v28 (w tym migracja PRV z Z8) został, ale w grze się nie uruchamia; niczego nie usuwałem.
- Sprawdzone przy 800 px na stronie z zapisem v28: komunikat widoczny, „Rozpocznij grę” nie startuje (kwartał 0, pauza), zapis w localStorage dalej v28.
- Test nowy: v29 się wczytuje; v28 daje komunikat, nie zmienia stanu ani localStorage, nie zapisuje i nie startuje gry.
- Testy zmienione: 17 testów migracji starych zapisów uruchamia się z dawną listą wersji 4–28 (lista `LEGACY_SAVE_TESTS` w `tests.js`), bo kod migracji dalej istnieje; test Z8 sprawdza listę wersji `29`.
- Testy: **1280/1280**.
