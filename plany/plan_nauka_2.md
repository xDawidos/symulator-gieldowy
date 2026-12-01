# Nauka 2 — szkic zakresu (2026-11-24)

Pomysł użytkownika z 2026-11-24 (rozmowa przy specyfikacji 0.19.1). To jest **szkic zakresu**, nie specyfikacja: przed kodem powstaje `plan_nauka_2_specyfikacja.md` z decyzjami, tak jak w 0.19.1. Numer wersji ustala dyrygent z użytkownikiem (propozycja niżej).

## Słowa użytkownika (skrót)

Nowy system badań, nowe łańcuchy i materiały wyższych klas; surowiec najmniej używany w grze staje się bardziej używany. Rozwój nauki z podziałem na miasta i większą zależnością spółek z sektorów przyszłościowych od instytucji naukowych. Nowe sektory pojawiają się po „eurece”: loty kosmiczne, linia półfabularna kolonizacji Księżyca i Marsa, miasto podwodne, superinteligencja, drążenie w głąb Ziemi, budynki do gwiazd. Nowe technologie to dobra klas 3 i 4: okulary VR (konsumpcja), drony policyjne (bezpieczeństwo), kolej magnetyczna (infrastruktura, kolej i transport), idealne źródło energii, pigułki wiedzy, latające samochody. Każda linia ma własne technologie i wymagania. Przykład: bańka nieruchomości podnosi szansę linii „Budynki do gwiazd”; linia wydłuża bańkę i zmienia jej koniec, może przejść w eurekę i ustabilizować rynek zamiast go rozbić. Warunki: wynalezione windy-teleporty, druk ścian 3D i gumowy metal; co najmniej jedna spółka budowlana na giełdzie elitarnej współpracuje z nauką albo ma spółkę zależną z jedną z nowych technologii; Ministerstwo Infrastruktury rozwinięte. Wtedy eureka, superprojekt i zbieranie finansowania. Superprojekt powtarzalny z ograniczeniem czasowym, za pierwszym razem bardzo drogi, potem coraz tańszy. Linie mają dotykać większości sektorów i być rozbudowane treściowo i graficznie.

## Co już jest w kodzie (na czym budujemy)

- Badania spółek: `INVESTMENT_CATALOG` z technologiami (np. `ENERGY_FUSION_1` „Reaktor Fuzyjny”, `INDUSTRY_SUPERMETAL_1` „Supermetal”, `MED_TELEPATHY_1`, `TECH_QUANTUM_1`; `companies.js:15–160`), poziom badań (`researchLevel`, `companies.js:8517`), dziennik R&D, „Impuls Innowacji” (`companies.js:1336`).
- Bańki sektorowe: `tryStartSectorBubble`, `getSectorBubbleCandidateWeight` (`core.js:2837–2881`) z wagą przy przełomie technologicznym. To punkt zaczepienia dla linii eurek.
- Linie kryzysów (`crises.js`, etapy i zarażanie krajów) to wzór silnika linii fabularnych.
- Graf towarów 0.18 (`goods.js`). *Poprawka 2026-11-24:* wcześniej napisałem, że złoto i uran mają po jednym odbiorcy. Po pełnym sprawdzeniu: **uran** ma jednego (energetyka jądrowa, `goods.js:43, 81`), a **złoto** dziś **nie ma żadnego odbiorcy przemysłowego**, bo Mennica jest wyłączona (`MINT_ACTIVE = false`); jego popyt to obywatele (30%) i pozostałe (45%). Z surowców mało odbiorców mają też drewno, ruda żelaza i ropa. To odczyt z definicji, nie pomiar zużycia: o „najmniej używanym” rozstrzyga sonda N0.
- Po 0.19.2c: **Grupy Naukowe** (strona umów badawczych i warunek eurek), uczelnie finansowane przez państwo oraz **port kosmiczny** (najwyżej 3 na kraj) ukryty do eureki „Loty kosmiczne”.
- Po 0.19.1b: indeks nauki, Ministerstwo Nauki, spin-offy uczelni. Po 0.19.2: miasta (miasto akademickie, uniwersytet na miasto). Powtarzalne projekty i zamawiający (dawne PR5 i PR6) są od 0.19.2c.

## Proponowany zakres (części robocze)

