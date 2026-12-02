import path from 'node:path';
import { pathToFileURL } from 'node:url';
import type {
    DayPartModule,
    DayRunSummary,
    FetchInputOptions,
    PartExecutionResult,
    PartNumber,
    RunOptions,
} from './types.ts';
import {
    AOC_YEAR,
    dirExists,
    fileExists,
    formatDayFolder,
    formatDuration,
    MAX_DAY,
    MIN_DAY,
    normalizeInput,
} from './utils.ts';

const DAY_DIR_PATTERN = /^Day(\d{2})$/;
const DEFAULT_USER_AGENT = 'github.com/xalsie/AOC2026 (deno fetch)';

export class AdventOfCode {
    readonly rootDir: string;
    readonly year: number;

    constructor(rootDir = Deno.cwd(), year = AOC_YEAR) {
        this.rootDir = path.resolve(rootDir);
        this.year = year;
    }

    /** Returns the root Days directory path. */
    getDaysRoot(): string {
        return path.join(this.rootDir, 'Days');
    }

    /** Returns the directory path for a specific day (e.g. Days/Day01). */
    getDayDir(day: number): string {
        return path.join(this.getDaysRoot(), formatDayFolder(day));
    }

    /** Returns the puzzle input file path inside the day's directory. */
    getPuzzleInputPath(day: number): string {
        return path.join(this.getDayDir(day), 'puzzleInput.txt');
    }

    /** Discovers all existing DayXX directories sorted in ascending numerical order. */
    async discoverDays(): Promise<number[]> {
        const daysRoot = this.getDaysRoot();
        if (!(await dirExists(daysRoot))) {
            return [];
        }

        const days: number[] = [];
        for await (const entry of Deno.readDir(daysRoot)) {
            if (!entry.isDirectory) continue;
            const match = entry.name.match(DAY_DIR_PATTERN);
            if (!match) continue;
            const day = Number(match[1]);
            if (day >= MIN_DAY && day <= MAX_DAY) {
                days.push(day);
            }
        }

        return days.sort((a, b) => a - b);
    }

    /** Downloads and caches the puzzle input into Days/DayXX/puzzleInput.txt if missing or forced. */
    async fetchInput(
        day: number,
        options: FetchInputOptions = {},
    ): Promise<{ path: string; fetched: boolean } | null> {
        const dayDir = this.getDayDir(day);
        await Deno.mkdir(dayDir, { recursive: true });

        const inputPath = this.getPuzzleInputPath(day);
        if (!options.force && (await fileExists(inputPath))) {
            return { path: inputPath, fetched: false };
        }

        const sessionCookie = Deno.env.get('SESSION_COOKIE')?.trim();
        if (!sessionCookie) {
            console.error(
                "SESSION_COOKIE introuvable dans .env ou dans les variables d'environnement.",
            );
            return null;
        }

        const url = `https://adventofcode.com/${this.year}/day/${day}/input`;
        const userAgent = Deno.env.get('AOC_USER_AGENT')?.trim() || DEFAULT_USER_AGENT;

        try {
            const response = await fetch(url, {
                headers: {
                    Cookie: `session=${sessionCookie}`,
                    'User-Agent': userAgent,
                },
            });

            if (!response.ok) {
                throw new Error(
                    `Échec du téléchargement pour Day ${day} (${response.status} ${response.statusText})`,
                );
            }

            const rawText = (await response.text()).replace(/\r\n/g, '\n');
            await Deno.writeTextFile(inputPath, rawText);
            console.log(`Input téléchargé : ${path.relative(this.rootDir, inputPath)}`);
            return { path: inputPath, fetched: true };
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : String(error);
            console.error(message);
            return null;
        }
    }

    /** Resolves the input file path for a given day and part (example or real puzzle input). */
    async resolveInputPath(day: number, part: PartNumber, example: boolean): Promise<string> {
        const dayDir = this.getDayDir(day);

        if (example) {
            const specificExample = path.join(dayDir, `example${part}.txt`);
            if (await fileExists(specificExample)) {
                return specificExample;
            }

            const sharedExample = path.join(dayDir, 'example.txt');
            if (await fileExists(sharedExample)) {
                return sharedExample;
            }

            throw new Error(
                `Aucun fichier d'exemple trouvé pour ${formatDayFolder(day)} (${sharedExample}).`,
            );
        }

        const puzzlePath = this.getPuzzleInputPath(day);
        if (!(await fileExists(puzzlePath))) {
            await this.fetchInput(day);
        }

        if (!(await fileExists(puzzlePath))) {
            throw new Error(`Input introuvable pour ${formatDayFolder(day)} (${puzzlePath}).`);
        }

        return puzzlePath;
    }

