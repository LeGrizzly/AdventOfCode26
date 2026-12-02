import path from 'node:path';
import { AdventOfCode } from '../src/AdventOfCode.ts';
import { updateReadmeFile } from '../src/readmeUpdater.ts';
import type { PartNumber } from '../src/types.ts';
import { fileExists, formatDayFolder, parseDayNumber } from '../src/utils.ts';

interface CreateDayOptions {
    day: number;
    force: boolean;
    fetch: boolean;
    help: boolean;
}

function printUsage(): void {
    console.log(`Générateur de jour Advent of Code 2026

Usage:
  deno task new <day> [options]

Arguments:
  <day>         Numéro du jour (1 à 25)

Options:
  --force       Écrase les fichiers existants du dossier
  --no-fetch    Ne pas télécharger puzzleInput.txt automatiquement
  -h, --help    Afficher cette aide`);
}

function parseCreateArgs(args: readonly string[]): CreateDayOptions {
    let force = false;
    let fetch = true;
    let help = false;
    const positionals: string[] = [];

    for (const arg of args) {
        if (arg === '-h' || arg === '--help') {
            help = true;
            continue;
        }
        if (arg === '--force') {
            force = true;
            continue;
        }
        if (arg === '--no-fetch') {
            fetch = false;
            continue;
        }
        if (arg.startsWith('-')) {
            throw new Error(`Option inconnue : ${arg}`);
        }
        positionals.push(arg);
    }

    if (help) {
        return { day: 1, force, fetch, help: true };
    }

    if (positionals.length !== 1) {
        throw new Error('Veuillez fournir exactement un numéro de jour (1 à 25).');
    }

    return {
        day: parseDayNumber(positionals[0]),
        force,
        fetch,
        help: false,
    };
}

function renderSharedTemplate(): string {
    return `import { splitLines } from '../../src/utils.ts';

export function parseInput(rawInput: string): string[] {
    return splitLines(rawInput);
}
`;
}

function renderPartTemplate(part: PartNumber): string {
    return `import type { Answer } from '../../src/types.ts';
import { parseInput } from './shared.ts';

export function solve(rawInput: string): Answer {
    const lines = parseInput(rawInput);
    void lines;
    // TODO: Implémenter Part ${part}
    return undefined;
}
`;
}

function renderTestTemplate(dayFolder: string): string {
    return `import assert from 'node:assert/strict';
import { normalizeInput } from '../../src/utils.ts';
import { solve as solvePart1 } from './part1.ts';
import { solve as solvePart2 } from './part2.ts';

const exampleUrl = new URL('./example.txt', import.meta.url);
const exampleInput = normalizeInput(await Deno.readTextFile(exampleUrl));

Deno.test('${dayFolder} - Part 1 (example)', async () => {
    const result = await solvePart1(exampleInput);
    assert.equal(result, undefined);
});

Deno.test('${dayFolder} - Part 2 (example)', async () => {
    const result = await solvePart2(exampleInput);
    assert.equal(result, undefined);
});
`;
}

async function writeTemplateFile(
    rootDir: string,
    filePath: string,
    content: string,
    force: boolean,
): Promise<void> {
    const relative = path.relative(rootDir, filePath);
    if (!force && (await fileExists(filePath))) {
        console.log(`Ignoré (existe déjà) : ${relative}`);
        return;
    }

    await Deno.writeTextFile(filePath, content);
    console.log(`Créé : ${relative}`);
}

async function main(): Promise<void> {
    let options: CreateDayOptions;
    try {
        options = parseCreateArgs(Deno.args);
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
    const dayFolder = formatDayFolder(options.day);
    const dayDir = aoc.getDayDir(options.day);

    await Deno.mkdir(dayDir, { recursive: true });

    const filesToCreate: Array<[string, string]> = [
        [path.join(dayDir, 'shared.ts'), renderSharedTemplate()],
        [path.join(dayDir, 'part1.ts'), renderPartTemplate(1)],
        [path.join(dayDir, 'part2.ts'), renderPartTemplate(2)],
        [path.join(dayDir, 'example.txt'), ''],
        [path.join(dayDir, 'day.test.ts'), renderTestTemplate(dayFolder)],
    ];

    for (const [filePath, content] of filesToCreate) {
        await writeTemplateFile(aoc.rootDir, filePath, content, options.force);
    }

    if (options.fetch) {
        const fetched = await aoc.fetchInput(options.day);
        if (!fetched) {
            console.warn(
                'Input non téléchargé pour le moment (il sera récupéré automatiquement lors du premier run).',
            );
        }
    }

    const existingDays = await aoc.discoverDays();
    await updateReadmeFile(aoc.rootDir, existingDays);

    console.log(`\n${dayFolder} prêt ! Commandes rapides :`);
    console.log(`  deno task day ${options.day} -e   # Tester sur example.txt`);
    console.log(`  deno task day ${options.day}      # Exécuter Part 1 & Part 2`);
    console.log(`  deno task test       # Lancer la suite de tests`);
}

if (import.meta.main) {
    await main();
}
