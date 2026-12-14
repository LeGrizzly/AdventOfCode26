import { splitLines } from '../../src/utils.ts';

export interface WordPassInput {
    seed: string;
    start: number;
    length: number;
}

export function parseInput(rawInput: string): WordPassInput {
    const lines = splitLines(rawInput, true);
    let seed = '';
    let start = 0;
    let length = 0;

    for (const line of lines) {
        if (line.startsWith('Seed:')) {
            seed = line.slice('Seed:'.length).trim();
        } else if (line.startsWith('Password start:')) {
            start = Number(line.slice('Password start:'.length).trim());
        } else if (line.startsWith('Password length:')) {
            length = Number(line.slice('Password length:'.length).trim());
        } else {
            throw new Error(`Unrecognized line: "${line}"`);
        }
    }

    if (!seed || !Number.isInteger(start) || !Number.isInteger(length)) {
        throw new Error('Invalid WordPass input');
    }

    return { seed, start, length };
}

export function generatePassword(seed: string, start: number, length: number): string {
    const needed = start - 1 + length;
    const chars = seed.split('');
    let step = 1;

    while (chars.length < needed) {
        const from = step - 1;
        for (let i = from + step - 1; i >= from; i--) {
            chars.push(chars[i]);
        }
        step++;
    }

    return chars.slice(start - 1, needed).join('');
}

export function charAtExtended(seed: string, index: number): string {
    const seedLen = seed.length;
    let p = index;

    while (p >= seedLen) {
        const d = p - seedLen;
        let k = Math.floor((1 + Math.sqrt(1 + 8 * d)) / 2);
        while ((k * (k - 1)) / 2 > d) k--;
        while (((k + 1) * k) / 2 <= d) k++;

        const startK = seedLen + (k * (k - 1)) / 2;
        const offset = p - startK;
        p = 2 * k - 2 - offset;
    }

    return seed[p];
}

export function generatePasswordAt(seed: string, start: number, length: number): string {
    let result = '';
    for (let i = 0; i < length; i++) {
        result += charAtExtended(seed, start - 1 + i);
    }
    return result;
}
