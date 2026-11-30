# Kontrola 0.19.2c — Projekty i eventy miejskie (raport czatu kodu)

Gałąź `claude/impl-0192c-projekty-cd3980` od `zmiany-AI` f647624 (0.19.2b scalone), nie scalona. Specyfikacja: `plan_0.19.2_specyfikacja.md` (0.19.2c, D6a, D7a), makiety 54–57, polecenie dyrygenta (bez migracji, bramka REIT zdrowia przeniesiona z 0.19.2b, poprawka marż od czatu 0.19.2b jako D0a, progi Giniego bez zmian).

Testy: **1363/1363** (start 1340/1340). Zapis v31 → v32 bez migracji.

## Commity

| Część | Commit | Treść |
|---|---|---|
| D1 | 828e249 | `CITY_PROJECTS` (17 typów, limity na miasto i kraj, warunki, wybór z potrzeby), 7 megaprojektów jako miejskie, nuclear i offshore krajowe, kolejny kampus/centrum powiększa spółkę; sonda `proj` |
| D2 | 34350d1 | zamawiający, finansowanie łączone (miasto z limitem długu, saldo ministerstwa bez skarbu, konsorcjum), odkładanie, opłata z obiektu |
| D3 | dd44c01, c3804e6, 7e6425c | bonusy dla spółek z miasta (siedziba 100%, oddział 50%), 20 kw., malenie 60%, krajowe 30%, granice na spółkę; dwa strojenia; korekta splitu w sondzie REIT |
| D4 | 789b33d | lotniska w miastach (plan MI wybiera miasto), przyrost 0,30 (pierwsze 0,10) |
| D5 | aef53dd | imprezy miejskie (8) zamiast projektów czasowych, wały, spalarnia |
| D6 | a07d687 | wielkie imprezy (4), fazy, szansa słowem, lobbing i obligacje z konta prywatnego, niepowodzenie, dziedzictwo |
| D7 | 0204d12 | szpitale (3 poziomy), uczelnie przez MN, wydziały (D7a) |
| D8 | 703a61a | Grupy Naukowe |
| D9 | 420a76b | UI 54–57, Akademia, zapis v32 |
| D0a | b6aaf3a | poprawka marż 20 lat z diagnozy 0.19.2b (354cf6c) |

Kolejność: D0a przyszła od czatu 0.19.2b po D9, więc jest po D9, ale przed serią końcową (serię bez D0a przerwałem).

## Serie

| Seria | Kod | Gry |
|---|---|---|
| D0 | f647624 (kopia `_baza`) | 24 × 6,5 roku (1000–1023), 20 × 20 lat (2000–2019), powtórka 10 × 20 lat z korektą splitu (2000–2009) |
| k1 (kalibracja) | aef53dd (D1–D5) | 24 × 6,5 roku, 10 × 20 lat |
| fin1 | b6aaf3a | 24 × 6,5 roku, 20 × 20 lat — podstawa strojenia 2 |
| **końcowa** | **7e6425c** | 24 × 6,5 roku, 20 × 20 lat (te same ziarna co D0) |
| czas | f647624 i 7e6425c szeregowo, z interfejsem, te same ziarna | 6 par × 6,5 roku (3000–3005) |

Serie bez interfejsu szły po 6–8 naraz (ms/kw. nie służy do bramki czasu).

## Bramki

