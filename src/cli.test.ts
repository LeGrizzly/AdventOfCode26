import assert from 'node:assert/strict';
import { parseCliArgs } from '../main.ts';

Deno.test('parseCliArgs handles day, part, flags, and --all', () => {
    assert.deepEqual(parseCliArgs(['1']), {
        day: 1,
        example: false,
        all: false,
        updateReadme: true,
        help: false,
    });

    assert.deepEqual(parseCliArgs(['3', '2', '-e']), {
        day: 3,
        part: 2,
        example: true,
        all: false,
        updateReadme: true,
        help: false,
    });

    assert.deepEqual(parseCliArgs(['--part=1', '12', '--no-readme']), {
        day: 12,
        part: 1,
        example: false,
        all: false,
        updateReadme: false,
        help: false,
    });

    assert.deepEqual(parseCliArgs(['--all', '--part', '2']), {
        part: 2,
        example: false,
        all: true,
        updateReadme: true,
        help: false,
    });

    assert.equal(parseCliArgs(['--help']).help, true);
});

Deno.test('parseCliArgs rejects missing day or conflicting arguments', () => {
    assert.throws(() => parseCliArgs([]));
    assert.throws(() => parseCliArgs(['1', '--all']));
    assert.throws(() => parseCliArgs(['1', '2', '--part', '1']));
    assert.throws(() => parseCliArgs(['1', '--unknown']));
});
