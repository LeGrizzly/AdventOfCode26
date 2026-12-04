import assert from 'node:assert/strict';
import { normalizeInput } from '../../src/utils.ts';
import { solve as solvePart1 } from './part1.ts';
import { solve as solvePart2 } from './part2.ts';
import { minInstructionsForBarcode, parseInput } from './shared.ts';

const exampleUrl = new URL('./example.txt', import.meta.url);
const exampleInput = normalizeInput(await Deno.readTextFile(exampleUrl));
const example2Url = new URL('./example2.txt', import.meta.url);
const example2Input = normalizeInput(await Deno.readTextFile(example2Url));

Deno.test('Day04 - Part 1 (example)', async () => {
    const result = await solvePart1(exampleInput);
    assert.equal(result, 16);
});

Deno.test('Day04 - Part 1 prompt individual barcodes & edge cases', () => {
    assert.equal(minInstructionsForBarcode('rgbrgbrgbr'), 3);
    assert.equal(minInstructionsForBarcode('?rv'), 2);
    assert.equal(minInstructionsForBarcode('o??v???y'), 5);
    assert.equal(minInstructionsForBarcode('??bg?v??'), 4);
    assert.equal(minInstructionsForBarcode('??b?????'), 1);
    assert.equal(minInstructionsForBarcode('???'), 1);
    assert.equal(minInstructionsForBarcode('r'), 1);
    assert.equal(minInstructionsForBarcode('?'), 1);
    assert.equal(minInstructionsForBarcode('r?g'), 3);
    assert.equal(minInstructionsForBarcode('r??g??r'), 2);
});

Deno.test('Day04 - validates barcode input', () => {
    assert.deepEqual(parseInput(' ?rv \r\n\r\n rgbr \n'), ['?rv', 'rgbr']);
    assert.throws(() => solvePart1(''));
    assert.throws(() => solvePart1('   \n  '));
    assert.throws(() => solvePart1('rgbx'));
    assert.throws(() => solvePart1('r g b'));
    assert.throws(() => solvePart2(''));
    assert.throws(() => solvePart2('rgbx'));
});

Deno.test('Day04 - Part 2 (example)', async () => {
    const result = await solvePart2(example2Input);
    assert.equal(result, 16);
});

Deno.test('Day04 - Part 2 joins lines into one barcode', () => {
    assert.equal(solvePart2('r?b\n?r?'), 3);
    assert.equal(solvePart2(exampleInput), 29);
});
