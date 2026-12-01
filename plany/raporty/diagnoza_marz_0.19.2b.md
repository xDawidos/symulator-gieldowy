# Diagnoza marż 20 lat w 0.19.2b (połowienie po commitach)

Polecenie dyrygenta 2026-11-30: połowienie po commitach 36fec4e..43faa63, każdy krok 20 × 20 lat (ziarna 2010–2029, bez interfejsu, 5 naraz), marże sektorów (EBITDA / przychód z 4 ostatnich kwartałów, średnia sektorów z SE ≤ 2 pp) wobec bazy `_baza` (36fec4e). Przełączniki ramion tymczasowe (`--patch`), poza commitem. Kod gry bez zmian.

## Bazy i próg szumu

| Próbka bazy | wobec 0.19.1b (16 gier `k20`, `f20`) |
|---|---|
| `x_b20` (36fec4e, ziarna 2010–2029, 20 gier) | +0,54 pp (SE 0,45) |
| `b_g0_20` (36fec4e, ziarna 2000–2009, 10 gier) | −0,57 pp (SE 0,56) |

Dwie próbki tego samego kodu różnią się o ok. 1,1 pp, więc rzeczywisty szum porównań jest większy niż SE ze skryptu (zakłada niezależne sektory). Niżej podaję wynik wobec łącznej bazy G0 (30 gier) i wobec `x_b20` (te same ziarna).

## Połowienie

| Commit | Co | wobec `x_b20` | wobec G0 (30) |
|---|---|---|---|
| 31f801d | G1: siedziby, oddziały, tagi przez biura, podatek do miasta siedziby, przejęcia | −1,32 pp (SE 0,43) | **−1,11 pp (SE 0,38)** |
| 4520d73 | + G2, G2a | −1,29 pp (SE 0,42) | — |
| 0c73524 | + W1, G3, G4 | −1,78 pp (SE 0,42) | — |
| 43faa63 | wersja końcowa | −1,22 pp (SE 0,42) | −1,19 pp (SE 0,37) |

**Skok ≥ 0,8 pp jest w pierwszym commicie, 31f801d (G1).** Kolejne części (G2–G8, W1, W2, drobne) nie dokładają mierzalnie (−1,1…−1,8 pp, w szumie).

## Rozkład G1 (ramiona)

| Ramię (wobec G0, 30 gier) | Marże sektorów |
|---|---|
| 31f801d bez zmian | −1,11 pp (SE 0,38) |
| 31f801d bez oddziałów botów i bez skutków tagów (marża i wzrost) | −0,63 pp (SE 0,35); `earningsIndexCagr` +0,08 pp, marża końcowa −0,25 pp |
| końcowa bez oddziałów botów | −0,84 pp (SE 0,36) |
| końcowa bez oddziałów i bez Strefy czystego powietrza | −0,76 pp (SE 0,36) |
| końcowa, oddziały z przejęć ważone przychodem wchłoniętej spółki | −0,92 pp (SE 0,37) |
| końcowa (43faa63) | −1,19 pp (SE 0,37) |

Wcześniej wykluczone (raport kontroli): druga polityka W2, polityka z miast (klasy i premia w Sejmie), przepływy pieniędzy miast (podatek mieszkańców i podatek miejski według polityk siedziby), utrzymanie 5% zamiast 10%.

## Mechanizm (częściowo ustalony)

Spadek pochodzi z G1 i nie ma jednej przyczyny ≥ 0,8 pp; to suma kilku kosztów spółek, każdy rzędu 0,2–0,4 pp:

1. **Oddziały z przejęć bez przychodu.** `mergeCityOffices` zamienia siedzibę i oddziały wchłoniętej spółki na oddziały przejmującej z pełnym udziałem `pct` (3–6% kwartalnego przychodu przejmującej), więc utrzymanie (10% × `pct`, 0,3–0,6% przychodu za oddział) obciąża dużą spółkę bez dopłaty przychodu. W ramieniu „bez oddziałów botów” zostaje ok. 20 takich oddziałów na grę. Poprawka (`pct` × przychód wchłoniętej / przychód przejmującej) dała +0,27 pp.
2. **Utrzymanie oddziałów botów** (koszt stały w EBITDA): ok. +0,3 pp przy wyłączeniu oddziałów.
3. **Skutki tagów przez biura**: średnia zero jest ważona przychodem w każdym sektorze, ale wynik spółki zależy od niej nieliniowo (kondycja, upadłości, obcięcie marży), a spółka z kilkoma sektorami dostaje średnią ich skutków, a liczy się do sektora głównego; razem z oddziałami botów ok. 0,5 pp.
4. Reszta (ok. −0,6 pp w ramieniu bez oddziałów botów i bez tagów) w granicach szumu baz (punkt „Bazy”).

## Propozycja dla 0.19.2c (najmniejsza poprawka)

1. `mergeCityOffices`: odziedziczony oddział z `pct = actPct[szczebel] × min(1, przychód wchłoniętej / przychód przejmującej)` (zmierzone +0,27 pp).
2. Utrzymanie oddziału bez wpływu na marżę: przychód oddziału zostaje jako dopłata do bazy przychodów, a utrzymanie przestaje być kosztem stałym — zamiast tego dopłata przychodu `pct × (1 − 0,1)` (spółka dostaje przychód netto po utrzymaniu). Koszt otwarcia bez zmian.
3. Skutki tagów: liczyć skutek tylko dla sektora głównego spółki (tak jak liczy się marża sektora), średnia zero w sektorze głównym.

Seria potwierdzająca: 20 × 20 lat (ziarna 2010–2029) wobec łącznej bazy 30 gier; cel −0,3…+0,3 pp. Przy rozrzucie baz ±0,5 pp warto też 20 nowych gier bazy.
