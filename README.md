# Advent of Code 2026

Solutions TypeScript exécutées avec **Deno 2** (zéro `node_modules`, chargement natif de `.env`, chrono haute précision et séparation stricte **Part 1 / Part 2** par jour).

## Prérequis

- [Deno 2.x](https://deno.com/) (ou Docker avec `denoland/deno:alpine`)
- Un fichier `.env` à la racine contenant votre cookie de session AoC pour le téléchargement automatique des inputs :

```env
SESSION_COOKIE=votre_cookie_session_adventofcode
```

## Commandes rapides

| Action | Commande |
| :--- | :--- |
| Créer un nouveau jour (dossier + templates + fetch input) | `deno task new <day>` |
| Exécuter les deux parties d'un jour | `deno task day <day>` |
| Exécuter uniquement la Part 1 ou la Part 2 | `deno task day <day> 1` ou `deno task day <day> 2` |
| Tester un jour sur `example.txt` | `deno task day <day> -e` |
| Exécuter tous les jours + benchmark global | `deno task all` |
| Lancer tous les tests unitaires (`src/` & `Days/`) | `deno task test` |
| Vérifier le typage TypeScript | `deno task check` |

### Avec Docker

```bash
docker run --rm -it --name AoC2026 -v ${PWD}:/app -w /app denoland/deno:alpine task day <day>
```

## Structure d'un jour

Chaque jour généré via `deno task new <day>` crée un dossier autonome `Days/DayXX/` :

```text
Days/Day01/
├── part1.ts        # Export solve(rawInput: string): Answer
├── part2.ts        # Export solve(rawInput: string): Answer
├── shared.ts       # Parsing et helpers communs au jour
├── example.txt     # Exemple de l'énoncé (optionnellement example1.txt / example2.txt)
├── puzzleInput.txt # Input réel téléchargé automatiquement (ignoré par Git)
└── day.test.ts     # Tests Deno sur les exemples
```

## Progression & Benchmarks

<!-- AOC:PROGRESS:START -->
**Progression : 20 / 50 ⭐**

| Day | Part 1 | Part 2 | Total |
| :---: | :---: | :---: | :---: |
| Day 01 | ✅ 1.37 ms | ✅ 651.5 µs | 2.02 ms |
| Day 02 | ✅ 181.9 µs | ✅ 161.8 µs | 343.7 µs |
| Day 03 | ✅ 1.01 ms | ✅ 4.15 ms | 5.16 ms |
| Day 04 | ✅ 4.89 ms | ✅ 2.00 ms | 6.89 ms |
| Day 05 | ✅ 415.5 µs | ✅ 9.59 ms | 10.01 ms |
| Day 06 | ✅ 4.75 ms | ✅ 3.56 ms | 8.31 ms |
| Day 07 | ✅ 1.28 ms | ✅ 5.06 ms | 6.34 ms |
| Day 08 | ✅ 148.3 µs | ✅ 91.2 µs | 239.5 µs |
| Day 09 | ✅ 9.63 ms | ✅ 109.46 ms | 119.09 ms |
| Day 10 | ✅ 1.44 ms | ✅ 165.82 ms | 167.26 ms |
| Day 11 | — | — | — |
| Day 12 | — | — | — |
| Day 13 | — | — | — |
| Day 14 | — | — | — |
| Day 15 | — | — | — |
| Day 16 | — | — | — |
| Day 17 | — | — | — |
| Day 18 | — | — | — |
| Day 19 | — | — | — |
| Day 20 | — | — | — |
| Day 21 | — | — | — |
| Day 22 | — | — | — |
| Day 23 | — | — | — |
| Day 24 | — | — | — |
| Day 25 | — | — | — |
<!-- AOC:PROGRESS:END -->
