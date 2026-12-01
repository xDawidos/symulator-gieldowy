# Dyrygent serii 0.19 (od 2026-11-24)

Jeden czat (dyrygent) prowadzi serię 0.19.x i uruchamia podczaty. Zakres wersji: `plan_0.19.md`.

## Zasady (decyzje użytkownika 2026-11-24)

- **Role podczatów:** planowanie (specyfikacja z decyzjami), design (makiety HTML w `plany/design/`), kod (realizacja części), kontrola (testy, serie, raport).
- **Potok:** gdy kod wersji N trwa, planowanie robi specyfikację N+1. Kontrola po każdej wersji.
- **Decyzje:** drobne (liczby, strojenia, kolejność części) rozstrzyga podczat albo dyrygent i zapisuje w sekcji decyzji; duże (zakres, nowe mechaniki, odrzucenie pomysłu, podział wersji) idą do użytkownika jako pytania z opcjami.
- **Gałęzie:** plany i makiety commitowane od razu na `zmiany-AI` (tylko pliki w `plany/`). Kod każdej wersji w worktree na gałęzi `claude/impl-019N-…`; po kontroli i zgodzie użytkownika scalenie do `zmiany-AI`.
- **Pliki:** specyfikacja `plany/plan_0.19.N_specyfikacja.md`, makiety `plany/design/NN_*.md` + `makiety/`, raport `plany/raporty/kontrola_0.19.N.md`, wiersz w mapie `plan_0.13-0.16_mapa.md`.
- **Commit po każdej części**, tania weryfikacja (`tests/tests.html`, przebiegi `tests/przebiegi.html`, mało zrzutów). Wspólne zasady serii z `plan_0.19.md` (900 ms/kw., GIG 20 lat 10–13%, marże 0 ± 0,3 pp).
- Nowe wersje 0.19.x mogą powstawać (np. 0.19.1a/b), dyrygent dopisuje je tutaj i w `plan_0.19.md`.

## Stan (2026-11-25)

| Wersja | Planowanie | Design | Kod | Kontrola |
|---|---|---|---|---|
| 0.19.1a Polityka | ✅ `plan_0.19.1_specyfikacja.md` (2bbc258) | ✅ 31–32, 37–42, 45, 46 (ff8a798) | ✅ fa62606, 1226/1226 testów, **scalone do `zmiany-AI` 8f7a048** | ✅ etap 1 i 2 (`przeglad_0.19.1a.md` na gałęzi kontroli 485701a); rundę B5/W9 (fa62606) sprawdził tylko dyrygent w kodzie |
| 0.19.1b Społeczeństwo | ✅ (ta sama specyfikacja) | ✅ 43–44 (4cf6ca9) | ▶ kod-0191b, gałąź od `zmiany-AI` po scaleniu | ⬜ |
| 0.19.1c Porządki z gry | ✅ `plan_0.19.1c_specyfikacja.md` (2b35506) | ✅ 61–63 (53fe5c1) | ⬜ po scaleniu 0.19.1b | ⬜ |
| 0.19.2a Miasta | ✅ `plan_0.19.2_specyfikacja.md` (2b35506) | ✅ 47–50, 53 (0e69611) | ⬜ po scaleniu 0.19.1c | ⬜ |
| 0.19.2b Gospodarka miast | ✅ jw. | ⬜ 51–52 (z kodem 0.19.2a) | ⬜ | ⬜ |
| 0.19.2c Projekty i eventy miejskie | ✅ jw. | ⬜ 54–57 (z kodem 0.19.2b) | ⬜ | ⬜ |
| 0.19.2d Budynki i działki | ✅ jw. | ⬜ 58–60 (z kodem 0.19.2c) | ⬜ | ⬜ |
| 0.19.3 Usługi i projekty | ⬜ szkic (PR0–PR4, PR7 spółek, PR8, Recykling, Turystyka, usługi cyfrowe) | ⬜ | ⬜ | ⬜ |
| 0.19.4 Handel światowy | ⬜ szkic | ⬜ | ⬜ | ⬜ |
| 0.19.5 Sektory 2 (a–d) | ◐ `plan_0.19.5_sektory_2.md`: kierunek zatwierdzony, specyfikacji brak | ⬜ | ⬜ | ⬜ |
| 0.19.6 Nauka 2 | ◐ szkic `plan_nauka_2.md` | ⬜ | ⬜ | ⬜ |
| 0.19.7 Bramka testowa (dawne 0.19.5) | ⬜ | — | ⬜ | ⬜ |

Zapis: 0.19.1a v27, b v28, c v29, 0.19.2a v30, b v31, c v32, d v33.

**Planowanie wstrzymane** na 0.19.3 do czasu, aż kod dojdzie do 0.19.1c: specyfikacje wyprzedzają kod o sześć wersji, a limit użycia jest wspólny dla wszystkich podczatów.

