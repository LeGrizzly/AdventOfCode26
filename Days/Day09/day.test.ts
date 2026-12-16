import assert from 'node:assert/strict';
import { normalizeInput } from '../../src/utils.ts';
import { solve as solvePart1 } from './part1.ts';
import { solve as solvePart2 } from './part2.ts';

const exampleUrl = new URL('./example.txt', import.meta.url);
const exampleInput = normalizeInput(await Deno.readTextFile(exampleUrl));

Deno.test('Day09 - Part 1 (example 1)', async () => {
    const result = await solvePart1(exampleInput);
    assert.equal(result, 290521);
});

Deno.test('Day09 - Part 1 (example 2 - tiny)', async () => {
    const tiny = 'F-7\n|#|\nL-J';
    const result = await solvePart1(tiny);
    assert.equal(result, 50104);
});

Deno.test('Day09 - Part 1 (example 3 - larger)', async () => {
    const larger = [
        '..........',
        '.|.F..|...',
        '..|....-..',
        '...L.F-..J',
        'L...#...-.',
        '.....-...|',
        '..7#L..|..',
        '|.........',
        '..||..-.-.',
        '..........',
    ].join('\n');
    const result = await solvePart1(larger);
    assert.equal(result, 1853455);
});

Deno.test('Day09 - Part 2 (example 1)', async () => {
    const result = await solvePart2(exampleInput);
    assert.equal(result, 662985);
});

Deno.test('Day09 - Part 2 (example 3 - larger)', async () => {
    const larger = [
        '..........',
        '.|.F..|...',
        '..|....-..',
        '...L.F-..J',
        'L...#...-.',
        '.....-...|',
        '..7#L..|..',
        '|.........',
        '..||..-.-.',
        '..........',
    ].join('\n');
    const result = await solvePart2(larger);
    assert.equal(result, 2663193);
});
