import type { PartNumber } from './types.ts';

export const AOC_YEAR = 2026;
export const MIN_DAY = 1;
export const MAX_DAY = 25;

/** Parses and validates a day number between 1 and 25. */
export function parseDayNumber(raw: string): number {
    const trimmed = raw.trim();
    if (!/^\d+$/.test(trimmed)) {
        throw new Error(
            `Numéro de jour invalide : "${raw}". Attendu : entier entre ${MIN_DAY} et ${MAX_DAY}.`,
        );
    }

    const day = Number(trimmed);
    if (!Number.isInteger(day) || day < MIN_DAY || day > MAX_DAY) {
        throw new Error(
            `Numéro de jour hors plage : ${day}. Attendu : entre ${MIN_DAY} et ${MAX_DAY}.`,
        );
    }

    return day;
}

/** Parses and validates a puzzle part number (1 or 2). */
export function parsePartNumber(raw: string): PartNumber {
    const trimmed = raw.trim();
    if (trimmed === '1') return 1;
    if (trimmed === '2') return 2;
    throw new Error(`Numéro de partie invalide : "${raw}". Attendu : 1 ou 2.`);
}

/** Formats a day number as a zero-padded directory name (e.g. Day01). */
export function formatDayFolder(day: number): string {
    return `Day${String(day).padStart(2, '0')}`;
}

/** Normalizes CRLF to LF and trims only a single trailing newline, keeping leading whitespace intact. */
export function normalizeInput(raw: string): string {
    return raw.replace(/\r\n/g, '\n').replace(/\n$/, '');
}

/** Formats a duration in milliseconds using adaptive units (µs, ms, s). */
export function formatDuration(ms: number): string {
    if (ms < 1) {
        return `${(ms * 1000).toFixed(1)} µs`;
    }
    if (ms < 1000) {
        return `${ms.toFixed(2)} ms`;
    }
    return `${(ms / 1000).toFixed(3)} s`;
}

/** Checks whether a file exists at the given path. */
export async function fileExists(filePath: string): Promise<boolean> {
    try {
        const stat = await Deno.stat(filePath);
        return stat.isFile;
    } catch {
        return false;
    }
}

/** Checks whether a directory exists at the given path. */
export async function dirExists(dirPath: string): Promise<boolean> {
    try {
        const stat = await Deno.stat(dirPath);
        return stat.isDirectory;
    } catch {
        return false;
    }
}

/** Splits input into lines after normalizing line endings. */
export function splitLines(raw: string, skipEmpty = false): string[] {
    const normalized = normalizeInput(raw);
    if (normalized.length === 0) {
        return [];
    }
    const lines = normalized.split('\n');
    return skipEmpty ? lines.filter((line) => line.length > 0) : lines;
}

/** Splits input into blank-line-separated blocks. */
export function splitBlocks(raw: string): string[] {
    const normalized = normalizeInput(raw);
    if (normalized.length === 0) {
        return [];
    }
    return normalized.split(/\n{2,}/);
}

/** Extracts all signed integers from a text snippet. */
export function extractInts(text: string): number[] {
    const matches = text.match(/-?\d+/g);
    return matches ? matches.map(Number) : [];
}

/** Computes the arithmetic sum of an iterable of numbers. */
export function sum(values: Iterable<number>): number {
    let total = 0;
    for (const value of values) {
        total += value;
    }
    return total;
}

/** Computes the greatest common divisor of two integers. */
export function gcd(a: number, b: number): number {
    let x = Math.abs(a);
    let y = Math.abs(b);
    while (y !== 0) {
        const next = x % y;
        x = y;
        y = next;
    }
    return x;
}

/** Computes the least common multiple of two integers. */
export function lcm(a: number, b: number): number {
    if (a === 0 || b === 0) return 0;
    return Math.abs((a / gcd(a, b)) * b);
}