| Część | Zakres |
|---|---|
| **N0** | Pomiar: zużycie każdego surowca i dobra w grafie (wybór „najmniej używanego”), technologie, które spółki faktycznie kończą, czas do pierwszej technologii z poziomu 2 |
| **N1** | **Nowy system badań:** drzewo technologii kraju (wspólna wiedza), do którego spółki dokładają odkrycia; instytucje naukowe (uczelnie, instytuty, spółki Badań) jako warunek technologii przyszłościowych; nauka liczona na miasto (0.19.2), a spółki z sektorów przyszłościowych zależą od miasta akademickiego i współpracy z instytucją (umowa badawcza w karcie spółki) |
| **N2** | **Łańcuchy i dobra kat. 3–4:** okulary VR (Z/L, Technologia → konsumpcja, wsad: chipy, miedź, złoto), drony policyjne (K, Obronność/Technologia → MOiB i policja, podnoszą bezpieczeństwo), kolej magnetyczna (nowy typ infrastruktury w `INFRA_TYPES`, przepustowość lądowa i przewoźnicy), idealne źródło energii (fuzja jako nowy typ elektrowni, wsad: uran/deuter, zero emisji), pigułki wiedzy (Z, Medycyna → edukacja i nauka), latające samochody (L, Motoryzacja, wsad: baterie, miedź, kompozyty). Najmniej używany surowiec dostaje 2–3 nowych odbiorców. Zasada grafu: odchylenie o średniej zero, kalibracja `b = 1` |
| **N3** | **Eureki i nowe sektory:** sektor pojawia się dopiero po eurece (np. Loty kosmiczne, Superinteligencja, Głębokie wiercenia), z debiutami spółek i spółkami zależnymi istniejących firm; giełda dostaje nowy sektor w `SECTOR_NAMES` z cyklem i profilem |
| **N4** | **Linie fabularne** (silnik jak linie kryzysów): etapy, warunki (technologie, spółki, ministerstwa, bańki, miasta), rozgałęzienia (eureka albo krach), teksty i ilustracje na każdy etap. Linie startowe: Budynki do gwiazd (z bańki nieruchomości, według przykładu użytkownika), Kolonizacja Księżyca i Marsa, Miasto podwodne, Superinteligencja (z bańki technologicznej: eureka albo krach AI), Drążenie w głąb Ziemi (surowce, geotermia), Idealna energia (z fuzji). Każda linia ma mapę sektorów, których dotyka, tak żeby razem objęły większość sektorów |
| **N5** | **Superprojekty:** po eurece superprojekt ze zbiórką finansowania (państwo przez ministerstwo, konsorcjum spółek, gracz jako udziałowiec albo obligacje projektu); powtarzalny z odstępem (np. 5 lat) i krzywą uczenia (koszt pierwszego × 0,7 przy każdym kolejnym, minimum 0,3); po ukończeniu trwałe skutki (nowe miasto, przepustowość, popyt) |
| **N6** | **Treść i grafika:** ilustracje etapów linii (obraz na etap), ikony nowych dóbr i sektorów, Gazeta, Akademia, strona w Internecie z „wyścigiem technologii” |
| **N7** | Kontrola: GIG, marże, bańki (linia nie może podnieść częstości krachów), czas kroku, zapis |

## Propozycje planowania (do decyzji w specyfikacji)

- **Numer i miejsce:** Nauka 2 potrzebuje indeksu nauki (0.19.1b), miast (0.19.2) i katalogu projektów (0.19.2c). **Od 2026-11-24 w serii 0.19 jest też Sektory 2 (0.19.5, decyzja użytkownika)**, więc propozycja: **0.19.6 Nauka 2**, a bramka serii 0.19.7. Kolejność 0.19.5 → 0.19.6 jest potrzebna: sektor Kosmiczne i Rozwojowe z drzewa użytkownika pojawia się po eurekach, a chemtech (paliwo rakietowe z 0.19.5c) zaopatruje port kosmiczny.
- **Podział:** zakres to XL. Propozycja: **Nauka 2a** (N0–N2: system badań i dobra kat. 3–4) i **Nauka 2b** (N3–N6: eureki, nowe sektory, linie i superprojekty).
- **Rytm linii:** najwyżej 1 aktywna linia fabularna naraz i pierwsza najwcześniej po 5 latach gry, żeby nie zasypać gracza i nie pomylić linii z kryzysami.
- **Ryzyko kalibracji:** nowe sektory zmieniają skład GIG. Spółki nowych sektorów wchodzą do indeksu po 4 kw. notowań, a ich udział w GIG jest ograniczony do 10% przez pierwsze 3 lata.

## Otwarte pytania do specyfikacji

1. Czy nowe sektory mają pełny cykl i własne mechaniki, czy tylko profil sektora (prostsze)?
2. Czy gracz może sam „pchnąć” eurekę (finansowanie instytutu, umowa badawcza), czy tylko wybiera spółki, które się do niej przyczynią?
3. Ile linii w pierwszej wersji: wszystkie 6 czy 3 (np. Budynki do gwiazd, Superinteligencja, Kolonizacja), a reszta później?
4. Grafika: ilustracje generowane w stylu gry (ciemny motyw) czy schematy SVG?