| Kryterium | Widełki | Wynik | Ocena |
|---|---|---|---|
| GIG 20 lat | 10–13% | 9,27% (D0: 10,00%) | **poza o 0,73 pp** |
| GIG 20 lat wobec D0 | ±0,3 pp | −0,73 pp (SE 0,54) | **poza co do średniej, w szumie** (1,4 SE); wobec bazy 0.19.2a −0,25 pp (SE 0,70) |
| GIG 6,5 roku wobec D0 | ±0,3 pp | −1,67 pp (SE 1,03) | **poza co do średniej, w szumie** (1,6 SE) |
| Marże 6,5 roku | 0 ± 0,3 pp | +0,15 pp (SE 0,27), 18 sektorów | OK |
| Marże 20 lat wobec D0 | 0 ± 0,3 pp | +1,04 pp (SE 0,42), 14 sektorów | **poza** — zamierzenie D0a (D0 zawiera spadek −1,34 pp z 0.19.2b) |
| Marże 20 lat wobec bazy 0.19.2a | 0 ± 0,3 pp | +0,48 pp (SE 0,79), 5 sektorów (10 gier) | w szumie; po D0a marże wróciły do poziomu 0.19.2a |
| Suma bonusów rynkowych (wzrost) | D0 ± 10% | 6,5 roku 1,00; 20 lat **0,88** | 6,5 roku OK; 20 lat **poza o 2 pp** |
| Suma bonusów rynkowych (wycena) | D0 ± 10% | 6,5 roku **1,13**; 20 lat 0,99 | 20 lat OK; 6,5 roku **poza o 3 pp** |
| Bonus na spółkę | ≤ +0,6 pp wzrostu, ≤ +5% wyceny | maks. 0,0060 i 0,050 (D0: 0,0224 i 0,126) | OK |
| Wielkie imprezy (D6) | 2–3 na 20 lat; niepowodzenie 15–35% | 3,0 kandydatury na grę; niepowodzenie 0% | liczba OK; **niepowodzenie niespełnione** |
| Grupy Naukowe (D8) | 1–3 po 20 latach | 1,50 (SE 0,17) | OK (część gier 0–1) |
| Uczelnie, opieka (D7) | testy; start opieki 70–90% | 6 uczelni po 20 latach; opieka kraj 81% | OK |
| **REIT zdrowia** (z 0.19.2b) | CAGR 20 lat ≥ 4% | **7,83% (SE 0,51)**; baza D0 z korektą 7,59% | OK (błąd sondy, patrz niżej) |
| Przepustowość lotnicza | górna granica 1,30 | test; na końcu 20 lat 0,80 (D0 0,88) | OK |
| Czas kroku 6,5 roku | ≤ 900 ms/kw. | 790 ms (baza 780) | OK |
| Wzrost kroku (pary) | ≤ 20 ms | +9,7 ms (SE 9,6), 6 par | OK |
| Zapis | + ≤ 5% | 6,5 roku −0,7%, 20 lat +0,2% | OK |
| Komunikaty | ≤ 3 maile polityczne na kwartał | maks. 3 | OK |
| Błędy | 0 | 0 błędów JS, 0 naruszeń niezmienników, 0 ujemnej gotówki w 44 grach | OK |

### Uwagi do bramek

1. **REIT zdrowia: błąd sondy.** Sonda `p018.reit` liczyła indeks z kursów bez korekty splitu. HOR startuje z kursem 1350 PLN i w pierwszych latach dzieli akcje, więc indeks spadał o dzielnik. Z korektą ta sama baza f647624 daje 7,59% (bez korekty 0,48%); szczegóły w `raporty/diagnoza_projekty_0.19.2c.md`. Szpitale z D7 i tak dają REIT-owi zdrowia nowe budynki i najem od MZ i miast (z salda i budżetu, bez skarbu). **Do dyrygenta:** wniosek o „pustej puli MZ” z kontroli 0.19.2b był oparty na tym błędzie.
2. **Marże 20 lat:** D0a przywraca poziom 0.19.2a (+0,48 pp, SE 0,79 na 10 grach; fin1 dał +0,46 pp, SE 0,63). Bramka wobec D0 jest z definicji poza, bo D0 ma błąd, który D0a usuwa.
3. **GIG** spada w obu długościach o więcej niż 0,3 pp co do średniej, ale w granicach 1,4–1,6 SE. `earningsIndexCagr` 20 lat −0,84 pp wobec D0. Możliwe źródło: koszty projektów miejskich (konsorcja wpłacają więcej projektów: 32,5 ukończonych wobec 21,4) i D0a (dopłata przychodu z oddziału ×0,9). Nie rozdzielałem tego osobnymi ramionami.
4. **Suma bonusów:** limit +0,6 pp na spółkę ścina wzrost (w bazie jedna spółka miała do 2,2 pp), więc wzrost i wycena nie trafiają razem w ±10% w obu długościach. Bonusy miejskie trwają 20 kw. (stan ustalony), a megaprojekty bazy były stałe i rosły przez całą grę; stąd 6,5 roku i 20 lat różnią się kierunkiem.
5. **Niepowodzenie wielkich imprez 0%:** obiekty imprezy mają pierwszeństwo poza limitem i miasta mają duże budżety (sumarycznie setki mln PLN po 10 latach), więc zawsze zdążają. Strojenie (np. opóźnienia budów albo krótszy termin) zostawiłem do decyzji, bo zmienia GIG.

