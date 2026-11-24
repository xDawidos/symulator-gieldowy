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

## Stan

| Wersja | Planowanie | Design | Kod | Kontrola |
|---|---|---|---|---|
| 0.19.1a Polityka | ✅ `plan_0.19.1_specyfikacja.md` (2bbc258) | 31–32 gotowe; ▶ 37–42, 45–46 i dopiski do 31 (sesja design-0191) | ▶ gałąź `claude/impl-0191a-polityka-f40d7d`: AP (E1–E10) gotowe (084fe52, 1151/1151), dalej A0 | ⬜ |
| 0.19.1b Społeczeństwo | ✅ (ta sama specyfikacja) | ⬜ 43–44 po zestawie 0.19.1a | ⬜ po scaleniu 0.19.1a | ⬜ |
| 0.19.2 Mapa kraju | ▶ specyfikacja 8462d30 (a Miasta / b Gospodarka miast), czeka na zatwierdzenie | ⬜ makiety od 47 | ⬜ | ⬜ |
| 0.19.3 Usługi i projekty | ⬜ | ⬜ | ⬜ | ⬜ |
| 0.19.4 Handel światowy | ⬜ | ⬜ | ⬜ | ⬜ |
| 0.19.5 Bramka testowa | ⬜ | — | ⬜ | ⬜ |