    /** Dynamically imports a part module (part1.ts or part2.ts) and validates its contract. */
    async loadPartModule(day: number, part: PartNumber): Promise<DayPartModule> {
        const partPath = path.join(this.getDayDir(day), `part${part}.ts`);
        if (!(await fileExists(partPath))) {
            throw new Error(`Module manquant : ${path.relative(this.rootDir, partPath)}`);
        }

        const moduleUrl = pathToFileURL(partPath).href;
        const imported = (await import(moduleUrl)) as Partial<DayPartModule>;
        if (typeof imported.solve !== 'function') {
            throw new Error(
                `${
                    path.relative(this.rootDir, partPath)
                } doit exporter une fonction solve(rawInput).`,
            );
        }

        return imported as DayPartModule;
    }

    /** Executes and times a single puzzle part against the provided normalized input. */
    async runPart(day: number, part: PartNumber, rawInput: string): Promise<PartExecutionResult> {
        try {
            const mod = await this.loadPartModule(day, part);
            const start = performance.now();
            const answer = await mod.solve(rawInput);
            const durationMs = performance.now() - start;

            return {
                part,
                implemented: answer !== undefined,
                answer,
                durationMs,
            };
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : String(error);
            return {
                part,
                implemented: false,
                answer: undefined,
                durationMs: 0,
                error: message,
            };
        }
    }

    /** Runs Part 1, Part 2, or both for a single day and prints formatted timings. */
    async runDay(day: number, options: RunOptions = {}): Promise<DayRunSummary> {
        const dirName = formatDayFolder(day);
        const dayDir = this.getDayDir(day);
        if (!(await dirExists(dayDir))) {
            throw new Error(
                `Dossier ${dirName} introuvable. Créez-le avec : deno task new ${day}`,
            );
        }

        const example = options.example ?? false;
        const partsToRun: PartNumber[] = options.part ? [options.part] : [1, 2];
        const inputCache = new Map<string, string>();
        const results: Partial<Record<PartNumber, PartExecutionResult>> = {};
        let totalDurationMs = 0;
        let hasError = false;

        console.log(`\n=== ${dirName}${example ? ' (example)' : ''} ===`);

        for (const part of partsToRun) {
            let result: PartExecutionResult;
            try {
                const inputPath = await this.resolveInputPath(day, part, example);
                let rawInput = inputCache.get(inputPath);
                if (rawInput === undefined) {
                    rawInput = normalizeInput(await Deno.readTextFile(inputPath));
                    inputCache.set(inputPath, rawInput);
                }
                result = await this.runPart(day, part, rawInput);
            } catch (error: unknown) {
                const message = error instanceof Error ? error.message : String(error);
                result = {
                    part,
                    implemented: false,
                    answer: undefined,
                    durationMs: 0,
                    error: message,
                };
            }

            results[part] = result;
            if (result.error) {
                hasError = true;
                console.error(`  Part ${part} : ERREUR - ${result.error}`);
            } else if (!result.implemented) {
                console.log(`  Part ${part} : (not implemented)`);
            } else {
                totalDurationMs += result.durationMs;
                console.log(
                    `  Part ${part} : ${String(result.answer)} (${
                        formatDuration(result.durationMs)
                    })`,
                );
            }
        }

        if (partsToRun.length > 1) {
            console.log(`  Total  : ${formatDuration(totalDurationMs)}`);
        }

        return {
            day,
            dirName,
            parts: results,
            totalDurationMs,
            hasError,
        };
    }

    /** Sequentially executes all discovered days and prints a benchmark summary. */
    async runAll(options: RunOptions = {}): Promise<DayRunSummary[]> {
        const days = await this.discoverDays();
        if (days.length === 0) {
            console.log('Aucun jour trouvé dans ./Days. Créez un jour avec : deno task new 1');
            return [];
        }

        const summaries: DayRunSummary[] = [];
        for (const day of days) {
            summaries.push(await this.runDay(day, options));
        }

        const grandTotalMs = summaries.reduce((acc, item) => acc + item.totalDurationMs, 0);
        const solvedParts = summaries.reduce((acc, item) => {
            const p1 = item.parts[1]?.implemented ? 1 : 0;
            const p2 = item.parts[2]?.implemented ? 1 : 0;
            return acc + p1 + p2;
        }, 0);

        console.log('\n=== Résumé global ===');
        console.log(`Jours exécutés : ${summaries.length} | Parties résolues : ${solvedParts} ⭐`);
        console.log(`Temps cumulé   : ${formatDuration(grandTotalMs)}`);

        return summaries;
    }
}