## Decyzje i liczby zmienione wobec specyfikacji

1. **Katalog (D1):** 17 typów jak w specyfikacji, szpitale osobno (D7). Koszty w Stolicy jak dawne megaprojekty (wojewódzkie ×0,7, powiatowe ×0,4), czasy 2–12 kw.; kolejny dworzec wymaga wzrostu udziału ludności o 3% od poprzedniego; metro i tramwaj liczone jako etapy (limit 3). Rzeki w danych (`CITY_RIVERS`). Port kosmiczny ukryty, bo eureki „Loty kosmiczne” jeszcze nie ma (Nauka 2). W budowie ≤ 1 / 2 / 3 i ≤ 8 w kraju; szansa nowego projektu w kraju 0,45 na kwartał (strojenie), miasto według mieszkańców, typ według potrzeby (pojemność, zanieczyszczenie, pokrycie komunalne, polityka).
2. **Finansowanie (D2):** zamawia miasto: miasto 25%, ministerstwo 5%; zamawia państwo: miasto 10%, ministerstwo 35%; reszta konsorcjum (wykonawca 10%, marża 8% od całości). Miasto płaci najwyżej połowę swojego miejsca do limitu długu (2 × roczne wpływy); poniżej 2% kosztu projekt jest odłożony. Ministerstwo płaci tylko z salda (najwyżej połowa), skarb nie dopłaca. Opłata z obiektu 4–6% rocznie przez 20 kw. dla uczestnika bez bonusu, płaci zamawiający w swoim limicie.
3. **Bonusy (D3):** skala wzrostu 1,35, wyceny 0,75 (dwa strojenia po seriach k1 i fin1); granica sumy na spółkę obejmuje wszystkie bonusy (także krajowe). Przy przejęciu bonusy przechodzą jak dawniej.
4. **Lotniska (D4):** buduje je plan MI (przetarg S5) z miastem: kolejno Stolica i największe miasta; limit kraju 20; przyrost pierwszego 0,10, pozostałe dzielą 0,20 według szczebla (1 / 0,8 / 0,5) i ludności; waga wyboru lotniska w planie MI maleje z pozostałym przyrostem. Premia pierwszego lotniska (stała) bez zmian. Stary zapis: nie dotyczy (bez migracji).
5. **Imprezy miejskie (D5):** 8 typów z wymaganym obiektem albo tagiem; szansa 4% na miasto na kwartał; bonus +0,2 pp przez 2 kw. dla Turystyki, Usług i sektorów imprezy w mieście; budżet miasta −1…+2% przez spółki (jak zdarzenia C6).
6. **Wielkie imprezy (D6):** pierwsza kandydatura po 6–12 kw., kolejne co 24–32 kw.; kandydatura 4 kw., budowa 12–16 kw., impreza 2 kw.; niepowodzenie: kara 25% rocznych wpływów miast gospodarzy, burmistrz −5, rząd −5 przez 4 kw.; obligacje 7% (komunalne 6% + 1 pp), wykup po dziedzictwie + 8 kw., niewypłacalność 5% (×2 po niepowodzeniu) daje zwrot 50%; utrzymanie obiektów po imprezie 0,25% kosztu na kwartał z budżetu miasta do spółki Usług albo Budowlanej z miasta. Konsorcjum gracza przez istniejące „Dołącz do konsorcjum” (bez górnej granicy 30%).
7. **Szpitale (D7):** potrzeba 4000 łóżek na mln mieszkańców (+15% przy zanieczyszczeniu > 60); start: powiatowy (i wojewódzki tam, gdzie wolno) z pokryciem 70–90%; nowe łóżka = potrzeba × 0,2 / 0,3 / 0,25; MZ zamawia przy pokryciu < 85% (szansa 15% na kwartał); budynek finansuje REIT zdrowia (LTV ≤ 50%), najem 8% kosztu rocznie płacą finansujący z tabeli. Pokrycie opieki zastępuje wzór „indeks zdrowia + 30”, a indeks zdrowia miasta liczy się z pokrycia (średnia zero). Krajowy indeks zdrowia bez zmian.
8. **Uczelnie (D7):** koszt 30 mln PLN, utrzymanie 8% rocznie z salda MN, 8–12 kw., warunek udziału w ludności ≥ 0,9% i poziomu MN ≥ 2, raz w roku z szansą według partii (technokraci 50%, socjaldemokraci 40%). Wydział (D7a): 2% rocznego utrzymania, połowa obniża koszt MN przez 20 kw.; bot +5% tempa badań (siedziba), 50% (oddział). Pierwszeństwo przy spin-offie z wydziału — niewdrożone.
9. **Grupy Naukowe (D8):** z uczelni (instytuty giełdowe zostają osobno — wymiana akcji niewdrożona); szansa 30% raz w roku; cena = przychód × 4 × 14 / 100 tys. akcji; oferta: zapowiedź 2 kw., sprzedaż 25–49% (szansa według partii), bez wpływu do skarbu; skutki: nauka miast +3, spin-offy ×1,5, utrzymanie uczelni −5%.
10. **D0a (z diagnozy 0.19.2b):** oddział z przejęcia `pct × min(1, przychód wchłoniętej / przejmującej)`; utrzymanie oddziałów poza kosztami stałymi, dopłata przychodu przy otwarciu ×0,9; skutek tagów tylko dla sektora głównego. Skutek uboczny: czynsz REIT-ów biurowych liczony od utrzymania oddziałów nie ma już drugiej strony w kosztach spółek (najwyżej 0,4% portfela rocznie).
11. **Interfejs:** Projekty jako trzecia podzakładka karty miasta; Imprezy jako zakładka okna „Miasta”; uczelnie w karcie MN (Państwo), karta Grupy w Przeglądzie spółki; Szpitale jako karta w Gospodarce (z karty Nauka i zdrowie zniknęły szpitale). Warstwy mapy: „Obiekty” (okno Miasta), „Uczelnie” (tylko w MN). Zrzut przy 800 px: karta Warszawy (Projekty) i zakładka Imprezy, bez przewijania w poziomie i bez błędów w konsoli.
12. **Zmienione testy (zamierzone zmiany):** 0.17 S5 — limit lotnisk (2 → 20, mechanizm limitu sprawdzany na 2), przyrost pierwszego lotniska +0,15 → +0,10 (3 testy); wersja zapisu 31 → 32 (5 testów); 0.19.2b G1 — przychód po otwarciu oddziału +3% × 0,9 (D0a).
13. **Narzędzia:** `sonda_projekty.mjs`, sonda `proj` i korekta splitu w `tests/przebiegi.html`, `SIM_BASE` w `kolejka_przebiegow.mjs` (porty 9401–9405 zajmowała równoległa seria innego czatu).

