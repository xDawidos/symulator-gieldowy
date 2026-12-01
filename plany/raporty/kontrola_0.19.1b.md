# Kontrola 0.19.1b — Społeczeństwo 2 (B5)

Gałąź `claude/impl-0191b-spoleczenstwo-fcc7ba` od `zmiany-AI` (0a2d6d3), nie scalona. Specyfikacja: `plany/plan_0.19.1_specyfikacja.md`, część 0.19.1b. Makiety 43 i 44. Diagnoza B0: `raporty/diagnoza_spoleczenstwo_0.19.1b.md`.

Testy: **1249/1249** (start gałęzi 1226/1226). Zapis v27 → v28.

**Serie** (baza = start gałęzi 0a2d6d3, mierzona od nowa):

| Seria | Kod | Gry |
|---|---|---|
| baza | 0a2d6d3 | 24 × 6,5 roku, 15 × 20 lat |
| k (końcowa wymagana) | B5 część 1 | 24 × 6,5 roku, 10 × 20 lat |
| f (po poprawce spin-offów) | 49ab7d1 | 24 × 6,5 roku, 6 × 20 lat |
| cz (pary czasu) | B5 część 1 | 6 + 6 × 6,5 roku, 6 + 6 × 20 lat, szeregowo |

Procesy f20 były wstrzymane ok. 17:56–18:01 (dyrygent, na prośbę użytkownika), więc ich czas kroku jest zawyżony. Bramka czasu go nie używa (tylko pary cz), pozostałe miary f20 są ważne.

Niżej „razem” = k + f + cz: 48 × 6,5 roku i 22 × 20 lat. Po serii f zmieniły się tylko: najmniejsza część programu „Wsparcie rodzin” (40% → 20% dawnej puli; kwota, nie siła skutku), bez nowej serii.

## Bramki

