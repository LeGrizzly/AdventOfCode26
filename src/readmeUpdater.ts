import path from 'node:path';
import type { DayRunSummary, PartExecutionResult } from './types.ts';
import { fileExists, formatDayFolder, formatDuration, MAX_DAY, MIN_DAY } from './utils.ts';

export const PROGRESS_START_MARKER = '<!-- AOC:PROGRESS:START -->';
export const PROGRESS_END_MARKER = '<!-- AOC:PROGRESS:END -->';

interface DayTableRow {
    part1: string;
    part2: string;
}

const ROW_PATTERN = /^\|\s*Day\s+(\d{2})\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|$/;

/** Parses a formatted duration string back into milliseconds, if present. */
export function parseCellDurationMs(cell: string): number | null {
    const match = cell.match(/(\d+(?:\.\d+)?)\s*(µs|ms|s)\b/);
    if (!match) return null;

    const value = Number(match[1]);
    const unit = match[2];
    if (unit === 'µs') return value / 1000;
    if (unit === 'ms') return value;
    if (unit === 's') return value * 1000;
    return null;
}

function formatPartCell(result: PartExecutionResult): string {
    if (result.error) return '❌';
    if (!result.implemented) return '⬜';
    return `✅ ${formatDuration(result.durationMs)}`;
}

function formatTotalCell(part1: string, part2: string): string {
    const p1Ms = parseCellDurationMs(part1);
    const p2Ms = parseCellDurationMs(part2);

    if (p1Ms === null && p2Ms === null) {
        return '—';
    }
    return formatDuration((p1Ms ?? 0) + (p2Ms ?? 0));
}

function parseExistingRows(sectionContent: string): Map<number, DayTableRow> {
    const rows = new Map<number, DayTableRow>();

    for (const line of sectionContent.split(/\r?\n/)) {
        const match = line.trim().match(ROW_PATTERN);
        if (!match) continue;
        const day = Number(match[1]);
        if (day >= MIN_DAY && day <= MAX_DAY) {
            rows.set(day, {
                part1: match[2].trim(),
                part2: match[3].trim(),
            });
        }
    }

    return rows;
}

/** Builds the updated markdown block for the AOC progress and benchmark table. */
export function buildProgressSection(
    existingSection: string,
    existingDays: ReadonlySet<number>,
    summaries: readonly DayRunSummary[],
): string {
    const existingRows = parseExistingRows(existingSection);
    const summaryMap = new Map<number, DayRunSummary>(summaries.map((item) => [item.day, item]));
    const renderedRows: string[] = [];
    let totalStars = 0;

    for (let day = MIN_DAY; day <= MAX_DAY; day++) {
        const dayExists = existingDays.has(day);
        const previous = existingRows.get(day);
        const summary = summaryMap.get(day);

        let part1 = dayExists
            ? (previous?.part1 && previous.part1 !== '—' ? previous.part1 : '⬜')
            : '—';
        let part2 = dayExists
            ? (previous?.part2 && previous.part2 !== '—' ? previous.part2 : '⬜')
            : '—';

        if (summary) {
            if (summary.parts[1]) {
                part1 = formatPartCell(summary.parts[1]);
            }
            if (summary.parts[2]) {
                part2 = formatPartCell(summary.parts[2]);
            }
        }

        if (part1.startsWith('✅')) totalStars++;
        if (part2.startsWith('✅')) totalStars++;

        const total = dayExists ? formatTotalCell(part1, part2) : '—';
        const dayLabel = formatDayFolder(day).replace('Day', 'Day ');
        renderedRows.push(`| ${dayLabel} | ${part1} | ${part2} | ${total} |`);
    }

    const totalPossibleStars = MAX_DAY * 2;
    return [
        PROGRESS_START_MARKER,
        `**Progression : ${totalStars} / ${totalPossibleStars} ⭐**`,
        '',
        '| Day | Part 1 | Part 2 | Total |',
        '| :---: | :---: | :---: | :---: |',
        ...renderedRows,
        PROGRESS_END_MARKER,
    ].join('\n');
}

/** Updates README.md progress table in-place between the progress markers. */
export async function updateReadmeFile(
    rootDir: string,
    existingDays: readonly number[],
    summaries: readonly DayRunSummary[] = [],
): Promise<boolean> {
    const readmePath = path.join(rootDir, 'README.md');
    if (!(await fileExists(readmePath))) {
        return false;
    }

    const content = await Deno.readTextFile(readmePath);
    const startIdx = content.indexOf(PROGRESS_START_MARKER);
    const endIdx = content.indexOf(PROGRESS_END_MARKER);

    if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
        return false;
    }

    const currentSection = content.slice(startIdx, endIdx + PROGRESS_END_MARKER.length);
    const nextSection = buildProgressSection(currentSection, new Set(existingDays), summaries);
    const updatedContent = content.slice(0, startIdx) + nextSection +
        content.slice(endIdx + PROGRESS_END_MARKER.length);

    if (updatedContent !== content) {
        await Deno.writeTextFile(readmePath, updatedContent);
    }

    return true;
}
