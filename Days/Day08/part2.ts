import type { Answer } from '../../src/types.ts';
import { generatePasswordAt, parseInput } from './shared.ts';

const PART2_OFFSET = 100_000_000_000_000;

export function solve(rawInput: string): Answer {
    const { seed, start, length } = parseInput(rawInput);
    return generatePasswordAt(seed, start + PART2_OFFSET, length);
}
