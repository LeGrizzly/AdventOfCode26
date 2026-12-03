import type { Answer } from '../../src/types.ts';
import { countAllSquares, parseInput } from './shared.ts';

export function solve(rawInput: string): Answer {
    return countAllSquares(parseInput(rawInput));
}
