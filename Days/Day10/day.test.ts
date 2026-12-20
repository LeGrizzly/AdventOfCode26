import assert from 'node:assert/strict';
import { normalizeInput } from '../../src/utils.ts';
import { solve as solvePart1 } from './part1.ts';
import { solve as solvePart2 } from './part2.ts';

const exampleUrl = new URL('./example.txt', import.meta.url);
const exampleInput = normalizeInput(await Deno.readTextFile(exampleUrl));

Deno.test('Day10 - Part 1 (example)', async () => {
    const result = await solvePart1(exampleInput);
    assert.equal(result, 48384n);
});

Deno.test('Day10 - Part 2 (example)', async () => {
    const result = await solvePart2(exampleInput);
    assert.equal(result, 11424n);
});
