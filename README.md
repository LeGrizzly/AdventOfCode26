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
**Progression : 6 / 50 ⭐**

| Day | Part 1 | Part 2 | Total |
| :---: | :---: | :---: | :---: |
| Day 01 | ✅ 1.37 ms | ✅ 651.5 µs | 2.02 ms |
| Day 02 | ✅ 181.9 µs | ✅ 161.8 µs | 343.7 µs |
| Day 03 | ✅ 746.8 µs | ✅ 3.21 ms | 3.96 ms |
| Day 04 | — | — | — |
| Day 05 | — | — | — |
| Day 06 | — | — | — |
| Day 07 | — | — | — |
| Day 08 | — | — | — |
| Day 09 | — | — | — |
| Day 10 | — | — | — |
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
