import { splitLines } from '../../src/utils.ts';

export type FrequencyMode = 'most' | 'least';

export function parseInput(rawInput: string): number[] {
    return splitLines(rawInput, true)
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
        .map((line) => {
            if (!/^-?\d+$/.test(line)) {
                throw new Error(`Invalid ID line: "${line}"`);
            }
            const value = Number(line);
            if (!Number.isSafeInteger(value)) {
                throw new Error(`ID out of safe integer range: "${line}"`);
            }
            return value === 0 ? 0 : value;
        });
}

export function multiplyThreeByFrequency(rawInput: string, mode: FrequencyMode): number {
    const counts = new Map<number, number>();
    for (const id of parseInput(rawInput)) {
        counts.set(id, (counts.get(id) ?? 0) + 1);
    }

    if (counts.size < 3) {
        throw new Error(`Expected at least 3 distinct IDs, got ${counts.size}.`);
    }

    const direction = mode === 'most' ? -1 : 1;
    const product = [...counts.entries()]
        .sort(([idA, countA], [idB, countB]) =>
            countA !== countB ? (countA - countB) * direction : idA - idB
        )
        .slice(0, 3)
        .reduce((acc, [id]) => acc * id, 1);

    return product === 0 ? 0 : product;
}
