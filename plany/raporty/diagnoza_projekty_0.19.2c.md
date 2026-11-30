# Diagnoza D0 — baza 0.19.2c „Projekty i eventy miejskie”

Kod: `zmiany-AI` f647624 (0.19.2b scalone), kopia `_baza` w worktree (poza repozytorium). Serie bez interfejsu, 6 naraz: 24 × 6,5 roku (ziarna 1000–1023, pliki `c_d0_65a–d`) i 10 × 20 lat (2000–2009, `c_d0_20a–b`); powtórka 10 × 20 lat z poprawioną sondą REIT (`c_d0r_20a–b`). Sonda `proj` (nowa w `tests/przebiegi.html`) i `plany/design/narzedzia/sonda_projekty.mjs`.

## Liczby bazowe

| Miara | 6,5 roku | 20 lat |
|---|---|---|
| GIG (CAGR) | 10,69% | 9,88% |
| `earningsIndexCagr` | 6,64% | 4,38% |
| Marża końcowa ważona | 21,87% | 18,21% |
| **Suma bonusów wzrostu** (średnia z kwartałów sumy na spółkach krajowych) | **0,0527** (SE 0,0053) | **0,1284** (SE 0,0145) |
| Suma bonusów wyceny (średnia z kwartałów) | 0,278 (SE 0,026) | 0,687 (SE 0,074) |
| Spółki z bonusem (średnio) | 8,5 | 17,1 |
| Największy bonus wzrostu jednej spółki | 0,0122 | 0,0215 |
| Projekty ukończone (na końcu) | 6,0 | 20,0 |
| Uczestnicy konsorcjów (suma) | 12,9 | 44,8 |
| Przepustowość lotnicza na końcu | 1,010 | 0,835 |
| Dochód instytutów (średnio na kw.) | 367 tys. PLN | 512 tys. PLN |

Bonusy megaprojektów w bazie są stałe (`until: null`), więc suma rośnie przez całą grę (6,5 roku: 0,05; 20 lat: 0,13). Punkt odniesienia bramki „suma bonusów rynkowych D0 ± 10%” to średnia z kwartałów w obu długościach.

## Marże 20 lat wobec bazy 0.19.2a

D0 (f647624) wobec serii G0 z 0.19.2b (kod 0.19.2a, pliki `_baza` z worktree 0.19.2b, te same ziarna): średnia odchyłek marż sektorów **−1,38 pp (SE 0,63)** w 20 latach, `earningsIndexCagr` −1,76 pp (SE 0,80), GIG −0,44 pp (SE 0,68); 6,5 roku bez różnic poza szumem. To ten sam wynik co w kontroli 0.19.2b — przyczyny nie szukałem (polecenie).

## REIT zdrowia: błąd sondy, nie gospodarki

Sonda `p018.reit` liczyła indeks wyniku z dywidendą z kursów bez korekty splitu. HOR (REIT zdrowia) startuje z kursem 1350 PLN (> 1000, próg splitu w `splits.js`), więc w pierwszych latach dzieli akcje (np. 3:1) i indeks spadał o dzielnik. Przebieg kontrolny (1 gra, ziarno 2000): kurs HOR 1266 → 525 PLN w 8 kw. przy wartości godziwej 1413 → 496 PLN na akcję (podział, nie strata). Po korekcie splitu (iloraz liczby akcji przy zmianie ≥ 1,5×) ta sama baza f647624 daje w 20 latach:

| REIT | bez korekty | z korektą |
|---|---|---|
| zdrowie (HOR) | 0,48% (SE 0,64) | **7,59% (SE 0,66)** |
| mieszany | 8,65% | 9,60% |
| biura | 6,85% | 9,79% |
| hotele | 4,12% | 8,85% |

Bramka „CAGR REIT zdrowia ≥ 4%” jest więc spełniona już w bazie; niska wartość z kontroli 0.19.2b (i 1,25% z 0.19.2a) to skutek splitu w sondzie. Korekta sondy weszła w c3804e6.