| Kryterium | Widełki | Wynik | Ocena |
|---|---|---|---|
| Gini w 20 latach | 0,25–0,40 w 95% kw. | 100% kwartałów, zakres 0,291–0,304 | OK (zmienia się mało: progi 0,28 i 0,38 nie zostały przekroczone w żadnej grze) |
| GIG 20 lat | 10–13% i ±0,3 pp | 10,47% (SE 0,30), +0,16 pp (SE 0,45) | OK |
| GIG 6,5 roku | ±0,3 pp | 8,97% (SE 0,58) wobec 9,47% (SE 0,70): −0,50 pp (SE 0,91). Seria k 8,51%, seria f 9,43% | **poza widełkami, w szumie** |
| Marże, średnia odchyłek | 0 ± 0,3 pp | 6,5 roku +0,24 (SE 0,22); 20 lat +0,01 (SE 0,40) | OK |
| Marże Medycyny i Badań (B2) | ±1 pp | 6,5 roku −0,40 (SE 0,90) i −0,39 (SE 0,97); 20 lat −3,36 (SE 1,82) i +1,36 (SE 1,78) | 6,5 roku OK; **20 lat poza**: Medycyna 1,8 SE, Badania 0,8 SE. Skutki indeksu są małe (popyt ±2%, płace ±1%), więc przyczyna nieustalona, do obserwacji w następnej serii |
| Ruch klas (B1), PKB ≥ 2,5% | średnia, wyższa średnia, zamożna +3–8 pp | test z narzuconym PKB 2,5% przez 80 kw.: w widełkach. W serii **brak próby** (najwyższe średnie PKB gry 1,54%); przy PKB 0,96% −0,19 pp (SE 0,27), baza −3,27 pp | test OK, **seria nie sprawdza** (PKB cyklu to 1%, patrz diagnoza) |
| Ruch klas, recesja ≥ 2 lata | spadek | test: spadek; w 22 grach 1 taka recesja | test OK |
| Wybory (B1): rządzi Rynkowa / Blok / Ludowcy | ±3 pp od 0.19.1a | 20 lat: baza 58,8 / 31,0 / 6,3, razem 55,0 / 32,4 / 10,8 (−3,8 / +1,4 / +4,5); 6,5 roku: 56,9 / 37,5 / 0,6 → 55,6 / 33,4 / 6,9 (−1,3 / −4,1 / +6,3). Raport 0.19.1a k1: 54,7 / 34,7 / 7,8 w 20 latach | **częściowo poza ±3 pp, w szumie** (SE jednego udziału ok. 6–8 pp). Poparcie bazowe z klas zmienia się o −0,4 / 0,0 / +0,7 pp, więc `CLASS_VOTE` nie stroiłem |
| Reelekcja | ±3 pp od 0.19.1a | 20 lat 24,1% (baza 23%), 6,5 roku 26,9% (baza ok. 30%) | OK / na granicy |
| Poziom życia w 20 latach rośnie | 60–85% gier | **95% (21 z 22)**, baza 100% | **niespełnione**: rośnie głównie przez bezpieczeństwo (+20 pkt) i informację (+18), których B4 nie zmienia; zdrowie spada o 10 pkt, nauka rośnie o 5. Zmiana ich wzorów to decyzja dyrygenta |
| Suma wydatków na starcie (B3) | dawne programy ±10% | zmierzone kw. 2–5: 14,5% dochodów wobec 13,0% (+11,4%) przy części rodzin 40%; przy 20% (kod końcowy) przeliczenie z tej samej serii: **+8,5%** | OK po poprawce (przeliczenie, nie nowa seria) |
| Reguły stanu raz na rok | test | test 33,33,33,22,33 | OK |
| Skarb bez ujemnego stanu przez ministerstwa | 0 | Wydatek ministerstw jest ograniczony do dodatniego skarbu (test). Skarb był ujemny w 4 z 22 gier (53 kw.: 34, 2, 6, 11), baza 1 z 15 (2 kw.). W rozpisanej grze spadki 300–500 mln PLN na kwartał przy wydatkach ministerstw 10–12 mln PLN | OK co do ministerstw; **ujemny skarb częstszy niż w bazie, przyczyna nieustalona** |
| Spin-off ≤ 1 na uczelnię na rok | test | test; w serii f 10,5 na grę 20-letnią | OK |
| Czas kroku 6,5 roku (6 par, szeregowo) | ≤ 900 ms, wzrost ≤ 20 | 779 → 786 ms, **+7 (SE 11)** | OK |
| Czas kroku 20 lat (6 par, szeregowo) | wzrost ≤ 20 | 1311 → 1322 ms, **+11 (SE 40)** | OK co do średniej, SE większe od progu |
| Czas kroku 0.19.1a, 084fe52 → 0a2d6d3 (6 par, 20 lat) | ≤ 20 | 1248 → 1246 ms, **−2 (SE 30)** | rozstrzygnięte: wzrostu nie widać |
| Zapis | (0.19.1a: +≤ 3%) | −0,3% (6,5 roku), +1,8% (20 lat); migracje v27 → v28 z testami | OK |
| Błędy | 0 | 0 błędów JS, 0 naruszeń niezmienników w 70 grach | OK |
| Maile polityczne | ≤ 3 na kw. | 0 kwartałów powyżej w 70 grach | OK |

## Liczby zmienione wobec specyfikacji