## Czego nie zrobiłem albo nie sprawdziłem

- Bramki poza widełkami: GIG (20 lat 9,27%), suma bonusów (wzrost 20 lat 0,88, wycena 6,5 roku 1,13), niepowodzenie wielkich imprez 0% — opisane wyżej, do decyzji.
- Pary czasu 20 lat (tylko 6 par × 6,5 roku).
- Rozdzielenie spadku GIG na koszty projektów i D0a.
- Gra z graczem (lobbing, obligacje, sponsoring, konsorcjum) tylko w testach DOM i jednym ręcznym przeglądzie; zrzut 375 px.
- Pierwszeństwo przy spin-offie z wydziału; instytut giełdowy w Grupie (wymiana akcji).
- Dwa testy 0.14 (T4 wydzielenie, T6 wchłonięcie córki) padły 2 razy na kilkanaście przebiegów testów (losowo); na bazie f647624 w 3 próbach przeszły — nie ustaliłem, czy to zmiana 0.19.2c, czy losowość.

## Dopisek po kontroli 94a9c5f (2026-11-30)

### Decyzje dyrygenta

1. GIG 20 lat 9,27% i GIG wobec D0: wobec bazy 0.19.2a −0,25 pp (SE 0,70), czyli szum; bez strojenia teraz. Jeśli następna wersja znów da GIG 20 lat < 10%, wtedy strojenie.
2. Sumy bonusów (0,88 i 1,13): przyjęte z powodu limitu na spółkę.
3. REIT zdrowia: przyjęta poprawka sondy (korekta splitu); bramka spełniona.
4. Niepowodzenie wielkich imprez 0%: poprawić. Zrobione: kandydatura może przegrać z innym krajem z szansą zależną od siły kandydatury (D6a), bez zmian budżetów miast i limitów budów.

