import assert from 'node:assert/strict';
import { normalizeInput } from '../../src/utils.ts';
import { solve as solvePart1 } from './part1.ts';
import { solve as solvePart2 } from './part2.ts';
import { applyButton, parseInput } from './shared.ts';

const exampleUrl = new URL('./example.txt', import.meta.url);
const exampleInput = normalizeInput(await Deno.readTextFile(exampleUrl));

Deno.test('Day05 - Part 1 (example)', async () => {
    const result = await solvePart1(exampleInput);
    assert.equal(result, 4268);
});

Deno.test('Day05 - button operations and edge cases', () => {
    const [append3, mul11, div7, rep1to8, rep0to8, rep1to0, oct, bksp] = parseInput(
        '[3] [*11] [/7] [1->8] [0->8] [1->0] [oct] [bksp]',
    );

    assert.equal(applyButton(0, append3), 3);
    assert.equal(applyButton(3, append3), 33);
    assert.equal(applyButton(0, mul11), 0);
    assert.equal(applyButton(123, mul11), 1353);
    assert.equal(applyButton(118, div7), 16);
    assert.equal(applyButton(16, div7), 2);
    assert.equal(applyButton(101, rep1to8), 808);
    assert.equal(applyButton(0, rep0to8), 8);
    assert.equal(applyButton(105, rep1to0), 5);
    assert.equal(applyButton(123, oct), 173);
    assert.equal(applyButton(173, oct), 255);
    assert.equal(applyButton(26, bksp), 2);
    assert.equal(applyButton(2, bksp), 0);
    assert.equal(applyButton(0, bksp), 0);
});

Deno.test('Day05 - validates button input', () => {
    assert.throws(() => solvePart1(''));
    assert.throws(() => solvePart1('   \n  '));
    assert.throws(() => solvePart1('[/0]'));
    assert.throws(() => solvePart1('[bad]'));
    assert.throws(() => solvePart1('9'));
    assert.throws(() => solvePart2(''));
    assert.throws(() => solvePart2('[bad]'));
});

Deno.test('Day05 - Part 2 (example)', async () => {
    const result = await solvePart2(exampleInput);
    assert.equal(result, 35332647);
});

Deno.test('Day05 - Part 2 enforces 4-digit display limit', () => {
    assert.equal(solvePart2('[4096] [*2]'), 4096 + 8192);
    assert.equal(solvePart2('[9]'), 9 + 99 + 999 + 9999);
});
