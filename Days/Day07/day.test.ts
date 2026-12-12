import assert from 'node:assert/strict';
import { normalizeInput } from '../../src/utils.ts';
import { solve as solvePart1 } from './part1.ts';
import { solve as solvePart2 } from './part2.ts';

const exampleUrl = new URL('./example.txt', import.meta.url);
const exampleInput = normalizeInput(await Deno.readTextFile(exampleUrl));

Deno.test('Day07 - Part 1 (example)', async () => {
    const result = await solvePart1(exampleInput);
    assert.equal(result, '10185,13797');
});

Deno.test('Day07 - Part 2 (linear system example)', async () => {
    const input = [
        'A is at 10,20',
        'A is between X and B',
        'B is +4,+6 from X',
    ].join('\n');
    const result = await solvePart2(input);
    assert.equal(result, '8,17');
});
