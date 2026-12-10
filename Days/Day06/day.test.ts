import assert from 'node:assert/strict';
import { normalizeInput } from '../../src/utils.ts';
import { solve as solvePart1 } from './part1.ts';
import { solve as solvePart2 } from './part2.ts';
import { type LightAnchor, parseInput, resolveLightCoordinates } from './shared.ts';

const exampleUrl = new URL('./example.txt', import.meta.url);
const exampleInput = normalizeInput(await Deno.readTextFile(exampleUrl));

const EXAMPLE_ANCHORS: readonly [LightAnchor, LightAnchor, LightAnchor] = [
    { id: 1, x: 11, y: 20 },
    { id: 2, x: 10, y: 22 },
    { id: 3, x: 12, y: 20 },
];

function buildSquareWiring(grid: readonly (readonly number[])[]): string {
    const n = grid.length;
    const lines: string[] = [];
    for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
            const nbrs: number[] = [];
            if (r + 1 < n) nbrs.push(grid[r + 1][c]);
            if (c + 1 < n) nbrs.push(grid[r][c + 1]);
            if (nbrs.length > 0) {
                lines.push(`${grid[r][c]}-${nbrs.join(',')}`);
            }
        }
    }
    return lines.join('\n');
}

Deno.test('Day06 - Part 1 (example)', async () => {
    const result = await solvePart1(exampleInput);
    assert.equal(result, 6);
});

Deno.test('Day06 - Part 1 finds center on larger odd square grid', () => {
    // 5x5 grid with IDs 10..34, center at (2, 2) is 22
    const ids = Array.from(
        { length: 5 },
        (_, r) => Array.from({ length: 5 }, (_, c) => 10 + r * 5 + c),
    );
    assert.equal(solvePart1(buildSquareWiring(ids)), 22);
});

Deno.test('Day06 - validates wiring manual input', () => {
    assert.throws(() => solvePart1(''));
    assert.throws(() => solvePart1('   \n  '));
    assert.throws(() => solvePart1('1-a'));
    assert.throws(() => solvePart1('1-1'));
    // Even 2x2 grid has no single middle light
    assert.throws(() => solvePart1('1-2,3\n4-2,3'));
});

Deno.test('Day06 - Part 2 (example)', () => {
    const result = resolveLightCoordinates(parseInput(exampleInput), EXAMPLE_ANCHORS, 7);
    assert.equal(result, '12,22');
});

Deno.test('Day06 - Part 2 resolves rotated and flipped 2D grid coordinates', () => {
    const rotated = buildSquareWiring([
        [1, 10, 11, 12],
        [13, 14, 15, 16],
        [17, 18, 2, 2026],
        [3, 19, 20, 21],
    ]);
    // Mapping: (r, c) -> (100 + c, 200 - r)
    const anchors: readonly [LightAnchor, LightAnchor, LightAnchor] = [
        { id: 1, x: 100, y: 200 },
        { id: 2, x: 102, y: 198 },
        { id: 3, x: 100, y: 197 },
    ];
    assert.equal(resolveLightCoordinates(parseInput(rotated), anchors, 2026), '103,198');

    // Collinear anchors must be rejected
    const collinear: readonly [LightAnchor, LightAnchor, LightAnchor] = [
        { id: 1, x: 10, y: 10 },
        { id: 10, x: 11, y: 10 },
        { id: 11, x: 12, y: 10 },
    ];
    assert.throws(() => resolveLightCoordinates(parseInput(rotated), collinear, 2026));
    assert.throws(() => solvePart2(exampleInput));
});
