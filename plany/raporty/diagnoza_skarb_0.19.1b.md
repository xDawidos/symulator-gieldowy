# Diagnoza skarbu 0.19.1b: skąd spadki i ujemny stan

Gra nie była zmieniana. W kopii poza repo każde `governmentTreasury +=/-=` (71 linii) zapisywało źródło i nazwę spółki. Ziarna 1001–1006, po 81 kwartałów, trzy wersje kodu: **a0** = start gałęzi (0.19.1a, 0a2d6d3), **b51** = B5 część 1 (8dbf7f0, ten sam kod co `cz20_kon`), **head** = aacd760.

**Wiarygodność:** w b51 skarb we wszystkich kwartałach jest identyczny z `cz20_kon_1…6`, więc gry 1002 i 1003 są dokładnie tymi ujemnymi. Suma źródeł równa się zmianie skarbu co do złotówki (reszta 0 w 1476 kwartałach).

## Wniosek

1. **Ciągi ujemnych kwartałów daje dopłata do prądu** (`energy.js:65` `settleEnergySubsidy`, zapis w linii 71): różnica między ceną rynkową a ceną po ustawie „Dostawcy energii” razy przychody producentów. **Nie ma limitu** i nie sprawdza stanu skarbu. Ustawa startuje od poziomu „Mieszana” (limit 1,15 ceny startowej), więc dopłata działa od początku gry. Kwota nie trafia do żadnej spółki, tylko znika ze skarbu. W ujemnych kwartałach wynosi średnio **330 mln (b51) i 438 mln (head)** na kwartał, przy dochodach z CIT 170–270 mln.
2. **Pojedyncze spadki > 300 mln** (8 w 18 grach): 5 to wezwania Skarbu Państwa (upaństwowienie: −392, −389, −408 w a0; −436, −262 w head), 3 to dopłata do prądu (−330, −462, −796 w head). W b51 nie ma żadnego, największy to −299 (prąd −517).
3. **Dotacje strat spółek państwowych nie są źródłem** (podejrzany 1): krajowe w spadkach to 0–3 mln. Pozycja −15 mln na kwartał w księdze to spółki **zagraniczne** (POP.US, IKP.IN, KUR.DE), w całości cofane w `foreign_companies.js:67`.
4. **Kryzysy i przetargi** (podejrzani 2 i 3) są pomijalne: −0,0…−0,2 i −0,1 mln na kwartał.

## Źródła, średnio na kwartał (mln PLN, 6 gier = 492 kw. na wersję)

| Źródło | a0 | b51 | head | w kwartałach spadku > 150 mln (b51 / head) |
|---|---|---|---|---|
| CIT krajowy po cofnięciu zagranicznego i dotacjach strat (`companies.js:3331`, `3327`, `foreign_companies.js:67`) | +151 | +166 | +156 | ok. +217 / +207 |
| Programy socjalne (b51, head: rodziny) | −90,3 | −80,9 | −79,8 | −54,5 / −59,7 |
| **Dopłata do prądu (`energy.js:71`)** | **−33,7** | **−55,2** | **−38,9** | **−278,5 / −287,9** |
| Ministerstwa: przydziały (`settleMinistryBudget`) | −6,4 | −17,9 | −18,3 | −22,7 / −18,1 |
| Upaństwowienie (`payFromMinistry`) | −3,8 | −0,1 | −2,5 | 0 / −39,0 |
| Raty bloków jądrowych spółek państwowych (`companies.js:11368`) | −5,5 | −6,1 | −6,2 | −68,2 / −21,5 |
| Interwencja rządowa (`events.js:1494`, część skarbu) | −3,8 | −2,8 | −4,6 | 0 / −25,9 |
| Zakup pakietu przez państwo (`ai.js:1505`) | −0,9 | −0,9 | −0,9 | −15,8 / −9,1 |
| Kryzysy / infrastruktura (przetargi) | −0,1 / −0,1 | −0,2 / −0,1 | −0,0 / −0,1 | ok. 0 |

Spadki > 150 mln według największego wydatku: a0 11 (prąd 3, upaństwowienie 5, inne 3), b51 15 (prąd 10, blok jądrowy 4, pakiet 1), head 26 (prąd 18, upaństwowienie 3, interwencja 3, inne 2).

## Najgorsze kwartały

