import assert from 'node:assert/strict';
import { normalizeInput } from '../../src/utils.ts';
import { solve as solvePart1 } from './part1.ts';
import { solve as solvePart2 } from './part2.ts';
import { parseInput } from './shared.ts';

const exampleUrl = new URL('./example.txt', import.meta.url);
const exampleInput = normalizeInput(await Deno.readTextFile(exampleUrl));
const example2Url = new URL('./example2.txt', import.meta.url);
const example2Input = normalizeInput(await Deno.readTextFile(example2Url));

Deno.test('Day02 - Part 1 (example)', async () => {
    const result = await solvePart1(exampleInput);
    assert.equal(result, 16);
});

Deno.test('Day02 - Part 1 prompt examples', () => {
    assert.equal(solvePart1('roygbv'), 11);
    assert.equal(solvePart1('vbgyor'), 30);
    assert.equal(solvePart1('vvvvvv'), 35);
});

Deno.test('Day02 - Part 1 single step from initial red waypoint', () => {
    assert.equal(solvePart1('r'), 6);
    assert.equal(solvePart1('o'), 1);
    assert.equal(solvePart1('y'), 2);
    assert.equal(solvePart1('g'), 3);
    assert.equal(solvePart1('b'), 4);
    assert.equal(solvePart1('v'), 5);
});

Deno.test('Day02 - validates and parses waypoint program', () => {
    assert.deepEqual(parseInput(' obbvb \r\n'), ['o', 'b', 'b', 'v', 'b']);
    assert.throws(() => solvePart1(''));
    assert.throws(() => solvePart1('   \r\n'));
    assert.throws(() => solvePart1('oxb'));
    assert.throws(() => solvePart1('ROY'));
    assert.throws(() => solvePart1('ob b'));
    assert.throws(() => solvePart2(''));
    assert.throws(() => solvePart2('oxb'));
});

Deno.test('Day02 - Part 2 (example)', async () => {
    const result = await solvePart2(example2Input);
    assert.equal(result, 32);
});

Deno.test('Day02 - Part 2 prompt examples and single color', () => {
    assert.equal(solvePart2('vrvbvg'), 33);
    assert.equal(solvePart2('groovyyoyo'), 55);
    assert.equal(solvePart2('roygbvroygbvroygbv'), 103);
    assert.equal(solvePart2('obbvb'), 25);
    assert.equal(solvePart2('r'), 6);
    assert.equal(solvePart2('o'), 1);
    assert.equal(solvePart2('ooo'), 13);
});
