import assert from 'node:assert/strict';
import { normalizeInput } from '../../src/utils.ts';
import { solve as solvePart1 } from './part1.ts';
import { solve as solvePart2 } from './part2.ts';
import { parseInput } from './shared.ts';

const exampleUrl = new URL('./example.txt', import.meta.url);
const exampleInput = normalizeInput(await Deno.readTextFile(exampleUrl));

Deno.test('Day01 - Part 1 (example)', async () => {
    const result = await solvePart1(exampleInput);
    assert.equal(result, 186276);
});

Deno.test('Day01 - Part 2 (example)', async () => {
    const result = await solvePart2(exampleInput);
    assert.equal(result, 193050);
});

Deno.test('Day01 - handles negative, zero, and large IDs for both parts', () => {
    const input = ' -5 \r\n0\n2000\n-5\n0\n0\n2000\n99\n-0\n';
    assert.deepEqual(parseInput(input), [-5, 0, 2000, -5, 0, 0, 2000, 99, 0]);
    assert.equal(solvePart1(input), 0);
    assert.equal(solvePart2(input), -5 * 2000 * 99);

    const nonZero = ' -5 \r\n2000\n-5\n2000\n2000\n10\n10\n99\n99\n99\n99\n42\n';
    // counts: 99(4), 2000(3), -5(2), 10(2), 42(1)
    assert.equal(solvePart1(nonZero), 99 * 2000 * -5);
    assert.equal(solvePart2(nonZero), 42 * -5 * 10);
});

Deno.test('Day01 - rejects invalid inputs or fewer than 3 distinct IDs', () => {
    assert.throws(() => solvePart1('1\n1\n2\n'));
    assert.throws(() => solvePart2('1\n1\n2\n'));
    assert.throws(() => parseInput('12 34\n'));
    assert.throws(() => parseInput('abc\n'));
    assert.throws(() => parseInput('9007199254740992\n'));
});