| Miejsce | Specyfikacja | Kod | Powód |
|---|---|---|---|
| Przesunięcie klas | wzór jak dziś | zero na średnich cyklu (PKB 1%, bezrobocie 7%, inflacja 3%), współczynniki 0,2 / 0,1 / 0,2 | dawne progi dawały −0,42%/kw. w każdej grze; sam powrót 1% pogarszał wynik do −5,6 pp |
| Przepływ między klasami | od klasy, z której się wychodzi | od mniejszej z dwóch sąsiednich | cykl o średniej zero napełniał klasę bardzo zamożną (3 → 4,2%) |
| Ustawy a klasa biedna | od zera | od poziomu startowego ustaw | baza neutralna |
| Cel klas | dochód | start przesunięty o 0,3 × ln(dochód) | strojenie odtworzeniem B0 |
| Poziomy MZ i MN | 1,0–3,0% (przykład z makiety) | 1,8 / 2,7 / 3,6 / 4,5 / 5,4% dochodów | D4: B0 zmierzyło 4,0% na starcie; 3,6%, żeby suma mieściła się w ±10% |
| Saldo budżetu | nowe linie wydatków | linia pokazuje cały przydział, do salda wchodzi tylko odchylenie od poziomu startowego | dawne programy też były poza saldem; pełne 7% dawałoby stały deficyt i CIT +4 pp |
| Wsparcie rodzin | z nadwyżki | dawna pula trzech programów minus ministerstwa, najmniej 20% | suma jak dziś, skarb nie puchnie |
| Reguły stanu MZ i MN | +1 | +1 na 3 kw., najwyżej raz na rok | wzór ministerstwa z 0.19.1a |
| Program MN | – | liberałowie −1 | bez tego poziom dryfował do 3,0 |
| Zanieczyszczenie w zdrowiu | – | −8 na starcie i −0,5 na punkt | siła jak w dawnym czynniku życia |
| Skutki indeksów | – | liczone od wartości startowej gry | średnia zero, stary zapis bez skoku |

## Odchylenia od specyfikacji i makiet

- Zapis v27: indeks ma od razu wartość z nowych źródeł, a nie z dawnego czynnika poziomu życia; punkt startowy i historia poziomu życia są przesunięte o różnicę, więc migracja i głosy się nie zmieniają.
- Uczelnie = instytuty (3 na starcie), Kampus Technologiczny i spółki z sektora Badania, bez spin-offów. Instytuty nie są odbiorcami pieniędzy w karcie (brak przychodów w modelu); reszta to „Uczelnie publiczne”.
- Spółki-odbiorcy (SZK, uczelnie notowane) dostają najwyżej 10% wydatków i 2% swojego kwartalnego przychodu.
- „Szpitale publiczne” to stałe 2 do czasu szpitali miast (0.19.2).
- Przy braku pomiaru emisji źródło „Zanieczyszczenie” pokazuje „brak pomiaru”.
- Źródła indeksu z jednym miejscem po przecinku (w makiecie liczby całkowite), żeby suma się zgadzała.
- Przycisk „Inkubator” w karcie MN pominięty (brak widoku do otwarcia); jest „Sektor Badania” i „Budżet państwa”.
- `SOCIETY_CLASSES.icon` i pasek klas z 0.13 usunięte; karta „Poziom życia” tylko w Kraju.

## Błędy poprawione po drodze

- Spółka bez działu badań (`companies.js`) rzucała wyjątek i zatrzymywała grę: 1 z 40 gier bazy stanęła w 58. kwartale. Błąd sprzed 0.19.1b.

## Testy zmienione, bo zmieniło się zamierzone zachowanie

- numer wersji zapisu 27 → 28 (3 miejsca);
- „P7: programy socjalne”: premia edukacji po dwóch wywołaniach (Ministerstwo Nauki działa niezależnie od programu);
- ustawy: 21 → 23 wiersze, „4 z 23”;
- karty ministerstw: polityki 2 → 4;
- „poziom życia”: zdrowie z indeksu kwartału, stan testu czyści indeksy;
- „UEiE 0”: „brak pomiaru” w karcie Zdrowie zamiast w karcie Poziom życia w Energii.

## Nie sprawdzono

- Układ przy 800 px obejrzany na zrzutach (Kraj: struktura, zdrowie, nauka, początek poziomu życia; karta MZ). Karty MN, panelu lobbingu MZ/MN, listy programu i ekranów szerszych nie oglądałem, są tylko w testach DOM.
- Ręcznej gry nie było. Prawdziwego zapisu v27 z gry nie wczytywałem, migracje tylko w testach.
- Serii `kraje-gig` nie powtarzałem.
- Ostatnia zmiana (najmniejsza część rodzin 20%) bez nowej serii.
