import assert from 'node:assert/strict';
import { normalizeInput } from '../../src/utils.ts';
import { solve as solvePart1 } from './part1.ts';
import { solve as solvePart2 } from './part2.ts';
import { parseInput } from './shared.ts';

async function loadExample(relativePath: string): Promise<string> {
    const fileUrl = new URL(relativePath, import.meta.url);
    return normalizeInput(await Deno.readTextFile(fileUrl));
}

const exampleInput = await loadExample('./example.txt');

Deno.test('Day03 - Part 1 (example)', async () => {
    const result = await solvePart1(exampleInput);
    assert.equal(result, 30);
});

Deno.test('Day03 - Part 1 prompt example files', async () => {
    const cases: Array<[string, number]> = [
        ['./exemples_2_squares/example_1_square_1.txt', 1],
        ['./exemples_2_squares/example_2_square_1.txt', 1],
        ['./exemples_2_squares/example_3_square_1.txt', 1],
        ['./exemples_2_squares/example_4_square_1.txt', 1],
        ['./exemples_1_square/example_1_square_2.txt', 2],
        ['./exemples_1_square/example_2_square_2.txt', 2],
        ['./exemples_1_square/example_3_square_2.txt', 2],
        ['./exemples_1_square/example_4_square_2.txt', 2],
        ['./example_5_square.txt', 5],
        ['./example_30_square.txt', 30],
    ];

    for (const [filePath, expected] of cases) {
        const input = await loadExample(filePath);
        assert.equal(solvePart1(input), expected, `Failed on ${filePath}`);
    }
});

Deno.test('Day03 - Part 1 handles small, rectangular, and diagonal-only grids', () => {
    assert.equal(solvePart1('#'), 0);
    assert.equal(solvePart1('.'), 0);
    assert.equal(solvePart1('####'), 0);
    assert.equal(solvePart1('#\n#\n#\n#'), 0);
    assert.equal(solvePart1('##\n##'), 1);
    assert.equal(solvePart1('##\n#.'), 0);
    assert.equal(solvePart1('.#.\n#.#\n.#.'), 0);
    assert.equal(solvePart1('####\n####'), 3);
    assert.equal(solvePart1('##\n##\n##\n##'), 3);
    assert.equal(solvePart1('####\n####\n####'), 8);
});

function bruteForceCountSquares(rawGrid: string): number {
    const lines = rawGrid.trim().split('\n');
    const rows = lines.length;
    const cols = lines[0].length;
    let total = 0;

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (lines[r][c] !== '#') continue;
            const maxD = Math.min(rows - 1 - r, cols - 1 - c);
            for (let d = 1; d <= maxD; d++) {
                if (
                    lines[r][c + d] === '#' && lines[r + d][c] === '#' &&
                    lines[r + d][c + d] === '#'
                ) {
                    total++;
                }
            }
        }
    }

    return total;
}

Deno.test('Day03 - Part 1 matches brute-force oracle across random grids', () => {
    let seed = 0x12345678;
    const nextBit = (threshold: number): string => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return (seed / 0x100000000) < threshold ? '#' : '.';
    };

    const shapes: Array<[number, number, number]> = [
        [8, 8, 0.25],
        [10, 14, 0.5],
        [15, 7, 0.75],
        [12, 12, 1.0],
    ];

    for (const [rows, cols, density] of shapes) {
        const grid = Array.from(
            { length: rows },
            () => Array.from({ length: cols }, () => nextBit(density)).join(''),
        ).join('\n');

        assert.equal(
            solvePart1(grid),
            bruteForceCountSquares(grid),
            `Mismatch for ${rows}x${cols} density=${density}`,
        );
    }
});

Deno.test('Day03 - validates and parses forest grid', () => {
    const parsed = parseInput('\r\n.##\r\n#..\r\n');
    assert.equal(parsed.rows, 2);
    assert.equal(parsed.cols, 3);

    assert.throws(() => parseInput(''));
    assert.throws(() => parseInput('   \r\n  '));
    assert.throws(() => parseInput('#.#\n..'));
    assert.throws(() => parseInput('#.#\n\n#.#'));
    assert.throws(() => parseInput('#.#\n.x.'));
    assert.throws(() => solvePart1(''));
    assert.throws(() => solvePart1('#.#\n.o.'));
});