### Decyzje użytkownika

5. **Projekty w mieście po kolei:** miasto ma najwyżej 1 projekt w budowie, kolejny dopiero po odbiorze poprzedniego (było 1 / 2 / 3 według szczebla); obiekty wielkiej imprezy mają pierwszeństwo poza kolejką; limit kraju 8 bez zmian.
6. **Czynsz REIT-ów biurowych płacą spółki z oddziałami:** z kasy, proporcjonalnie do utrzymania swoich oddziałów (kwota jak wcześniej, najwyżej 0,4% portfela rocznie); REIT dostaje dokładnie to, co zapłaciły spółki. Usuwa skutek uboczny D0a z punktu 10 (czynsz bez drugiej strony).
7. **Instytut giełdowy w Grupie Naukowej przez wymianę akcji:** raz w roku Grupa z wolnym miejscem proponuje wymianę wolnemu instytutowi; zgoda akcjonariuszy 60%; posiadacze (fundusz, konto prywatne, boty, fundusze botów, banki, ETF-y, spółki, zarząd) dostają akcje Grupy według kursów (koszt zachowany, ułamki w dół); instytut schodzi z giełdy, gotówka i bilans przechodzą do Grupy; wymiany nie ma, gdy Skarb Państwa spadłby poniżej 51%. Grupa powstaje przy ≥ 3 wolnych instytucjach (uczelnie i instytuty), w tym ≥ 2 uczelniach.

### Commity

| Commit | Treść |
|---|---|
| 087320b | przegrana kandydatura: szansa 25% przy wyniku 0,5, −6 pp na +0,1 (5–60%) |
| 01a858e | 1 projekt w budowie na miasto; czynsz biur płacony przez spółki |
| 2e6cf50 | strojenie przegranej: punkt odniesienia 0,3 (średni wynik w seriach) |
| 6cc33fa | instytut giełdowy w Grupie przez wymianę akcji |
| d4c5a97 | strojenie przegranej: 12% przy wyniku 0,3; sonda liczy przegrane osobno |

### Serie

| Seria | Kod | Niepowodzenia imprez | GIG 20 lat wobec D0 | Inne |
|---|---|---|---|---|
| 10 × 20 lat | 087320b (25% przy 0,5) | 43,3% (13 z 30) | −0,06 pp (SE 0,68) | — |
| 10 × 20 lat + 24 × 6,5 roku | 6cc33fa (25% przy 0,3, kolejka w mieście, czynsz, instytuty) | 46,7% (14 z 30) | −0,34 pp (SE 0,61) | bonusy wzrostu 0,93 (6,5 roku) i 0,96 (20 lat), wyceny 1,03 i 1,03 — **w widełkach**; marże 6,5 roku −0,08 pp (SE 0,28); GIG 6,5 roku −1,29 pp (SE 1,11); REIT zdrowia 7,51%; Grupy 1,7; maile ≤ 3; zapis +2,9% / −1,0%; 0 błędów |
| **10 × 20 lat** | **d4c5a97** (12% przy 0,3) | **33,3% (10 z 30: 3 przegrane, 7 odebranych)** | −0,72 pp (SE 0,64), GIG 9,16% | 0 błędów, zapis +2,7% |

Bramka niepowodzeń 15–35%: **spełniona** (33,3%, blisko górnej granicy; 30 kandydatur, więc przedział ufności szeroki). Większość niepowodzeń to imprezy odebrane za niedokończone obiekty (kolejka 1 projektu w mieście wydłuża przygotowania, choć obiekty imprezy mają pierwszeństwo). Marże 20 lat w tej serii liczone tylko na 3 sektorach (pozostałe odrzucone przez filtr szumu przy 10 grach), więc bez oceny. Par czasu po tych zmianach nie mierzyłem (polecenie dyrygenta).

Testy: **1367/1367**. Zmienione testy: pasek limitów w makiecie 54 („1 z 3” → „1 z 1”), trzy testy D6 wymuszają wygraną przez szansę przegranej 0 zamiast wyników konkurentów.