## Rozstrzygnięcia dyrygenta (drobne)

| Nr | Sprawa | Decyzja | Uzasadnienie |
|---|---|---|---|
| D1 | A2: obrona Bloku Państwowego | poziom 4 (3,5%) zamiast 3 | kod ma `defenseShare` 0,035, a specyfikacja sama mówi „0,015–0,035 to poziomy 0–4”; bramka ±0,002 |
| D2 | A6: układ umiejętności z makiety 39 | Nepotyzm w A6, układ wszystkich umiejętności w AK (osobny commit) | zakres zaakceptowany w makiecie; to samo UI |
| D3 | B1: Gini | wartość z klas (dziś 0,22, przeliczone) + stała 0,08 za rozrzut wewnątrz klas | start ok. 0,30 jak w specyfikacji; progi 0,28 / 0,38, bramka i makieta 43 bez zmian |
| D4 | B3: udziały Ministerstw Zdrowia i Nauki | z pomiaru B0: poziom startowy = dzisiejsze programy ±10%, pozostałe poziomy proporcjonalnie | liczby w makiecie 44 są przykładowe |
| D5 | B3: sektory programów | Zdrowie: Medycyna; Nauka: Badania, Technologia | propozycja designu |
| D6 | E5: „GUM Med Research” | zmiana nazwy, symbol zostaje | znalezione w przeglądzie planowania, brakowało na gałęzi |
| D7 | A0: baza | po AP (084fe52), nie 882467f | nagłówek AP w specyfikacji tak mówi, wiersz A0 był sprzeczny |
| D8 | 0.19.1c: odchylenia makiet 61–63 i nazwy giełd wspólnych | dopisane w specyfikacji (Q4, h6, h7, Z4, Z5, Z8, ZK) | nazwy to decyzja użytkownika z 2026-11-25, reszta to drobne skutki makiet |
| D9 | Numery późniejszych wersji | Szara strefa 2 = 0.21c, reszta Rynku pracy 2 = 0.21d, Nauka 2 = 0.19.6 | użytkownik dał wolną rękę w podstawowych decyzjach (2026-11-25); 0.22+ bez przenumerowania, do zmiany w każdej chwili |
| D10 | Start 0.19.1b | od `zmiany-AI` po scaleniu 0.19.1a (8f7a048); zgoda użytkownika na scalenie 2026-11-25 | wcześniej planowane od gałęzi bez scalania |
| D11 | Po kontroli 0.19.1a | poprawki B1–B4, W1–W8 i większość drobnych w czacie kodu, jedna nowa seria końcowa | B1–B4 sprawdzone w kodzie przez dyrygenta |
| D12 | 0.19.1a: strojenia poza specyfikacją | limit 3 upaństwowień zostaje; reguła 0,85 wraca do „raz na rok”, chyba że bramka ±0,3 jest nieosiągalna; modernizacja emitentów **zostaje włączona (decyzja użytkownika 2026-11-25)** | nowa mechanika to decyzja użytkownika |
| D13 | 0.19.2a: wsparcie kandydatów | z konta prywatnego, limit ze specyfikacji | tak działa dziś (`state.js:240`) i makieta 49; **potwierdzone przez użytkownika 2026-11-25** |
| D14 | 0.19.2a: polityka „Biznes” | **zastąpione decyzją użytkownika 2026-11-25:** podatek miejski 1%, „Biznes” −0,75 pp, od 0.19.2a (C1a, M13) | dawniej: obniżka −1 pp bez zmian do 0.19.2b |
| D15 | 0.19.1a: bramki poza widełkami | marże −0,38 / +0,51, ESG D 15,5%, spoza rdzenia 42%, reelekcja 6,5 roku: do oceny w etapie 2 kontroli, bez nowych strojeń do tego czasu | ocena razem z całą kontrolą |
| D16 | 0.19.1a: bramki po etapie 2 kontroli | żadna nie blokuje; partie spoza rdzenia: widełki do zmiany, nie kod; czas 20 lat mierzony parami w B0 0.19.1b; marże sektorów w 20 latach do obserwacji w następnej serii | ocena kontroli, dyrygent się zgadza |

## Upoważnienie użytkownika (2026-11-25)

Wolna ręka w podstawowych decyzjach i 3 commity dyrygenta bez pytania (wykorzystane: 3 z 3). Scalenia do `zmiany-AI`, akceptacja makiet i duże decyzje zostają przy użytkowniku. Commity części w worktree kodu idą jak dotąd.

## Czeka na użytkownika

- Nic. Zmiana widełek „partie spoza rdzenia” (dziś 10–30%, baza 46%) przy bramce testowej 0.19.7.