Deno.test('Day03 - Part 2 (example)', async () => {
    const result = await solvePart2(exampleInput);
    assert.equal(result, 50);
});

Deno.test('Day03 - Part 2 prompt examples', async () => {
    const oneSquareMaps = [
        '#...#\n.....\n.....\n.....\n#...#',
        '.#...\n....#\n.....\n#....\n...#.',
        '..#..\n.....\n#...#\n.....\n..#..',
        '....#..\n.......\n#......\n.......\n......#\n.......\n..#....',
    ];
    for (const map of oneSquareMaps) {
        assert.equal(solvePart2(map), 1);
    }

    const sixSquareMaps = [
        '#..#..#\n.......\n.......\n#..#..#\n.......\n.......\n#..#..#',
        '..#....\n....#..\n.#....#\n...#...\n#....#.\n..#....\n....#..',
    ];
    for (const map of sixSquareMaps) {
        assert.equal(solvePart2(map), 6);
    }

    const mixedExample = await loadExample('./exemples_2_squares/example_4_square_1.txt');
    assert.equal(solvePart2(mixedExample), 5);

    const fiveExample = await loadExample('./example_5_square.txt');
    assert.equal(solvePart2(fiveExample), 6);

    const full7x7 = Array.from({ length: 7 }, () => '#######').join('\n');
    assert.equal(solvePart2(full7x7), 196);
});

Deno.test('Day03 - Part 2 handles small, rotated, and rectangular grids', () => {
    assert.equal(solvePart2('#'), 0);
    assert.equal(solvePart2('####'), 0);
    assert.equal(solvePart2('##\n##'), 1);
    assert.equal(solvePart2('.#.\n#.#\n.#.'), 1);
    assert.equal(solvePart2('###\n###\n###'), 6);
    assert.equal(solvePart2('####\n####\n####\n####'), 20);
    assert.equal(solvePart2('#####\n#####\n#####'), 14);
    assert.throws(() => solvePart2(''));
    assert.throws(() => solvePart2('#.#\n.o.'));
});

function bruteForceCountAllSquares(rawGrid: string): number {
    const lines = rawGrid.trim().split('\n');
    const rows = lines.length;
    const cols = lines[0].length;
    const trees: Array<[number, number]> = [];

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (lines[r][c] === '#') trees.push([r, c]);
        }
    }

    const hasTree = (r: number, c: number): boolean =>
        r >= 0 && r < rows && c >= 0 && c < cols && lines[r][c] === '#';

    const seen = new Set<string>();
    for (let i = 0; i < trees.length; i++) {
        const [r0, c0] = trees[i];
        for (let j = 0; j < trees.length; j++) {
            if (i === j) continue;
            const [r1, c1] = trees[j];
            const dr = r1 - r0;
            const dc = c1 - c0;
            const r2 = r1 + dc;
            const c2 = c1 - dr;
            const r3 = r0 + dc;
            const c3 = c0 - dr;
            if (hasTree(r2, c2) && hasTree(r3, c3)) {
                const key = [[r0, c0], [r1, c1], [r2, c2], [r3, c3]]
                    .sort(([ar, ac], [br, bc]) => ar !== br ? ar - br : ac - bc)
                    .map(([r, c]) => `${r},${c}`)
                    .join(';');
                seen.add(key);
            }
        }
    }

    return seen.size;
}

Deno.test('Day03 - Part 2 matches independent geometric oracle across random grids', () => {
    let seed = 0x87654321;
    const nextBit = (threshold: number): string => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return (seed / 0x100000000) < threshold ? '#' : '.';
    };

    const shapes: Array<[number, number, number]> = [
        [7, 7, 0.3],
        [8, 11, 0.5],
        [11, 6, 0.7],
        [9, 9, 1.0],
    ];

    for (const [rows, cols, density] of shapes) {
        const grid = Array.from(
            { length: rows },
            () => Array.from({ length: cols }, () => nextBit(density)).join(''),
        ).join('\n');

        assert.equal(
            solvePart2(grid),
            bruteForceCountAllSquares(grid),
            `Part 2 mismatch for ${rows}x${cols} density=${density}`,
        );
    }
});
