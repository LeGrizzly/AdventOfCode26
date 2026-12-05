import type { Answer } from '../../src/types.ts';
import { parseInput, sumReachableNumbers } from './shared.ts';

export function solve(rawInput: string): Answer {
    return sumReachableNumbers(parseInput(rawInput), Infinity, 9999);
}
