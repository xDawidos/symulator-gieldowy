# 60. Biura w karcie spółki i aktywa stałe w przejęciu (0.19.2d BD1, BD3) — zaakceptowana 2026-11-29

Makieta: [makiety/60_biuro_karta_spolki.html](makiety/60_biuro_karta_spolki.html) (samodzielna). Spec: 0.19.2d „Poziomy biur”, „Najem albo własność”, „Rynek wtórny biur”, „Przejęcia”, dopiski 1f14cfe (5 poziomów ze slotami, komfort pracy, afery biurowe).

## Co pokazuje
| Miejsce | Treść | Dane | Markup / ARIA |
|---|---|---|---|
| Zarządzanie: komfort pracy | „Komfort pracy: dobry 63”, pasek; przy niskim obok polityka kadrowa | komfort 0–100 | `.meter[role=img]` |
| Zarządzanie: biura | na biuro: miasto i rola (siedziba, oddział), nazwa poziomu i „poziom N z 5” (5 kresek), budynek i miejsce; najem albo własność; miejsca „610 z 1000” (przy przekroczeniu „zatłoczenie” ostrzegawczo), komfort biura; czynsz i wypowiedzenie albo wartość w bilansie i koszty stałe; punkty miasta; sloty „4 z 6” z ulepszeniami i skutkiem, wolne przerywaną ramką | `offices[]` | `section.of[aria-labelledby]`, `ol.lv[aria-label]` |
| Akcje biura | wybór ulepszenia z ceną i „Dodaj”, „Podnieś do N” z ceną, „Kup biuro” z ceną, „Wypowiedz najem”, „Sprzedaj” | BD1, BD3 | przyciski z kwotą w tekście |
| Afery biurowe (800 px) | „2 w 8 kw.”; nazwa, biuro, kwartał, skutki ▼ (komfort, opinia o firmie, filar S w ESG) | afery | ikona ostrzeżenia + słowa |
| Przejęcie (M&A) | „w cenie: aktywa stałe 3,9 mln PLN”, zamknięcie; lista: aktywo, miasto, rodzaj, wartość godziwa; po zamknięciu: „konsolidacja z oddziałem …” (G1a), „zostaje” albo „zbędne” z „Od ręki · cena” (dyskonto 15–25%) i „Innej spółce · 2–4 kw.” | BD3 | `ul.fa` |

Poziomy: 1 biuro w garażu (sloty 0), 2 małe biuro (2), 3 piętro w biurowcu (4), 4 własny biurowiec (6), 5 kampus (8).

## Testy DOM
- Liczba slotów = 0 / 2 / 4 / 6 / 8 według poziomu; zajęte ≤ sloty.
- Najem ma czynsz i wypowiedzenie, własność wartość w bilansie.
- Zatłoczenie tylko przy zatrudnieniu > miejsca.
- Cena „Od ręki” = wartość godziwa × 0,75–0,85. Brak emoji.

## Dla czatu kodu
- Blok „Biura” w Zarządzaniu zastępuje w 0.19.2d wiersze siedziby i oddziałów z 51; inwestycja „Dodatkowe biuro” z 51 staje się „Podnieś do N”.
- Komfort spółki = średnia biur ważona zatrudnieniem; czyta go wybór pracodawcy w 0.19.3.
- „Sprzedaj” przy własności otwiera wybór z karty przejęcia (od ręki REIT-owi albo funduszowi, innej spółce w 2–4 kw.); pośrednik nieruchomości od 0.19.5d.
- Spółka bez kontroli funduszu: blok tylko do odczytu, bez przycisków (Przegląd pokazuje skrót z 51).
