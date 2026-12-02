import assert from 'node:assert/strict';
import path from 'node:path';
import {
    buildProgressSection,
    parseCellDurationMs,
    PROGRESS_END_MARKER,
    PROGRESS_START_MARKER,
    updateReadmeFile,
} from './readmeUpdater.ts';
import type { DayRunSummary } from './types.ts';

Deno.test('parseCellDurationMs converts µs, ms, and s accurately', () => {
    assert.equal(parseCellDurationMs('✅ 500.0 µs'), 0.5);
    assert.equal(parseCellDurationMs('✅ 12.50 ms'), 12.5);
    assert.equal(parseCellDurationMs('✅ 1.250 s'), 1250);
    assert.equal(parseCellDurationMs('⬜'), null);
});

Deno.test('buildProgressSection merges day results and preserves prior days', () => {
    const initial = buildProgressSection('', new Set([1, 2]), [
        {
            day: 1,
            dirName: 'Day01',
            parts: {
                1: { part: 1, implemented: true, answer: 123, durationMs: 0.5 },
                2: { part: 2, implemented: false, answer: undefined, durationMs: 0.1 },
            },
            totalDurationMs: 0.5,
            hasError: false,
        },
    ]);

    assert.ok(initial.includes('**Progression : 1 / 50 ⭐**'));
    assert.ok(initial.includes('| Day 01 | ✅ 500.0 µs | ⬜ | 500.0 µs |'));
    assert.ok(initial.includes('| Day 02 | ⬜ | ⬜ | — |'));

    const updated = buildProgressSection(initial, new Set([1, 2]), [
        {
            day: 1,
            dirName: 'Day01',
            parts: {
                2: { part: 2, implemented: true, answer: 456, durationMs: 1.5 },
            },
            totalDurationMs: 1.5,
            hasError: false,
        },
    ]);

    assert.ok(updated.includes('**Progression : 2 / 50 ⭐**'));
    assert.ok(updated.includes('| Day 01 | ✅ 500.0 µs | ✅ 1.50 ms | 2.00 ms |'));
});

Deno.test('updateReadmeFile updates only the marker block in README.md', async () => {
    const tmpDir = await Deno.makeTempDir({ prefix: 'aoc2026-readme-' });
    try {
        const readmePath = path.join(tmpDir, 'README.md');
        await Deno.writeTextFile(
            readmePath,
            `# Title\n\n${PROGRESS_START_MARKER}\nold\n${PROGRESS_END_MARKER}\n\nFooter\n`,
        );

        const summary: DayRunSummary = {
            day: 2,
            dirName: 'Day02',
            parts: {
                1: { part: 1, implemented: true, answer: 42, durationMs: 2 },
            },
            totalDurationMs: 2,
            hasError: false,
        };

        const changed = await updateReadmeFile(tmpDir, [2], [summary]);
        assert.equal(changed, true);

        const content = await Deno.readTextFile(readmePath);
        assert.ok(content.startsWith('# Title\n\n'));
        assert.ok(content.endsWith('\n\nFooter\n'));
        assert.ok(content.includes('| Day 02 | ✅ 2.00 ms | ⬜ | 2.00 ms |'));
    } finally {
        await Deno.remove(tmpDir, { recursive: true });
    }
});
