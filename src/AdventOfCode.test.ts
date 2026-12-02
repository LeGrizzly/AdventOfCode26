import assert from 'node:assert/strict';
import path from 'node:path';
import { AdventOfCode } from './AdventOfCode.ts';

async function withTempWorkspace(
    fn: (rootDir: string, aoc: AdventOfCode) => Promise<void>,
): Promise<void> {
    const rootDir = await Deno.makeTempDir({ prefix: 'aoc2026-test-' });
    try {
        await Deno.mkdir(path.join(rootDir, 'Days'), { recursive: true });
        const aoc = new AdventOfCode(rootDir, 2026);
        await fn(rootDir, aoc);
    } finally {
        await Deno.remove(rootDir, { recursive: true });
    }
}

Deno.test('discoverDays finds DayXX folders sorted ascending', async () => {
    await withTempWorkspace(async (rootDir, aoc) => {
        await Deno.mkdir(path.join(rootDir, 'Days', 'Day10'));
        await Deno.mkdir(path.join(rootDir, 'Days', 'Day02'));
        await Deno.mkdir(path.join(rootDir, 'Days', 'NotADay'));
        await Deno.writeTextFile(path.join(rootDir, 'Days', '.gitkeep'), '');

        const days = await aoc.discoverDays();
        assert.deepEqual(days, [2, 10]);
    });
});

Deno.test('runDay executes Part 1 & Part 2 independently and handles zero/undefined', async () => {
    await withTempWorkspace(async (rootDir, aoc) => {
        const dayDir = path.join(rootDir, 'Days', 'Day01');
        await Deno.mkdir(dayDir);
        await Deno.writeTextFile(path.join(dayDir, 'puzzleInput.txt'), '  lead\n10\n');
        await Deno.writeTextFile(
            path.join(dayDir, 'part1.ts'),
            `export function solve(raw: string): number { return raw.startsWith('  lead') ? 0 : 1; }\n`,
        );
        await Deno.writeTextFile(
            path.join(dayDir, 'part2.ts'),
            `export function solve(_raw: string): undefined { return undefined; }\n`,
        );

        const summary = await aoc.runDay(1);
        assert.equal(summary.hasError, false);
        assert.equal(summary.parts[1]?.implemented, true);
        assert.equal(summary.parts[1]?.answer, 0);
        assert.equal(summary.parts[2]?.implemented, false);
        assert.equal(summary.parts[2]?.answer, undefined);

        const part2Only = await aoc.runDay(1, { part: 2 });
        assert.equal(part2Only.parts[1], undefined);
        assert.equal(part2Only.parts[2]?.implemented, false);
    });
});

Deno.test('runDay in example mode prefers example2.txt for Part 2 and falls back to example.txt', async () => {
    await withTempWorkspace(async (rootDir, aoc) => {
        const dayDir = path.join(rootDir, 'Days', 'Day03');
        await Deno.mkdir(dayDir);
        await Deno.writeTextFile(path.join(dayDir, 'example.txt'), 'ex1\n');
        await Deno.writeTextFile(path.join(dayDir, 'example2.txt'), 'ex2\n');
        await Deno.writeTextFile(
            path.join(dayDir, 'part1.ts'),
            `export function solve(raw: string): string { return raw; }\n`,
        );
        await Deno.writeTextFile(
            path.join(dayDir, 'part2.ts'),
            `export function solve(raw: string): string { return raw; }\n`,
        );

        const summary = await aoc.runDay(3, { example: true });
        assert.equal(summary.parts[1]?.answer, 'ex1');
        assert.equal(summary.parts[2]?.answer, 'ex2');
    });
});

Deno.test('runDay isolates Part 1 failures so Part 2 still runs', async () => {
    await withTempWorkspace(async (rootDir, aoc) => {
        const dayDir = path.join(rootDir, 'Days', 'Day04');
        await Deno.mkdir(dayDir);
        await Deno.writeTextFile(path.join(dayDir, 'puzzleInput.txt'), '42\n');
        await Deno.writeTextFile(
            path.join(dayDir, 'part1.ts'),
            `export function solve(): number { throw new Error('boom'); }\n`,
        );
        await Deno.writeTextFile(
            path.join(dayDir, 'part2.ts'),
            `export function solve(raw: string): number { return Number(raw) * 2; }\n`,
        );

        const summary = await aoc.runDay(4);
        assert.equal(summary.hasError, true);
        assert.equal(summary.parts[1]?.error, 'boom');
        assert.equal(summary.parts[2]?.answer, 84);
    });
});

Deno.test('runAll executes all discovered days in order', async () => {
    await withTempWorkspace(async (rootDir, aoc) => {
        for (const [dayNum, folder] of [[1, 'Day01'], [2, 'Day02']] as const) {
            const dayDir = path.join(rootDir, 'Days', folder);
            await Deno.mkdir(dayDir);
            await Deno.writeTextFile(path.join(dayDir, 'example.txt'), `${dayNum}\n`);
            await Deno.writeTextFile(
                path.join(dayDir, 'part1.ts'),
                `export function solve(raw: string): number { return Number(raw); }\n`,
            );
            await Deno.writeTextFile(
                path.join(dayDir, 'part2.ts'),
                `export function solve(raw: string): number { return Number(raw) + 10; }\n`,
            );
        }

        const summaries = await aoc.runAll({ example: true });
        assert.equal(summaries.length, 2);
        assert.equal(summaries[0].day, 1);
        assert.equal(summaries[1].parts[2]?.answer, 12);
    });
});