| Gra | Kwartał | Zmiana | Stan po | Główne wydatki |
|---|---|---|---|---|
| head 1004 | 80 (ekspansja) | −501 | −1 608 | **prąd −796**; żadna spółka |
| head 1005 | 46 (ożywienie) | −408 | 1 151 | **upaństwowienie −436** (wezwanie, spółka nie zapisana w księdze), rodziny −130, prąd −44 |
| a0 1006 | 65 (ekspansja) | −397 | 677 | **upaństwowienie −408**, prąd −136, programy −104 |
| ujemne: b51 1002 | 76–81 | do −144 na kw. | −226 | prąd −128…−341. Wcześniej dwie raty bloku „Narodowy Atom” po −255 (kw. 66 i 72), które zużyły zapas |
| ujemne: b51 1003 | 71–81 | do −299 na kw. | −954 | prąd −207…−517; dotacje krajowe 0–1 |

Dopłata do prądu rośnie z czasem (średnia z roku, gra 1004 w head): kw. 32 −130, kw. 56 −66, kw. 68 −152, kw. 80 −535. W większości gier zaczyna się między kw. 16 a 50, w 2 z 18 gier nie występuje.

## 0.19.1a wobec 0.19.1b

Ujemne kwartały: a0 0 z 6 gier, b51 2 z 6, head 2 z 6 (w serii bazowej 1 z 15). Dopłata do prądu wynosi −34 wobec −55 i −39 mln na kwartał, czyli **0.19.1b jej nie zmieniło**; różnica w 6 grach jest w granicach rozrzutu, a ten kod jest z 0.17.2. Nasz udział jest pośredni: ministerstwa (ok. −18 mln na kwartał) są kosztem stałym, a programy zmniejszają się, gdy skarb maleje. Dlatego zapas topnieje szybciej (programy z ministerstwami b51 −98,8, a0 −96,7).

Ten sam mechanizm najpewniej stoi za spadkiem −500 mln w grze k20 nr 2 (kw. 48–49, tam nie ma księgi): saldo budżetu −643 i −678 mln zawiera dodatkowe wydatki, a wezwania do salda nie wchodzą. To wniosek, nie pomiar.

## Obligacje skarbowe

Sprawdzone w kodzie: `payBondCoupons` i `checkBondMaturities` wołają `payBondOwner`, a od emitenta pobierają tylko wtedy, gdy `issuerSymbol` nie jest puste. Seria skarbowa (`buyStateBond`) nie ma `issuerSymbol`, więc **kupony i wykup płaci nikt**, choć sprzedaż daje skarbowi 1000 PLN za sztukę. W 18 grach nikt nie kupił obligacji skarbowych (sprzedaż, kupony i wykup 0), więc nie mierzyłem, ile to kosztuje. Bony (`isTBill`) sprawdziłem tylko w stanie: 0 we wszystkich grach.

## Najmniejsza poprawka (propozycja)

1. `settleEnergySubsidy`: kwota = min(różnica × przychody, limit), limit = min(część bazy podatkowej, skarb powyżej zera), np. 15% `taxBase` na kwartał. Niepokrytą część oddać w cenie: podnieść `e.price` o `1 − zapłacone / należne` różnicy, żeby ustawa nie obiecywała ceny bez pokrycia. Bez drugiego kroku spółki i gracz dostają tańszy prąd za nic.
2. `takeFromTreasury(amount)` (`core.js:1788`) już robi „nie więcej, niż jest”, można go użyć bez nowego kodu.
3. Upaństwowienie: warunek „najwyżej 50% skarbu” (`maybeNationalize`) liczy się z całego skarbu. Najprostsze ograniczenie to 25%, ale to nie powoduje ciągów ujemnych.
4. Poza zakresem: kupony i wykup obligacji skarbowych (wersja „Skarb, obligacje i NBP”).

## Czego nie sprawdzałem

- Dlaczego cena rynkowa rośnie ponad limit 1,15 (nie zapisywałem ceny surowej ani poziomu ustawy). Limit 1,15 jest stały względem ceny startowej; podejrzenie, że nie rośnie z inflacją, jest niesprawdzone.
- Nazw spółek w wezwaniach: linia `payFromMinistry` nie ma spółki w zasięgu.
- Gry z graczem, kryzysami narzuconymi i zakupem obligacji.
