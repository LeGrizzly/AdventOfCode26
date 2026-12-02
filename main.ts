import { AdventOfCode } from './src/AdventOfCode.ts';
import { updateReadmeFile } from './src/readmeUpdater.ts';
import type { CliOptions, DayRunSummary, PartNumber } from './src/types.ts';
import { parseDayNumber, parsePartNumber } from './src/utils.ts';

function printUsage(): void {
    console.log(`Advent of Code 2026 - CLI

Usage:
  deno task day <day> [part] [options]
  deno task all [options]

Arguments:
  <day>            Numéro du jour (1 à 25)
  [part]           Partie spécifique à exécuter (1 ou 2)

Options:
  -p, --part <1|2> Exécuter uniquement la partie 1 ou 2
  -e, --example    Utiliser example.txt (ou example1.txt / example2.txt)
  -a, --all        Exécuter tous les jours existants et afficher le benchmark
      --no-readme  Ne pas mettre à jour README.md après l'exécution
  -h, --help       Afficher cette aide

Exemples:
  deno task new 1
  deno task day 1
  deno task day 1 2
  deno task day 1 -e
  deno task all`);
}

/** Parses CLI flags and positional arguments for the main day runner. */
export function parseCliArgs(args: readonly string[]): CliOptions {
    const options: CliOptions = {
        example: false,
        all: false,
        updateReadme: true,
        help: false,
    };

    const positionals: string[] = [];

    for (let i = 0; i < args.length; i++) {
        const arg = args[i];

        if (arg === '-h' || arg === '--help') {
            options.help = true;
            continue;
        }
        if (arg === '-e' || arg === '--example') {
            options.example = true;
            continue;
        }
        if (arg === '-a' || arg === '--all') {
            options.all = true;
            continue;
        }
        if (arg === '--no-readme') {
            options.updateReadme = false;
            continue;
        }
        if (arg === '-p' || arg === '--part') {
            const next = args[i + 1];
            if (!next) {
                throw new Error(`L'option ${arg} nécessite une valeur (1 ou 2).`);
            }
            options.part = parsePartNumber(next);
            i++;
            continue;
        }
        if (arg.startsWith('--part=')) {
            options.part = parsePartNumber(arg.slice('--part='.length));
            continue;
        }
        if (arg.startsWith('-')) {
            throw new Error(`Option inconnue : ${arg}`);
        }

        positionals.push(arg);
    }

    if (options.help) {
        return options;
    }

    if (options.all) {
        if (positionals.length > 0) {
            throw new Error('Impossible de combiner un numéro de jour avec --all.');
        }
        return options;
    }

    if (positionals.length === 0) {
        throw new Error('Veuillez indiquer un numéro de jour (1-25) ou utiliser --all.');
    }

    if (positionals.length > 2) {
        throw new Error(`Trop d'arguments positionnels : ${positionals.slice(2).join(' ')}`);
    }

    options.day = parseDayNumber(positionals[0]);
    if (positionals[1] !== undefined) {
        const positionalPart: PartNumber = parsePartNumber(positionals[1]);
        if (options.part !== undefined && options.part !== positionalPart) {
            throw new Error('Partie spécifiée deux fois avec des valeurs différentes.');
        }
        options.part = positionalPart;
    }

    return options;
}

async function runCli(): Promise<void> {
    let options: CliOptions;
    try {
        options = parseCliArgs(Deno.args);
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        console.error(`Erreur : ${message}\n`);
        printUsage();
        Deno.exit(1);
    }

    if (options.help) {
        printUsage();
        return;
    }

    const aoc = new AdventOfCode();
    let summaries: DayRunSummary[] = [];

    try {
        if (options.all) {
            summaries = await aoc.runAll({
                part: options.part,
                example: options.example,
            });
        } else if (options.day !== undefined) {
            const summary = await aoc.runDay(options.day, {
                part: options.part,
                example: options.example,
            });
            summaries = [summary];
        }
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        console.error(`Erreur : ${message}`);
        Deno.exit(1);
    }

    if (!options.example && options.updateReadme && summaries.length > 0) {
        const existingDays = await aoc.discoverDays();
        await updateReadmeFile(aoc.rootDir, existingDays, summaries);
    }

    if (summaries.some((summary) => summary.hasError)) {
        Deno.exit(1);
    }
}

if (import.meta.main) {
    await runCli();
}
