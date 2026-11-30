# Diagnoza BD0 — budynki 0.19.2d (baza po 0.19.2c)

Kod: 972fedf (56524d9 + BD0a), kopia `_baza`. Serie bez interfejsu, 6 naraz: 24 × 6,5 roku (ziarna 1000–1023), 20 × 20 lat (2000–2019). Sonda `bld` w `tests/przebiegi.html`, podsumowanie `plany/design/narzedzia/sonda_budynki.mjs`.

## Wynik ogólny (punkt odniesienia bramek)

| Seria | GIG | marża | ms/kw. (6 naraz) | zapis | błędy |
|---|---|---|---|---|---|
| 20 lat (20 gier) | **9,70%** (SE 0,33) | 19,42% | 1337 | 4,11 mln zn. | 0 |
| 6,5 roku (24 gry) | 9,25% (SE 0,84) | 21,63% | 973 | 2,59 mln zn. | 0 |

GIG 20 lat już w bazie jest poniżej 10% (0.19.2c: 9,27%, tu inne ziarna i BD0a). Zgodnie z poleceniem strojenie dopiero, jeśli seria końcowa da < 10%.

## Wolne punkty i koszty biur

| Chwila | Wolne punkty (średnio / najmniej) | Wykorzystanie | Miasta ponad pojemność | Utrzymanie oddziałów (‱ przychodu) |
|---|---|---|---|---|
| 20 lat: start | 13,7 / 4,1 | 70,4% | 0,00 | 0,03 |
| 20 lat: połowa | 10,6 / −4,3 | 74,9% | 0,05 | 11,4 |
| 20 lat: koniec | 9,4 / −3,1 | 76,3% | 0,35 | 17,2 |
| 6,5 roku: koniec | 12,9 / −0,7 | 72,2% | 0,04 | 5,2 |

Wnioski dla BD1–BD4:
- Pula jest luźna: średnio 9–14 wolnych punktów, ale najmniejsze miasto (powiatowe, pula 25) schodzi poniżej zera w drugiej dekadzie. Blokada budowy przy braku punktów (BD1) dotknie głównie powiatowych, współfinansowanie (+5) ma sens właśnie tam.
- Biura z G2 zajmują dziś 0,4 (siedziba) i 0,2 (oddział). Koszt biur w wyniku spółek to tylko utrzymanie oddziałów (do 0,17% przychodu po 20 latach, poza kosztami stałymi od D0a) i czynsz REIT-ów biurowych (z kasy, do 0,4% portfela REIT rocznie). Siedziba nie ma kosztu: jest w marży sektora. Dlatego BD1 liczy w wyniku tylko **zmianę** kosztu biur wobec dnia ich założenia (start bez zmian).
