import assert from 'node:assert/strict';
import {
    extractInts,
    formatDayFolder,
    formatDuration,
    gcd,
    lcm,
    normalizeInput,
    parseDayNumber,
    parsePartNumber,
    splitBlocks,
    splitLines,
    sum,
} from './utils.ts';

Deno.test('parseDayNumber validates 1..25 and rejects invalid values', () => {
    assert.equal(parseDayNumber('1'), 1);
    assert.equal(parseDayNumber('05'), 5);
    assert.equal(parseDayNumber(' 25 '), 25);

    assert.throws(() => parseDayNumber('0'));
    assert.throws(() => parseDayNumber('26'));
    assert.throws(() => parseDayNumber('-1'));
    assert.throws(() => parseDayNumber('1.5'));
    assert.throws(() => parseDayNumber('abc'));
});

Deno.test('parsePartNumber validates 1 and 2', () => {
    assert.equal(parsePartNumber('1'), 1);
    assert.equal(parsePartNumber(' 2 '), 2);
    assert.throws(() => parsePartNumber('3'));
    assert.throws(() => parsePartNumber('0'));
});

Deno.test('formatDayFolder zero-pads days below 10', () => {
    assert.equal(formatDayFolder(1), 'Day01');
    assert.equal(formatDayFolder(9), 'Day09');
    assert.equal(formatDayFolder(12), 'Day12');
});

Deno.test('normalizeInput preserves leading whitespace and strips single trailing newline', () => {
    assert.equal(normalizeInput('  [A]\r\n[B]\r\n'), '  [A]\n[B]');
    assert.equal(normalizeInput('alpha\nbeta\n\n'), 'alpha\nbeta\n');
    assert.equal(normalizeInput(''), '');
});

Deno.test('formatDuration picks adaptive units', () => {
    assert.equal(formatDuration(0.25), '250.0 µs');
    assert.equal(formatDuration(12.345), '12.35 ms');
    assert.equal(formatDuration(1500), '1.500 s');
});

Deno.test('AoC helpers handle lines, blocks, numbers, and math', () => {
    assert.deepEqual(splitLines('a\r\n\r\nb\n'), ['a', '', 'b']);
    assert.deepEqual(splitLines('a\r\n\r\nb\n', true), ['a', 'b']);
    assert.deepEqual(splitBlocks('1\n2\n\n3\n4\n'), ['1\n2', '3\n4']);
    assert.deepEqual(extractInts('x=-12, y=34..56'), [-12, 34, 56]);
    assert.equal(sum([1, 2, 3, 4]), 10);
    assert.equal(gcd(12, 18), 6);
    assert.equal(lcm(4, 6), 12);
    assert.equal(lcm(0, 5), 0);
});
