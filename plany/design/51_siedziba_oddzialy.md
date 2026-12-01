# 51. Siedziba i oddziały w karcie spółki (0.19.2b G1, G2) — zaakceptowana 2026-11-29 (poprawki z 0e6a238 zaakceptowane 2026-11-29)

Makieta: [makiety/51_siedziba_oddzialy.html](makiety/51_siedziba_oddzialy.html) (samodzielna). Spec: `plan_0.19.2_specyfikacja.md`, 0.19.2b „Siedziby”, „Oddziały”, „Pojemność miasta”. Tylko spółki krajowe; zagraniczne bez bloku.

## Co pokazuje
| Miejsce | Treść | Dane | Markup / ARIA |
|---|---|---|---|
| Nagłówek karty | po sektorze i giełdzie: ikona miasta i nazwa siedziby | `stock.hq` | `.kick` |
| Przegląd, pod Prezesem | „Siedziba i oddziały” z licznikiem „4 z 6”; siedziba (miasto, tagi, „siedziba od R1”), skutki tagów dla sektora spółki (nazwa i liczba); lista oddziałów: miasto, skutek tagu albo „—”, przychody PLN na kw., utrzymanie PLN na kw. i „od” | `stock.branches[]`, limit 1 / 3 / 6 | `section.hq[aria-labelledby]`, `ul.br` |
| Zarządzanie (spółka pod kontrolą funduszu) | to samo, a pod każdym oddziałem jego inwestycje z ikoną (np. Poznań: Magazyn, Linia montażowa „w budowie, odbiór R6 kw.1”; Gdańsk: Dodatkowe biuro, Kampania marketingowa „do R5 kw.4”) albo „brak inwestycji”; plus „Nowy oddział”: kasa spółki, przychód roczny, wolne miejsca; lista otwartych miast bez oddziału i bez siedziby: skutek, polityka „Przyciąganie inwestorów −30%”, pojemność słowem, liczbą i paskiem, przychody, koszt otwarcia i utrzymanie, „Otwórz” | pula punktów miast (G2) | `ul.br.new`, `button[aria-label]` z miastem i kwotą |
| Miasto z tagiem Kurort | spółka brudnego przemysłu: znacznik „Kurort: brudny przemysł zakaz”, bez przycisku | tag `spa` | znacznik ze słowem |
| Miasto ponad pojemnością | ikona ostrzeżenia, „ponad pojemność”, pasek ostrzegawczy; przycisk aktywny | `capacity` | słowo + ikona, nie tylko kolor |
| Po wchłonięciu spółki (dopisek 0e6a238) | licznik „7 z 6”; ramka „Konsolidacja biur: miasto” z ikoną: oba biura, kwartały do końca, utrzymanie 120% z kwotą; wybór „Większe biuro” (sprzedaż starego, koszt) albo „Redukcja etatów” (sprzedaż zbędnego biura, liczba etatów, odprawy); oddział w mieście siedziby córki z dopiskiem „także siedziba córki: nazwa”; ostrzeżenie „Limit oddziałów: 6 na Giełdzie Platynowej, po przejęciu. Nowe zablokowane.” i wyłączone „Otwórz” | G1a | `.cons[role=group]`, `button` w każdej opcji |
| Spadek poziomu (800 px) | licznik „2 z 1”, oddziały zostają, ostrzeżenie „Limit oddziałów: 1 na Giełdzie Brązowej. Nowe zablokowane.”, przyciski wyłączone | poziom giełdy | `button[disabled][aria-describedby]` |
| Przeniesienie siedziby | wybór miasta, koszt (2% przychodu), „Przenieś” | raz na 5 lat | `select[aria-label]` |
| Mała spółka (400 px) | „0 z 1”, siedziba, „brak oddziałów” | — | — |

**Przychody i utrzymanie oddziałów** (Przegląd) widać tylko przy dobrych relacjach z prezesem spółki albo z odpowiednią umiejętnością gracza. Bez tego obie kolumny pokazują ikonę `klodka` z tekstem dla czytnika „ukryte”, reszta wiersza zostaje. W Zarządzaniu spółki pod kontrolą funduszu liczby są zawsze. Nazwa miasta bez szczebla (decyzja użytkownika 2026-11-28).

Słowa pojemności: poniżej 60% „dużo miejsca”, 60–84% „średnio”, 85–100% „mało miejsca”, powyżej „ponad pojemność”. Te same w 52.

## Testy DOM
- Licznik „N z L”: N = liczba wierszy oddziałów, L = 1 / 3 / 6 według giełdy (Śmieciowa i Brązowa 1, Srebrna i Złota 3, Platynowa i elitarne 6).
- Lista „Nowy oddział” nie ma siedziby ani miast z oddziałem; każde miasto najwyżej raz.
- Przy N ≥ L wszystkie „Otwórz” wyłączone z `aria-describedby` do ostrzeżenia; powód „po przejęciu” albo poziom giełdy.
- Konsolidacja tylko po wchłonięciu albo fuzji z biurami w tym samym mieście; po wyborze albo po terminie ramka znika. Wybór tylko przy kontroli funduszu > 50%.
- Dopisek „także siedziba córki” tylko przy córce z siedzibą w mieście oddziału matki.
- Kurort przy brudnym przemyśle: brak przycisku. Pojemność: słowo zgodne z liczbą.
- Bez relacji z prezesem i bez umiejętności: kolumny przychodów i utrzymania mają `klodka`, brak liczb w DOM.
- W Zarządzaniu każdy oddział ma `ul.inv` z inwestycjami albo „brak inwestycji”; w Przeglądzie listy inwestycji nie ma.
- Skutek tagu tylko, gdy tag dotyczy sektora spółki; inaczej „—”. Brak emoji.

## Dla czatu kodu
- Blok w Przeglądzie: `renderCompanyCardOverview` (prawa kolumna, po skrócie ESG). „Nowy oddział” i przeniesienie siedziby w `renderCompanyCardManage`, tylko dla spółki pod kontrolą funduszu.
- **Koszt otwarcia w makiecie:** powiatowe 3%, wojewódzkie 4%, Stolica 5% rocznego przychodu (specyfikacja: 3–5%); przychody oddziału = aktywność podsektora: powiatowe +3%, wojewódzkie +4–5%, Stolica +6% kwartalnego przychodu spółki (specyfikacja: +3–6%). Do potwierdzenia przy kodzie.
- Pieniądze płaci kasa spółki, więc bez bursztynu; bursztyn tylko przy udziale funduszu.
- „Centrum finansowe” pokazuje „×1,5” (H22).
- Inwestycja „Dodatkowe biuro” zostaje do 0.19.2b; w 0.19.2d zamienia się na podniesienie poziomu biura (BD1, makieta 60).
- **Do planowania:** inwestycje w oddziałach (magazyn, linia produkcyjna, dodatkowe biuro, kampania marketingowa) nie mają modelu w 0.19.2b; budynki zajmują punkty pojemności miasta (magazyn 2, zakład 3), biuro i kampania mogą być zwykłymi decyzjami zarządu z czasem trwania. Prośba użytkownika 2026-11-28.
- **Do planowania:** który próg relacji z prezesem (TIED) i która umiejętność odkrywa przychody i utrzymanie oddziałów; użytkownik nie wskazał konkretnej.
