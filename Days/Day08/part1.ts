import type { Answer } from '../../src/types.ts';
import { generatePassword, parseInput } from './shared.ts';

export function solve(rawInput: string): Answer {
    const { seed, start, length } = parseInput(rawInput);
    return generatePassword(seed, start, length);
}
